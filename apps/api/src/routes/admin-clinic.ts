import type { Prisma } from "@prisma/client";
import { Router, type Request } from "express";
import { z } from "zod";
import { addDays, toClinicDate, weekdayOf } from "@template-dental/shared/dates";
import {
  activityQuerySchema,
  closureInputSchema,
  dataRequestStepSchema,
  inviteInputSchema,
  messageStatusSchema,
  openingHoursInputSchema,
  serviceUpdateSchema,
  settingsPatchSchema,
  settingsSchema,
  workDaysInputSchema,
} from "@template-dental/shared/schemas/admin";
import { localeSchema } from "@template-dental/shared/schemas/common";
import { parse } from "../app";
import { actorOf, requireRole, revokeAllSessions, staffView } from "../auth/session";
import { getClosures, getSettings, getWeeklyHours, saveSettings } from "../domain/clinic";
import { collectPatientData, deleteBookingData, exportHtml, setStep } from "../domain/privacy";
import { env } from "../env";
import { audit } from "../lib/audit";
import { AppError, db, now, randomToken, sha256 } from "../lib/core";
import { enqueue } from "../lib/outbox";
import { ROW_INCLUDE, dayBounds, toRow } from "./admin-visits";

const INVITE_HOURS = 72;
const localeOf = (req: Request) => parse(localeSchema.default("en"), req.query.locale);
const idParam = (req: Request) => String(req.params.id ?? "");

export function clinicRouter() {
  const r = Router();
  const owner = requireRole("owner");
  const desk = requireRole("owner", "reception");

  /** Sidebar badges. */
  r.get("/badges", async (req, res) => {
    const role = req.auth!.user.role;
    const today = toClinicDate(now());
    const [messages, dataRequests, hours, closures] = await Promise.all([
      role === "practitioner" ? 0 : db().message.count({ where: { status: "new" } }),
      role === "owner" ? db().dataRequest.count({ where: { status: { not: "done" } } }) : 0,
      getWeeklyHours(),
      getClosures(today, addDays(today, 14)),
    ]);
    // Hours and whole-day closures feed the live "open until" line in the top bar.
    res.json({
      messages,
      dataRequests,
      hours,
      closures: closures.perDay
        .filter((c) => !c.range && !c.practitionerId)
        .map((c) => ({ date: c.date, reason: c.reason })),
    });
  });

  // ---- Schedule ------------------------------------------------------------------------------
  r.get("/schedule", owner, async (_req, res) => {
    const today = toClinicDate(now());
    const [hours, closures, practitioners, users] = await Promise.all([
      getWeeklyHours(),
      db().closure.findMany({
        where: { endDate: { gte: today } },
        orderBy: { startDate: "asc" },
        include: { practitioner: true },
      }),
      db().practitioner.findMany({ orderBy: { order: "asc" } }),
      db().user.findMany({ select: { practitionerId: true, title: true } }),
    ]);
    res.json({
      hours,
      closures: closures.map((c) => ({
        id: c.id,
        startDate: c.startDate,
        endDate: c.endDate,
        startTime: c.startTime,
        endTime: c.endTime,
        kind: c.kind,
        reason: c.reason,
        practitionerId: c.practitionerId,
        practitionerName: c.practitioner?.shortName ?? null,
      })),
      practitioners: practitioners.map((p) => ({
        id: p.id,
        name: p.name,
        roleLabel: p.roleLabel,
        workDays: p.workDays,
        bookable: p.bookable,
        hasUser: users.some((u) => u.practitionerId === p.id),
      })),
    });
  });

  r.put("/schedule/hours", owner, async (req, res) => {
    const { hours } = parse(openingHoursInputSchema, req.body);
    for (const [day, ranges] of Object.entries(hours)) {
      const sorted = [...ranges].sort((a, b) => a.start.localeCompare(b.start));
      if (sorted.some((x, i) => x.start >= x.end || (i > 0 && x.start < sorted[i - 1]!.end))) {
        throw new AppError(400, "invalid", { fields: { [`hours.${day}`]: "invalidRange" } });
      }
    }
    await db().$transaction(
      Object.entries(hours).map(([day, ranges]) =>
        db().openingHours.upsert({
          where: { weekday: Number(day) },
          create: { weekday: Number(day), ranges: ranges as Prisma.InputJsonValue },
          update: { ranges: ranges as Prisma.InputJsonValue },
        }),
      ),
    );
    await audit(actorOf(req), "schedule.hours", "settings", null, {});
    res.json({ hours: await getWeeklyHours() });
  });

  r.put("/practitioners/:id/days", owner, async (req, res) => {
    const { workDays } = parse(workDaysInputSchema, req.body);
    const p = await db().practitioner.findUnique({ where: { id: idParam(req) } });
    if (!p) throw new AppError(404, "notFound");
    await db().practitioner.update({
      where: { id: p.id },
      data: { workDays: [...new Set(workDays)].sort() },
    });
    await audit(actorOf(req), "schedule.days", "settings", p.name, { workDays });
    res.json({ ok: true });
  });

  r.post("/closures", owner, async (req, res) => {
    const input = parse(closureInputSchema, req.body);
    const endDate = input.endDate ?? input.date;
    const dayRanges = (await getWeeklyHours())[String(weekdayOf(input.date)) as "1"] ?? [];
    // Morning and afternoon follow that day's opening hours (lunch break in between).
    const range =
      input.period === "allDay"
        ? null
        : input.period === "morning"
          ? { start: dayRanges[0]?.start ?? "09:00", end: dayRanges[0]?.end ?? "13:00" }
          : input.period === "afternoon"
            ? { start: dayRanges[1]?.start ?? "15:00", end: dayRanges[1]?.end ?? "19:00" }
            : { start: input.start!, end: input.end! };
    // Booked visits in that time: listed first, saved only after the warning (force).
    const booked = await db().appointment.findMany({
      where: {
        startsAt: dayBounds(input.date, endDate),
        status: { in: ["pending", "confirmed"] },
        ...(input.practitionerId ? { practitionerId: input.practitionerId } : {}),
      },
      include: ROW_INCLUDE,
      orderBy: { startsAt: "asc" },
    });
    const clash = booked.filter((a) => {
      if (!range) return true;
      const t = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Casablanca",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(a.startsAt);
      const e = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Casablanca",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(a.endsAt);
      return t < range.end && e > range.start;
    });
    if (clash.length > 0 && !input.force) {
      throw new AppError(409, "visitsBooked", {
        visits: clash.map((a) => toRow(a, localeOf(req))),
      });
    }
    const closure = await db().closure.create({
      data: {
        startDate: input.date,
        endDate,
        startTime: range?.start ?? null,
        endTime: range?.end ?? null,
        practitionerId: input.practitionerId ?? null,
        kind: input.kind,
        reason: input.reason,
        createdById: req.auth!.user.id,
      },
    });
    await audit(actorOf(req), "schedule.blocked", "settings", null, {
      date: input.date,
      endDate,
      period: input.period,
      reason: input.reason,
      kind: input.kind,
    });
    res.status(201).json({ id: closure.id, visitsKept: clash.length });
  });

  r.delete("/closures/:id", owner, async (req, res) => {
    const c = await db().closure.findUnique({ where: { id: idParam(req) } });
    if (!c) throw new AppError(404, "notFound");
    await db().closure.delete({ where: { id: c.id } });
    await audit(actorOf(req), "schedule.unblocked", "settings", null, {
      date: c.startDate,
      reason: c.reason,
    });
    res.json({ ok: true });
  });

  // ---- Services ------------------------------------------------------------------------------
  r.get("/services", owner, async (_req, res) => {
    const services = await db().service.findMany({
      orderBy: { order: "asc" },
      include: { practitioners: true },
    });
    res.json({
      services: services.map((s) => ({
        id: s.id,
        names: { en: s.nameEn, fr: s.nameFr, ar: s.nameAr },
        durationMinutes: s.minutes,
        bookableOnline: s.bookableOnline && !s.emergency,
        emergency: s.emergency,
        practitioners: s.practitioners.map((p) => ({ id: p.id, shortName: p.shortName })),
      })),
    });
  });

  r.patch("/services/:id", owner, async (req, res) => {
    const input = parse(serviceUpdateSchema, req.body);
    const s = await db().service.findUnique({ where: { id: idParam(req) } });
    if (!s) throw new AppError(404, "notFound");
    if (s.emergency && input.bookableOnline) throw new AppError(400, "emergencyNeverOnline");
    await db().service.update({
      where: { id: s.id },
      data: {
        nameEn: input.names.en,
        nameFr: input.names.fr,
        nameAr: input.names.ar,
        minutes: input.durationMinutes,
        bookableOnline: s.emergency ? false : input.bookableOnline,
      },
    });
    await audit(actorOf(req), "services.updated", "settings", s.nameEn, {
      minutes: input.durationMinutes,
      online: s.emergency ? false : input.bookableOnline,
    });
    res.json({ ok: true });
  });

  // ---- Settings ------------------------------------------------------------------------------
  r.get("/settings", owner, async (_req, res) => {
    res.json({ settings: await getSettings() });
  });

  r.patch("/settings", owner, async (req, res) => {
    const patch = parse(settingsPatchSchema, req.body);
    const current = await getSettings();
    const next = parse(settingsSchema, {
      ...current,
      ...patch,
      clinic: { ...current.clinic, ...(patch.clinic ?? {}) },
    });
    await saveSettings(next);
    const changed = Object.keys(patch).filter(
      (k) =>
        JSON.stringify(patch[k as keyof typeof patch]) !==
        JSON.stringify(current[k as keyof typeof current]),
    );
    if (changed.length > 0)
      await audit(actorOf(req), "settings.updated", "settings", null, { changed });
    res.json({ settings: next });
  });

  // ---- Team ----------------------------------------------------------------------------------
  r.get("/team", owner, async (req, res) => {
    const users = await db().user.findMany({ orderBy: [{ active: "desc" }, { createdAt: "asc" }] });
    const sessions = await db().session.findMany({
      where: { stage: "full", expiresAt: { gt: now() } },
      select: { userId: true, lastSeenAt: true },
    });
    res.json({
      me: req.auth!.user.id,
      users: users.map((u) => {
        const live = sessions
          .filter((s) => s.userId === u.id)
          .sort((a, b) => b.lastSeenAt.getTime() - a.lastSeenAt.getTime())[0];
        return {
          ...staffView(u),
          active: u.active,
          totpEnabled: u.totpEnabled,
          invitePending: Boolean(
            u.inviteTokenHash && u.inviteExpiresAt && u.inviteExpiresAt > now(),
          ),
          inviteExpired: Boolean(
            u.inviteTokenHash && u.inviteExpiresAt && u.inviteExpiresAt <= now(),
          ),
          invitedAt: u.invitedAt?.toISOString() ?? null,
          lastSeenAt:
            (live && now().getTime() - live.lastSeenAt.getTime() < 15 * 60_000
              ? now()
              : u.lastSeenAt
            )?.toISOString() ?? null,
          online: Boolean(live && now().getTime() - live.lastSeenAt.getTime() < 15 * 60_000),
          deactivatedAt: u.deactivatedAt?.toISOString() ?? null,
        };
      }),
    });
  });

  r.post("/team/invite", owner, async (req, res) => {
    const input = parse(inviteInputSchema, req.body);
    if (await db().user.findUnique({ where: { email: input.email } }))
      throw new AppError(409, "emailTaken");
    const token = randomToken(32);
    const user = await db().user.create({
      data: {
        email: input.email,
        name: input.name,
        title: input.title ?? null,
        role: input.role,
        inviteTokenHash: sha256(token),
        inviteExpiresAt: new Date(now().getTime() + INVITE_HOURS * 3600_000),
        invitedAt: now(),
      },
    });
    const link = `${env().PUBLIC_SITE_URL}/en/admin/first-login?token=${token}`;
    const { clinic } = await getSettings();
    await enqueue(db(), {
      channel: "email",
      to: user.email,
      template: "invite",
      locale: "en",
      payload: { clinic: clinic.name, inviter: req.auth!.user.name, hours: INVITE_HOURS, link },
    });
    await audit(actorOf(req), "team.invited", "settings", user.email, {
      name: user.name,
      role: user.role,
    });
    // The link is returned so the owner can also pass it on in person (demo: no email sent).
    res.status(201).json({
      user: staffView(user),
      inviteLink: link,
      expiresAt: user.inviteExpiresAt!.toISOString(),
    });
  });

  async function teammate(req: Request) {
    const user = await db().user.findUnique({ where: { id: idParam(req) } });
    if (!user) throw new AppError(404, "notFound");
    if (user.id === req.auth!.user.id) throw new AppError(400, "notYourself");
    if (user.role === "owner") throw new AppError(400, "ownerProtected");
    return user;
  }

  r.post("/team/:id/reset-2fa", owner, async (req, res) => {
    const user = await teammate(req);
    await db().$transaction([
      db().backupCode.deleteMany({ where: { userId: user.id } }),
      db().user.update({
        where: { id: user.id },
        data: { totpEnabled: false, totpSecretEnc: null },
      }),
    ]);
    await revokeAllSessions(user.id);
    await audit(actorOf(req), "team.reset2fa", "settings", user.email, { name: user.name });
    res.json({ ok: true });
  });

  r.post("/team/:id/deactivate", owner, async (req, res) => {
    const user = await teammate(req);
    await db().user.update({
      where: { id: user.id },
      data: { active: false, deactivatedAt: now() },
    });
    await revokeAllSessions(user.id);
    await audit(actorOf(req), "team.deactivated", "settings", user.email, { name: user.name });
    res.json({ ok: true });
  });

  r.post("/team/:id/reactivate", owner, async (req, res) => {
    const user = await teammate(req);
    await db().user.update({
      where: { id: user.id },
      data: { active: true, deactivatedAt: null, failedAttempts: 0, lockedUntil: null },
    });
    await audit(actorOf(req), "team.reactivated", "settings", user.email, { name: user.name });
    res.json({ ok: true });
  });

  // ---- Messages ------------------------------------------------------------------------------
  r.get("/messages", desk, async (req, res) => {
    const { status } = parse(
      z.object({ status: z.enum(["todo", "done", "all"]).default("todo") }),
      req.query,
    );
    const where: Prisma.MessageWhereInput =
      status === "todo"
        ? { status: { in: ["new", "read"] } }
        : status === "done"
          ? { status: "done" }
          : {};
    const messages = await db().message.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    const counts = await db().message.groupBy({ by: ["status"], _count: { _all: true } });
    res.json({
      counts: Object.fromEntries(counts.map((c) => [c.status, c._count._all])),
      messages: messages.map((m) => ({
        id: m.id,
        fullName: m.fullName,
        phone: m.phone,
        email: m.email,
        topic: m.topic,
        body: m.body,
        locale: m.locale,
        status: m.status,
        createdAt: m.createdAt.toISOString(),
        doneAt: m.doneAt?.toISOString() ?? null,
      })),
    });
  });

  r.post("/messages/:id/status", desk, async (req, res) => {
    const { status } = parse(z.object({ status: messageStatusSchema }), req.body);
    const m = await db().message.findUnique({ where: { id: idParam(req) } });
    if (!m) throw new AppError(404, "notFound");
    if (m.status === status || (status === "read" && m.status === "done"))
      return res.json({ ok: true });
    await db().message.update({
      where: { id: m.id },
      data: {
        status,
        ...(status === "read" ? { readAt: m.readAt ?? now() } : {}),
        ...(status === "done" ? { doneAt: now(), doneById: req.auth!.user.id } : { doneAt: null }),
      },
    });
    if (status !== "read")
      await audit(
        actorOf(req),
        status === "done" ? "message.done" : "message.reopened",
        "messages",
        m.id,
        { from: m.fullName },
      );
    res.json({ ok: true });
  });

  // ---- Data requests -------------------------------------------------------------------------
  r.get("/data-requests", owner, async (_req, res) => {
    const requests = await db().dataRequest.findMany({ orderBy: [{ receivedAt: "desc" }] });
    res.json({
      now: now().toISOString(),
      requests: requests.map((d) => ({
        id: d.id,
        reference: d.reference,
        kind: d.kind,
        fullName: d.fullName,
        phone: d.phone,
        email: d.email,
        details: d.details,
        status: d.status,
        steps: d.steps,
        receivedAt: d.receivedAt.toISOString(),
        dueAt: d.dueAt.toISOString(),
        closedAt: d.closedAt?.toISOString() ?? null,
      })),
    });
  });

  r.post("/data-requests/:id/step", owner, async (req, res) => {
    const input = parse(dataRequestStepSchema, req.body);
    const updated = await setStep(idParam(req), input.step, input.done, actorOf(req));
    res.json({
      status: updated.status,
      steps: updated.steps,
      closedAt: updated.closedAt?.toISOString() ?? null,
    });
  });

  r.get("/data-requests/:id/export.:format", owner, async (req, res) => {
    const format = String(req.params.format);
    if (format !== "json" && format !== "html") throw new AppError(404, "notFound");
    const request = await db().dataRequest.findUnique({ where: { id: idParam(req) } });
    if (!request) throw new AppError(404, "notFound");
    const data = await collectPatientData(request);
    await audit(actorOf(req), "privacy.exported", "privacy", request.reference, {
      from: request.fullName,
      format,
    });
    res.setHeader("Cache-Control", "no-store");
    if (format === "json") {
      res.setHeader("Content-Disposition", `attachment; filename="${request.reference}.json"`);
      return res.json({
        request: {
          reference: request.reference,
          kind: request.kind,
          receivedAt: request.receivedAt,
        },
        ...data,
      });
    }
    const settings = await getSettings();
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
    res.send(exportHtml(request, data, settings.clinic.name));
  });

  r.post("/data-requests/:id/delete-data", owner, async (req, res) => {
    // Double confirm: the dashboard asks twice and sends the reference typed by the owner.
    const { confirm } = parse(z.object({ confirm: z.string() }), req.body);
    const request = await db().dataRequest.findUnique({ where: { id: idParam(req) } });
    if (!request) throw new AppError(404, "notFound");
    if (confirm.trim().toUpperCase() !== request.reference)
      throw new AppError(400, "confirmMismatch");
    res.json(await deleteBookingData(request.id, actorOf(req)));
  });

  // ---- Activity (read-only) ------------------------------------------------------------------
  const activityWhere = (category?: string): Prisma.AuditLogWhereInput => {
    if (!category) return {};
    if (category === "settings") return { category: "settings" };
    return { category };
  };

  r.get("/activity", owner, async (req, res) => {
    const q = parse(activityQuerySchema, req.query);
    const take = 40;
    const [total, rows] = await Promise.all([
      db().auditLog.count({ where: activityWhere(q.category) }),
      db().auditLog.findMany({
        where: activityWhere(q.category),
        orderBy: { at: "desc" },
        skip: (q.page - 1) * take,
        take,
      }),
    ]);
    const users = await db().user.findMany({ select: { id: true, role: true } });
    res.json({
      total,
      page: q.page,
      pageSize: take,
      items: rows.map((a) => ({
        id: a.id.toString(),
        at: a.at.toISOString(),
        actor: a.actorLabel,
        actorRole: users.find((u) => u.id === a.actorId)?.role ?? null,
        action: a.action,
        category: a.category,
        target: a.target,
        data: a.data,
        device: a.device,
        ip: a.ip,
      })),
    });
  });

  r.get("/activity/export.csv", owner, async (req, res) => {
    const q = parse(activityQuerySchema, req.query);
    const rows = await db().auditLog.findMany({
      where: activityWhere(q.category),
      orderBy: { at: "desc" },
      take: 10_000,
    });
    const cell = (v: unknown) => {
      const s = typeof v === "string" ? v : JSON.stringify(v ?? "");
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const lines = rows.map((a) =>
      [
        a.at.toISOString(),
        a.actorLabel,
        a.action,
        a.category,
        a.target ?? "",
        a.data,
        a.device ?? "",
        a.ip ?? "",
      ]
        .map(cell)
        .join(","),
    );
    await audit(actorOf(req), "export.activity", "settings", null, { rows: rows.length });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="activity-${toClinicDate(now())}.csv"`,
    );
    res.setHeader("Cache-Control", "no-store");
    res.send(
      "\uFEFF" +
        [
          ["When (UTC)", "Who", "Action", "Category", "Target", "Details", "Device", "IP"]
            .map(cell)
            .join(","),
          ...lines,
        ].join("\r\n"),
    );
  });

  return r;
}
