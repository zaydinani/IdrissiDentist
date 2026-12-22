import type { AppointmentStatus, Prisma } from "@prisma/client";
import { Router, type Request } from "express";
import { z } from "zod";
import { freeGaps } from "@template-dental/shared/availability";
import { addDays, toClinicDate, weekdayOf, zonedToUtc } from "@template-dental/shared/dates";
import {
  appointmentListQuerySchema,
  cancelByStaffSchema,
  moveInputSchema,
  phoneBookingSchema,
  staffNoteSchema,
  statusChangeSchema,
  type AppointmentRow,
} from "@template-dental/shared/schemas/admin";
import { isoDateSchema, localeSchema } from "@template-dental/shared/schemas/common";
import { parse } from "../app";
import { actorOf, ownPractitionerScope, requireRole } from "../auth/session";
import { bookByPhone, changeStatus, moveAppointment } from "../domain/bookings";
import { availabilityContext, getClosures, getWeeklyHours, serviceName } from "../domain/clinic";
import { audit } from "../lib/audit";
import { AppError, db, now } from "../lib/core";
import { visitWhatsappLink } from "../lib/outbox";

export const PAGE_SIZE = 12;

export const ROW_INCLUDE = {
  patient: true,
  service: true,
  practitioner: true,
} satisfies Prisma.AppointmentInclude;
type RowSource = Prisma.AppointmentGetPayload<{ include: typeof ROW_INCLUDE }>;

export function toRow(a: RowSource, locale: "en" | "fr" | "ar" = "en"): AppointmentRow {
  return {
    id: a.id,
    reference: a.reference,
    startsAt: a.startsAt.toISOString(),
    endsAt: a.endsAt.toISOString(),
    status: a.status,
    source: a.source,
    serviceId: a.serviceId as AppointmentRow["serviceId"],
    serviceName: a.label ?? serviceName(a.service, locale),
    practitionerId: a.practitionerId,
    practitionerName: a.practitioner.name,
    patient: {
      id: a.patient.id,
      fullName: a.patient.fullName,
      phone: a.patient.phone,
      ...(a.patient.email ? { email: a.patient.email } : {}),
      ...(a.childFirstName ? { childFirstName: a.childFirstName } : {}),
      reminderLocale: a.patient.reminderLocale,
    },
    ...(a.patientNote ? { patientNote: a.patientNote } : {}),
    ...(a.staffNote ? { staffNote: a.staffNote } : {}),
    ...(a.cancelReason ? { cancelReason: a.cancelReason } : {}),
    ...(a.childFirstName ? { bookedBy: a.patient.fullName } : {}),
  };
}

const localeOf = (req: Request) => parse(localeSchema.default("en"), req.query.locale);

/** Start and end (UTC) of a range of clinic days, inclusive. */
export const dayBounds = (from: string, to: string) => ({
  gte: zonedToUtc(from, "00:00"),
  lt: zonedToUtc(addDays(to, 1), "00:00"),
});

function scopeWhere(req: Request): Prisma.AppointmentWhereInput {
  const own = ownPractitionerScope(req);
  return own ? { practitionerId: own } : {};
}

async function mustSee(req: Request, id: string) {
  const a = await db().appointment.findUnique({ where: { id }, include: ROW_INCLUDE });
  const own = ownPractitionerScope(req);
  if (!a || (own && a.practitionerId !== own)) throw new AppError(404, "notFound");
  return a;
}

function searchWhere(q: string): Prisma.AppointmentWhereInput {
  const digits = q.replace(/\D/g, "");
  return {
    OR: [
      { patient: { fullName: { contains: q, mode: "insensitive" } } },
      { childFirstName: { contains: q, mode: "insensitive" } },
      { reference: { contains: q.toUpperCase() } },
      ...(digits.length >= 3 ? [{ patient: { phone: { contains: digits } } }] : []),
    ],
  };
}

export function visitsRouter() {
  const r = Router();

  // ---- Today ----------------------------------------------------------------------------
  r.get("/today", async (req, res) => {
    const locale = localeOf(req);
    const today = toClinicDate(now());
    const where = { ...scopeWhere(req), startsAt: dayBounds(today, today) };
    const rows = (
      await db().appointment.findMany({ where, include: ROW_INCLUDE, orderBy: { startsAt: "asc" } })
    ).map((a) => toRow(a, locale));
    const live = rows.filter((v) => v.status !== "cancelled" && v.status !== "no_show");
    const ctx = await availabilityContext({ from: today, to: today });
    const practitioners = await db().practitioner.findMany({
      orderBy: { order: "asc" },
      include: { user: true },
    });
    const own = ownPractitionerScope(req);
    const gaps = practitioners
      .filter((p) => p.bookable && (!own || p.id === own))
      .flatMap((p) =>
        freeGaps(ctx, { practitionerId: p.id, date: today, minMinutes: 30 }).map((g) => ({
          ...g,
          practitionerId: p.id,
        })),
      );
    const upcoming = live.find((v) => new Date(v.startsAt) > now() && v.status !== "active");
    let reminder: { channel: string; locale: string } | null = null;
    if (upcoming) {
      const sent = await db().notification.findFirst({
        where: { appointmentId: upcoming.id, sentAt: { not: null } },
        orderBy: { sentAt: "desc" },
      });
      if (sent) reminder = { channel: sent.channel, locale: upcoming.patient.reminderLocale };
    }
    const isOwner = req.auth!.user.role === "owner";
    const [pending, newMessages, openRequests] = await Promise.all([
      db().appointment.count({
        where: { ...scopeWhere(req), status: "pending", startsAt: { gte: now() } },
      }),
      req.auth!.user.role === "practitioner" ? 0 : db().message.count({ where: { status: "new" } }),
      isOwner
        ? db().dataRequest.findMany({
            where: { status: { not: "done" } },
            orderBy: { dueAt: "asc" },
          })
        : [],
    ]);
    const weekday = weekdayOf(today);
    const closures = ctx.closures.filter((c) => c.date === today);
    const team = await Promise.all(
      practitioners.map(async (p) => {
        const away = closures.some(
          (c) => !c.range && (!c.practitionerId || c.practitionerId === p.id),
        );
        const works =
          p.workDays.includes(weekday) &&
          !away &&
          (ctx.hours[String(weekday) as "1"] ?? []).length > 0;
        let back: string | null = null;
        if (!works) {
          for (let d = addDays(today, 1), i = 0; i < 21; d = addDays(d, 1), i++) {
            const wd = weekdayOf(d);
            if (p.workDays.includes(wd) && (ctx.hours[String(wd) as "1"] ?? []).length > 0) {
              back = d;
              break;
            }
          }
        }
        const ranges = ctx.hours[String(weekday) as "1"] ?? [];
        return {
          id: p.id,
          name: p.shortName,
          dentist: p.bookable,
          works,
          from: works ? (ranges[0]?.start ?? null) : null,
          to: works ? (ranges.at(-1)?.end ?? null) : null,
          back,
        };
      }),
    );
    res.json({
      date: today,
      now: now().toISOString(),
      counts: {
        visits: live.length,
        toCome: live.filter((v) => v.status === "confirmed" && new Date(v.startsAt) > now()).length,
        waiting: live.filter((v) => v.status === "pending").length,
        cancelled: rows.length - live.length,
      },
      visits: rows,
      gaps,
      nextUp: upcoming ? { visit: upcoming, reminder } : null,
      needs: {
        pending,
        messages: newMessages,
        dataRequests: openRequests.length,
        nextDataRequestDue: openRequests[0]?.dueAt.toISOString() ?? null,
      },
      team,
    });
  });

  // ---- Agenda (week or day) ---------------------------------------------------------------
  r.get("/agenda", async (req, res) => {
    const q = parse(
      z.object({ from: isoDateSchema, to: isoDateSchema, practitionerId: z.string().optional() }),
      req.query,
    );
    if (q.to < q.from || addDays(q.from, 13) < q.to) throw new AppError(400, "invalid");
    const locale = localeOf(req);
    const own = ownPractitionerScope(req);
    const practitionerId =
      own ?? (q.practitionerId && q.practitionerId !== "both" ? q.practitionerId : undefined);
    const where: Prisma.AppointmentWhereInput = {
      startsAt: dayBounds(q.from, q.to),
      ...(practitionerId ? { practitionerId } : {}),
    };
    const [appointments, hours, closures, practitioners, ctx] = await Promise.all([
      db().appointment.findMany({ where, include: ROW_INCLUDE, orderBy: { startsAt: "asc" } }),
      getWeeklyHours(),
      getClosures(q.from, q.to),
      db().practitioner.findMany({ where: { bookable: true }, orderBy: { order: "asc" } }),
      availabilityContext({ from: q.from, to: q.to }),
    ]);
    let freeTimes = 0;
    for (let d = q.from; d <= q.to; d = addDays(d, 1)) {
      for (const p of practitioners) {
        if (practitionerId && p.id !== practitionerId) continue;
        if (new Date(zonedToUtc(addDays(d, 1), "00:00")) < now()) continue;
        freeTimes += freeGaps(ctx, { practitionerId: p.id, date: d, minMinutes: 30 }).reduce(
          (n, g) => n + Math.floor(g.minutes / 30),
          0,
        );
      }
    }
    const rows = appointments.map((a) => toRow(a, locale));
    res.json({
      from: q.from,
      to: q.to,
      hours,
      closures: closures.perDay,
      practitioners: practitioners.map((p) => ({
        id: p.id,
        name: p.name,
        shortName: p.shortName,
        workDays: p.workDays,
      })),
      appointments: rows,
      stats: {
        visits: rows.filter((r) => r.status !== "cancelled").length,
        noShows: rows.filter((r) => r.status === "no_show").length,
        freeTimes,
      },
    });
  });

  // ---- Appointments list, export, search -----------------------------------------------------
  function listWhere(
    req: Request,
    q: z.infer<typeof appointmentListQuerySchema>,
    withStatus: boolean,
  ) {
    const where: Prisma.AppointmentWhereInput = { ...scopeWhere(req) };
    if (q.from || q.to) where.startsAt = dayBounds(q.from ?? "2000-01-01", q.to ?? "2100-01-01");
    if (q.practitionerId && q.practitionerId !== "both" && !ownPractitionerScope(req))
      where.practitionerId = q.practitionerId;
    if (q.q) Object.assign(where, searchWhere(q.q));
    if (withStatus && q.status) where.status = q.status;
    return where;
  }

  r.get("/appointments", async (req, res) => {
    const q = parse(appointmentListQuerySchema, req.query);
    const locale = localeOf(req);
    const base = listWhere(req, q, false);
    const where = listWhere(req, q, true);
    // Today and what's coming first (soonest first), then the past (most recent first).
    const todayStart = zonedToUtc(toClinicDate(now()), "00:00");
    const upcoming: Prisma.AppointmentWhereInput = {
      AND: [where, { startsAt: { gte: todayStart } }],
    };
    const past: Prisma.AppointmentWhereInput = { AND: [where, { startsAt: { lt: todayStart } }] };
    const [total, ahead, grouped] = await Promise.all([
      db().appointment.count({ where }),
      db().appointment.count({ where: upcoming }),
      db().appointment.groupBy({ by: ["status"], where: base, _count: { _all: true } }),
    ]);
    const offset = (q.page - 1) * PAGE_SIZE;
    const fromAhead = Math.max(0, Math.min(PAGE_SIZE, ahead - offset));
    const [first, rest] = await Promise.all([
      fromAhead > 0
        ? db().appointment.findMany({
            where: upcoming,
            include: ROW_INCLUDE,
            orderBy: [{ startsAt: "asc" }],
            skip: offset,
            take: fromAhead,
          })
        : [],
      fromAhead < PAGE_SIZE
        ? db().appointment.findMany({
            where: past,
            include: ROW_INCLUDE,
            orderBy: [{ startsAt: "desc" }],
            skip: Math.max(0, offset - ahead),
            take: PAGE_SIZE - fromAhead,
          })
        : [],
    ]);
    const items = [...first, ...rest];
    const counts: Record<string, number> = { all: 0 };
    for (const g of grouped) {
      counts[g.status] = g._count._all;
      counts.all = (counts.all ?? 0) + g._count._all;
    }
    res.json({
      total,
      page: q.page,
      pageSize: PAGE_SIZE,
      counts,
      items: items.map((a) => toRow(a, locale)),
    });
  });

  r.get("/appointments/export.csv", requireRole("owner", "reception"), async (req, res) => {
    const q = parse(appointmentListQuerySchema, req.query);
    const items = await db().appointment.findMany({
      where: listWhere(req, q, true),
      include: ROW_INCLUDE,
      orderBy: { startsAt: "asc" },
      take: 5000,
    });
    const cell = (v: unknown) => {
      const s = String(v ?? "");
      // Spreadsheet formula injection: never let a cell start with = + - @.
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const header = [
      "Reference",
      "Date",
      "Time",
      "Minutes",
      "Patient",
      "Phone",
      "Treatment",
      "Dentist",
      "Status",
      "Via",
    ];
    const lines = items.map((a) => {
      const row = toRow(a);
      const start = new Date(row.startsAt);
      return [
        row.reference,
        toClinicDate(start),
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Casablanca",
          hour: "2-digit",
          minute: "2-digit",
        }).format(start),
        (new Date(row.endsAt).getTime() - start.getTime()) / 60_000,
        row.patient.fullName,
        row.patient.phone,
        row.serviceName,
        row.practitionerName,
        row.status,
        row.source,
      ]
        .map(cell)
        .join(",");
    });
    await audit(actorOf(req), "export.appointments", "settings", null, { rows: items.length });
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="appointments-${toClinicDate(now())}.csv"`,
    );
    res.setHeader("Cache-Control", "no-store");
    res.send("\uFEFF" + [header.map(cell).join(","), ...lines].join("\r\n"));
  });

  r.get("/search", async (req, res) => {
    const { q } = parse(z.object({ q: z.string().trim().min(2).max(80) }), req.query);
    const items = await db().appointment.findMany({
      where: { ...scopeWhere(req), ...searchWhere(q) },
      include: ROW_INCLUDE,
      orderBy: { startsAt: "desc" },
      take: 8,
    });
    res.json({ items: items.map((a) => toRow(a, localeOf(req))) });
  });

  // ---- One appointment ----------------------------------------------------------------------
  r.get("/appointments/:id", async (req, res) => {
    const a = await mustSee(req, String(req.params.id));
    const locale = localeOf(req);
    const [events, past, visitCount] = await Promise.all([
      db().appointmentEvent.findMany({ where: { appointmentId: a.id }, orderBy: { at: "desc" } }),
      db().appointment.findMany({
        where: { patientId: a.patientId, id: { not: a.id }, startsAt: { lt: a.startsAt } },
        include: ROW_INCLUDE,
        orderBy: { startsAt: "desc" },
        take: 5,
      }),
      db().appointment.count({
        where: {
          patientId: a.patientId,
          startsAt: { lte: a.startsAt },
          status: { not: "cancelled" },
        },
      }),
    ]);
    const moved = events.find((e) => e.kind === "moved");
    res.json({
      visit: toRow(a, locale),
      createdAt: a.createdAt.toISOString(),
      consentAt: a.patient.consentAt.toISOString(),
      visitNumber: visitCount,
      movedFrom: moved
        ? {
            from: (moved.data as { from?: string }).from ?? null,
            byPatient: Boolean((moved.data as { byPatient?: boolean }).byPatient),
          }
        : null,
      events: events.map((e) => ({
        id: e.id,
        at: e.at.toISOString(),
        kind: e.kind,
        data: e.data,
        actor: e.actorLabel,
      })),
      pastVisits: past.map((p) => toRow(p, locale)),
    });
  });

  r.post("/appointments", async (req, res) => {
    const input = parse(
      phoneBookingSchema.extend({ durationMinutes: z.number().int().min(10).max(180).optional() }),
      req.body,
    );
    const own = ownPractitionerScope(req);
    if (own && input.practitionerId !== own) throw new AppError(403, "forbidden");
    const result = await bookByPhone(
      {
        serviceId: input.serviceId,
        practitionerId: input.practitionerId,
        startsAt: input.startsAt,
        fullName: input.fullName,
        phone: input.phone,
        email: input.email,
        childFirstName: input.childFirstName,
        patientNote: input.patientNote,
        staffNote: input.staffNote,
        reminderLocale: input.reminderLocale,
        durationMinutes: input.durationMinutes,
      },
      actorOf(req),
    );
    if (!result.ok) throw new AppError(409, result.reason);
    if (input.messageId && req.auth!.user.role !== "practitioner") {
      await db().message.updateMany({
        where: { id: input.messageId, status: { not: "done" } },
        data: { status: "done", doneAt: now(), doneById: req.auth!.user.id },
      });
    }
    const full = await db().appointment.findUniqueOrThrow({
      where: { id: result.appointment.id },
      include: ROW_INCLUDE,
    });
    res.status(201).json({
      visit: toRow(full, localeOf(req)),
      whatsappLink: await visitWhatsappLink(full, "confirmed"),
    });
  });

  r.post("/appointments/:id/status", async (req, res) => {
    const input = parse(statusChangeSchema, req.body);
    await mustSee(req, String(req.params.id));
    const updated = await changeStatus(
      String(req.params.id),
      input.status as AppointmentStatus,
      actorOf(req),
      {
        reason: input.reason,
        scopePractitionerId: ownPractitionerScope(req),
      },
    );
    const full = await db().appointment.findUniqueOrThrow({
      where: { id: updated.id },
      include: ROW_INCLUDE,
    });
    // A message to send only for the changes the patient needs to hear about.
    const template =
      full.status === "confirmed" ? "confirmed" : full.status === "cancelled" ? "cancelled" : null;
    res.json({
      visit: toRow(full, localeOf(req)),
      whatsappLink: template ? await visitWhatsappLink(full, template) : null,
    });
  });

  r.post("/appointments/:id/cancel", async (req, res) => {
    const input = parse(cancelByStaffSchema, req.body);
    await mustSee(req, String(req.params.id));
    const updated = await changeStatus(String(req.params.id), "cancelled", actorOf(req), {
      reason: input.reason,
      scopePractitionerId: ownPractitionerScope(req),
    });
    const full = await db().appointment.findUniqueOrThrow({
      where: { id: updated.id },
      include: ROW_INCLUDE,
    });
    res.json({
      visit: toRow(full, localeOf(req)),
      whatsappLink: await visitWhatsappLink(full, "cancelled"),
    });
  });

  r.post("/appointments/:id/move", async (req, res) => {
    const input = parse(moveInputSchema, req.body);
    await mustSee(req, String(req.params.id));
    const own = ownPractitionerScope(req);
    if (own && input.practitionerId && input.practitionerId !== own)
      throw new AppError(403, "forbidden");
    const moved = await moveAppointment(String(req.params.id), input.startsAt, actorOf(req), {
      practitionerId: input.practitionerId,
      scopePractitionerId: own,
    });
    if (!moved.ok) throw new AppError(moved.reason === "notFound" ? 404 : 409, moved.reason);
    const full = await db().appointment.findUniqueOrThrow({
      where: { id: moved.appointment.id },
      include: ROW_INCLUDE,
    });
    res.json({
      visit: toRow(full, localeOf(req)),
      whatsappLink: await visitWhatsappLink(full, "moved"),
    });
  });

  r.patch("/appointments/:id/note", async (req, res) => {
    const input = parse(staffNoteSchema, req.body);
    const a = await mustSee(req, String(req.params.id));
    await db().appointment.update({ where: { id: a.id }, data: { staffNote: input.note || null } });
    await db().appointmentEvent.create({
      data: {
        at: now(),
        appointmentId: a.id,
        kind: "note",
        data: {},
        actorId: req.auth!.user.id,
        actorLabel: req.auth!.user.name,
      },
    });
    res.json({ ok: true });
  });

  /** Treatments and dentists for the phone-booking form (every role). */
  r.get("/booking-options", async (req, res) => {
    const locale = localeOf(req);
    const own = ownPractitionerScope(req);
    const [services, practitioners] = await Promise.all([
      db().service.findMany({ orderBy: { order: "asc" }, include: { practitioners: true } }),
      db().practitioner.findMany({ where: { bookable: true }, orderBy: { order: "asc" } }),
    ]);
    res.json({
      services: services.map((s) => ({
        id: s.id,
        name: serviceName(s, locale),
        durationMinutes: s.minutes,
        practitionerIds: s.practitioners.map((p) => p.id),
      })),
      practitioners: practitioners
        .filter((p) => !own || p.id === own)
        .map((p) => ({ id: p.id, name: p.name, shortName: p.shortName, workDays: p.workDays })),
    });
  });

  /** Free times for the phone-booking picker: gaps per practitioner on one day. */
  r.get("/free-times", async (req, res) => {
    const q = parse(
      z.object({
        date: isoDateSchema,
        practitionerId: z.string().optional(),
        minutes: z.coerce.number().int().min(10).max(180).default(30),
      }),
      req.query,
    );
    const own = ownPractitionerScope(req);
    const ctx = await availabilityContext({ from: q.date, to: q.date });
    const people = ctx.practitioners.filter(
      (p) =>
        p.bookable && (!own || p.id === own) && (!q.practitionerId || p.id === q.practitionerId),
    );
    res.json({
      gaps: people.flatMap((p) =>
        freeGaps(ctx, { practitionerId: p.id, date: q.date, minMinutes: q.minutes }).map((g) => ({
          ...g,
          practitionerId: p.id,
        })),
      ),
    });
  });

  return r;
}
