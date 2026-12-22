import type { Appointment, Patient, Practitioner, Service } from "@prisma/client";
import { Router, type NextFunction, type Request, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { monthAvailability, nextFreeDays, slotsForDay } from "@template-dental/shared/availability";
import { addDays, toClinicDate } from "@template-dental/shared/dates";
import { buildIcs } from "@template-dental/shared/ics";
import { getOpeningStatus } from "@template-dental/shared/opening-status";
import {
  isoDateSchema,
  localeSchema,
  serviceIdSchema,
  utcInstantSchema,
} from "@template-dental/shared/schemas/common";
import {
  MIN_FILL_MS,
  bookingInputSchema,
  contactInputSchema,
  dataRequestInputSchema,
} from "@template-dental/shared/schemas/forms";
import { parse } from "../app";
import {
  bookOnline,
  changeStatus,
  findByToken,
  moveAppointment,
  patientState,
} from "../domain/bookings";
import {
  availabilityContext,
  getClosures,
  getServiceRow,
  getSettings,
  getWeeklyHours,
  ruleService,
  serviceName,
} from "../domain/clinic";
import { createDataRequest } from "../domain/privacy";
import { env } from "../env";
import { WEBSITE, audit, type Actor } from "../lib/audit";
import { AppError, db, now, safeEqual } from "../lib/core";

/**
 * Routes the public website's server calls (never the browser directly): signed with the
 * shared secret in x-api-key. The visitor's IP comes in x-client-ip, trusted only here.
 */
function requireApiKey(req: Request, _res: Response, next: NextFunction) {
  const key = req.get("x-api-key") ?? "";
  if (!key || !safeEqual(key, env().API_SHARED_SECRET)) return next(new AppError(401, "badApiKey"));
  next();
}

const visitorIp = (req: Request) => (req.get("x-client-ip") ?? req.ip ?? "").slice(0, 64) || null;
const websiteActor = (req: Request, label = "website"): Actor => ({
  ...WEBSITE,
  label,
  ip: visitorIp(req),
});

type FullAppointment = Appointment & {
  patient: Patient;
  service: Service;
  practitioner: Practitioner;
};

/** The web app's Appointment shape (lib/data/schemas/entities.ts). */
export function webAppointment(a: FullAppointment, token: string) {
  return {
    id: a.id,
    token,
    reference: a.reference,
    serviceId: a.serviceId,
    practitionerId: a.practitionerId,
    startsAt: a.startsAt.toISOString(),
    endsAt: a.endsAt.toISOString(),
    status: a.status,
    patient: {
      fullName: a.patient.fullName,
      phone: a.patient.phone,
      ...(a.patient.email ? { email: a.patient.email } : {}),
      ...(a.childFirstName ? { childFirstName: a.childFirstName } : {}),
    },
    ...(a.patientNote ? { note: a.patientNote } : {}),
    reminderLocale: a.reminderLocale,
    consentAt: a.patient.consentAt.toISOString(),
    createdAt: a.createdAt.toISOString(),
  };
}

async function appointmentView(a: FullAppointment, token: string, locale: "en" | "fr" | "ar") {
  return {
    appointment: webAppointment(a, token),
    serviceName: serviceName(a.service, locale),
    practitionerName: a.practitioner.name,
    state: await patientState(a),
  };
}

function antiSpam(input: {
  website?: string | undefined;
  startedAt: number;
}): "spam" | "tooFast" | null {
  if (input.website) return "spam";
  if (Date.now() - input.startedAt < MIN_FILL_MS) return "tooFast";
  return null;
}

/** Patients change a visit online only until the cutoff; after that the site says "please call". */
async function guardPatientChange(a: FullAppointment | null): Promise<FullAppointment> {
  if (!a) throw new AppError(404, "notFound");
  const state = await patientState(a);
  if (state === "cancelled") throw new AppError(409, "alreadyCancelled");
  if (state === "past") throw new AppError(409, "past");
  if (state === "locked") throw new AppError(409, "tooLate");
  return a;
}

const slotQuery = z.object({
  serviceId: serviceIdSchema,
  practitionerId: z.string().min(1).max(40).default("any"),
});

export function publicRouter(opts: { rateLimits?: boolean | undefined } = {}) {
  const r = Router();
  r.use(requireApiKey);

  const formLimiter = rateLimit({
    windowMs: 10 * 60_000,
    limit: env().NODE_ENV === "test" && !opts.rateLimits ? 1000 : 10,
    keyGenerator: (req) => visitorIp(req) ?? "unknown",
    standardHeaders: "draft-8",
    legacyHeaders: false,
    validate: { keyGeneratorIpFallback: false },
    handler: (_req, _res, next) => next(new AppError(429, "tooManyRequests")),
  });

  /** Everything the site needs to render hours, status, services and switches, in one call. */
  r.get("/site", async (_req, res) => {
    const today = toClinicDate(now());
    const [settings, hours, closures, practitioners, services] = await Promise.all([
      getSettings(),
      getWeeklyHours(),
      getClosures(addDays(today, -1), addDays(today, 120)),
      db().practitioner.findMany({ orderBy: { order: "asc" } }),
      db().service.findMany({
        orderBy: { order: "asc" },
        include: { practitioners: { select: { id: true } } },
      }),
    ]);
    res.json({
      settings: {
        showBeforeAfter: settings.showBeforeAfter,
        showTestimonials: settings.showTestimonials,
        bookingWindowWeeks: settings.bookingWindowWeeks,
        cutoffHours: settings.cutoffHours,
        clinic: settings.clinic,
      },
      hours,
      // Reasons are staff-only text, except public holidays, whose name the site shows.
      closures: closures.perDay.map(({ id: _id, kind, reason, ...c }) => ({
        ...c,
        reason: kind === "holiday" ? reason : "",
      })),
      practitioners: practitioners.map((p) => ({
        id: p.id,
        name: p.name,
        workDays: p.workDays,
        bookable: p.bookable,
      })),
      services: services.map((s) => ({
        id: s.id,
        names: { en: s.nameEn, fr: s.nameFr, ar: s.nameAr },
        durationMinutes: s.minutes,
        bookableOnline: s.bookableOnline && !s.emergency,
        practitionerIds: s.practitioners.map((p) => p.id),
      })),
      now: now().toISOString(),
    });
  });

  /** Website switches and clinic details only. */
  r.get("/settings", async (_req, res) => {
    const settings = await getSettings();
    res.json({
      showBeforeAfter: settings.showBeforeAfter,
      showTestimonials: settings.showTestimonials,
      bookingWindowWeeks: settings.bookingWindowWeeks,
      cutoffHours: settings.cutoffHours,
      clinic: settings.clinic,
    });
  });

  r.get("/services", async (_req, res) => {
    const services = await db().service.findMany({
      orderBy: { order: "asc" },
      include: { practitioners: { select: { id: true } } },
    });
    res.json({
      items: services.map((s) => ({
        id: s.id,
        names: { en: s.nameEn, fr: s.nameFr, ar: s.nameAr },
        durationMinutes: s.minutes,
        bookableOnline: s.bookableOnline && !s.emergency,
        emergency: s.emergency,
        practitionerIds: s.practitioners.map((p) => p.id),
      })),
    });
  });

  r.get("/practitioners", async (_req, res) => {
    const practitioners = await db().practitioner.findMany({ orderBy: { order: "asc" } });
    res.json({
      items: practitioners.map((p) => ({
        id: p.id,
        name: p.name,
        workDays: p.workDays,
        bookable: p.bookable,
      })),
    });
  });

  /** Open now / closing soon / back at…, from the real hours and closures, in clinic time. */
  r.get("/status", async (req, res) => {
    const locale = parse(localeSchema.default("en"), req.query.locale);
    const today = toClinicDate(now());
    const [hours, closures] = await Promise.all([
      getWeeklyHours(),
      getClosures(addDays(today, -1), addDays(today, 15)),
    ]);
    const wholeDays = closures.perDay
      .filter((c) => !c.practitionerId && !c.range)
      .map((c) => ({ date: c.date, reason: c.kind === "holiday" ? c.reason : "" }));
    const status = getOpeningStatus(now(), { hours, closures: wholeDays }, locale);
    res.json({ ...status, nextChange: status.nextChange?.toISOString() ?? null });
  });

  r.get("/availability/days", async (req, res) => {
    const q = parse(slotQuery.extend({ month: z.string().regex(/^\d{4}-\d{2}$/) }), req.query);
    const service = await getServiceRow(q.serviceId);
    if (!service) throw new AppError(404, "notFound");
    const ctx = await availabilityContext({
      from: `${q.month}-01`,
      to: addDays(`${q.month}-01`, 31),
    });
    res.json(
      monthAvailability(ctx, {
        service: ruleService(service),
        practitionerId: q.practitionerId,
        month: q.month,
      }),
    );
  });

  r.get("/availability/times", async (req, res) => {
    const q = parse(
      slotQuery.extend({ date: isoDateSchema, includeTaken: z.enum(["1", "0"]).optional() }),
      req.query,
    );
    const service = await getServiceRow(q.serviceId);
    if (!service) throw new AppError(404, "notFound");
    const ctx = await availabilityContext({ from: q.date, to: q.date });
    res.json(
      slotsForDay(ctx, {
        service: ruleService(service),
        practitionerId: q.practitionerId,
        date: q.date,
        includeTaken: q.includeTaken === "1",
      }),
    );
  });

  r.get("/availability/next", async (req, res) => {
    const q = parse(
      z.object({
        count: z.coerce.number().int().min(1).max(10).default(3),
        serviceId: serviceIdSchema.default("check-ups"),
        practitionerId: z.string().max(40).default("any"),
      }),
      req.query,
    );
    const service = await getServiceRow(q.serviceId);
    if (!service) throw new AppError(404, "notFound");
    const today = toClinicDate(now());
    const settings = await getSettings();
    const ctx = await availabilityContext({
      from: today,
      to: addDays(today, settings.bookingWindowWeeks * 7),
    });
    res.json(
      nextFreeDays(
        ctx,
        { service: ruleService(service), practitionerId: q.practitionerId },
        q.count,
      ),
    );
  });

  r.post("/bookings", formLimiter, async (req, res) => {
    const input = parse(bookingInputSchema, req.body);
    const locale = parse(localeSchema.default("en"), req.body?.locale);
    const spam = antiSpam(input);
    if (spam === "tooFast") throw new AppError(400, "tooFast");
    if (spam === "spam") return res.json({ ok: false, reason: "slotTaken", alternatives: [] });
    const result = await bookOnline(
      {
        serviceId: input.serviceId,
        practitionerId: input.practitionerId,
        startsAt: input.startsAt,
        fullName: input.fullName,
        phone: input.phone,
        email: input.email,
        childFirstName: input.forChild ? input.childFirstName : undefined,
        patientNote: input.note,
        reminderLocale: input.reminderLocale,
      },
      websiteActor(req),
    );
    if (!result.ok) {
      const service = await getServiceRow(input.serviceId);
      const date = toClinicDate(new Date(input.startsAt));
      const ctx = await availabilityContext({ from: date, to: date });
      const alternatives = service
        ? slotsForDay(ctx, {
            service: ruleService(service),
            practitionerId: input.practitionerId,
            date,
          }).slice(0, 3)
        : [];
      const reason = ["slotTaken", "outOfWindow", "notBookable", "unknownPractitioner"].includes(
        result.reason,
      )
        ? result.reason
        : "slotTaken";
      throw new AppError(409, reason, { alternatives });
    }
    const full = await db().appointment.findUniqueOrThrow({
      where: { id: result.appointment.id },
      include: { patient: true, service: true, practitioner: true },
    });
    res.json({ ok: true, appointment: await appointmentView(full, result.token, locale) });
  });

  const tokenParam = (req: Request) => String(req.params.token ?? "");
  const localeOf = (req: Request) =>
    parse(localeSchema.default("en"), req.query.locale ?? req.body?.locale);

  r.get("/appointments/:token", async (req, res) => {
    const a = await findByToken(tokenParam(req));
    if (!a) throw new AppError(404, "notFound");
    res.json(await appointmentView(a, tokenParam(req), localeOf(req)));
  });

  r.post("/appointments/:token/cancel", formLimiter, async (req, res) => {
    const { reason } = parse(z.object({ reason: z.string().trim().max(300).optional() }), req.body);
    const a = await guardPatientChange(await findByToken(tokenParam(req)));
    await changeStatus(a.id, "cancelled", websiteActor(req, "patient"), {
      reason: reason || "Cancelled online by the patient",
    });
    const fresh = await findByToken(tokenParam(req));
    res.json({
      ok: true,
      appointment: await appointmentView(fresh!, tokenParam(req), localeOf(req)),
    });
  });

  r.post("/appointments/:token/reschedule", formLimiter, async (req, res) => {
    const { startsAt } = parse(z.object({ startsAt: utcInstantSchema }), req.body);
    const a = await guardPatientChange(await findByToken(tokenParam(req)));
    const moved = await moveAppointment(a.id, startsAt, websiteActor(req, "patient"), {
      byPatient: true,
    });
    if (!moved.ok)
      throw moved.reason === "notFound"
        ? new AppError(404, "notFound")
        : new AppError(409, "slotTaken");
    const fresh = await findByToken(tokenParam(req));
    res.json({
      ok: true,
      appointment: await appointmentView(fresh!, tokenParam(req), localeOf(req)),
    });
  });

  /** "Add to calendar": one iCalendar event in UTC. */
  r.get("/appointments/:token/ics", async (req, res) => {
    const a = await findByToken(tokenParam(req));
    if (!a) throw new AppError(404, "notFound");
    const settings = await getSettings();
    const locale = localeOf(req);
    const clinic = settings.clinic as { name?: string; address?: string };
    const ics = buildIcs({
      uid: `${a.reference}@idrissi`,
      startsAt: a.startsAt.toISOString(),
      endsAt: a.endsAt.toISOString(),
      title: `${serviceName(a.service, locale)} · ${clinic.name ?? "Dental clinic"}`,
      ...(clinic.address ? { location: clinic.address } : {}),
      description: `Ref. ${a.reference}`,
      stamp: now(),
    });
    res
      .type("text/calendar; charset=utf-8")
      .setHeader("content-disposition", `attachment; filename="${a.reference}.ics"`)
      .send(ics);
  });

  r.post("/messages", formLimiter, async (req, res) => {
    const input = parse(contactInputSchema, req.body);
    const locale = parse(localeSchema.default("en"), req.body?.locale);
    const spam = antiSpam(input);
    if (spam === "tooFast") throw new AppError(400, "tooFast");
    if (spam === "spam") return res.json({ ok: true, reference: "M-0000" });
    const message = await db().message.create({
      data: {
        fullName: input.fullName,
        phone: input.phone,
        email: input.email ?? null,
        topic: input.topic,
        body: input.message,
        locale,
      },
    });
    await audit(websiteActor(req), "message.received", "messages", message.id, {
      from: input.fullName,
    });
    const count = await db().message.count();
    res.json({ ok: true, reference: `M-${String(count).padStart(4, "0")}` });
  });

  r.post("/data-requests", formLimiter, async (req, res) => {
    const input = parse(dataRequestInputSchema, req.body);
    const spam = antiSpam(input);
    if (spam === "tooFast") throw new AppError(400, "tooFast");
    if (spam === "spam") return res.json({ ok: true, reference: "DR-0000" });
    const request = await createDataRequest(input, websiteActor(req));
    res.json({ ok: true, reference: request.reference });
  });

  return r;
}
