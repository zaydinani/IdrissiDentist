import type { Appointment, Patient, Practitioner, Service } from "@prisma/client";
import { Router, type NextFunction, type Request, type Response } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { monthAvailability, nextFreeDays, slotsForDay } from "@template-dental/shared/availability";
import { addDays, toClinicDate } from "@template-dental/shared/dates";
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
import { HttpError, db, now, safeEqual } from "../lib/core";

/**
 * Routes the public website's server calls (never the browser directly): signed with the
 * shared secret in x-api-key. The visitor's IP comes in x-client-ip, trusted only here.
 */
function requireApiKey(req: Request, _res: Response, next: NextFunction) {
  const key = req.get("x-api-key") ?? "";
  if (!key || !safeEqual(key, env().API_SHARED_SECRET))
    return next(new HttpError(401, "badApiKey"));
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

const slotQuery = z.object({
  serviceId: serviceIdSchema,
  practitionerId: z.string().min(1).max(40).default("any"),
});

export function publicRouter() {
  const r = Router();
  r.use(requireApiKey);

  const formLimiter = rateLimit({
    windowMs: 10 * 60_000,
    limit: env().NODE_ENV === "test" ? 1000 : 10,
    keyGenerator: (req) => visitorIp(req) ?? "unknown",
    standardHeaders: "draft-8",
    legacyHeaders: false,
    validate: { keyGeneratorIpFallback: false },
    handler: (_req, _res, next) => next(new HttpError(429, "tooManyRequests")),
  });

  /** Everything the site needs to render hours, status, services and switches. */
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

  r.get("/month", async (req, res) => {
    const q = parse(slotQuery.extend({ month: z.string().regex(/^\d{4}-\d{2}$/) }), req.query);
    const service = await getServiceRow(q.serviceId);
    if (!service) throw new HttpError(404, "notFound");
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

  r.get("/slots", async (req, res) => {
    const q = parse(
      slotQuery.extend({ date: isoDateSchema, includeTaken: z.enum(["1", "0"]).optional() }),
      req.query,
    );
    const service = await getServiceRow(q.serviceId);
    if (!service) throw new HttpError(404, "notFound");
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

  r.get("/next-free", async (req, res) => {
    const q = parse(
      z.object({
        count: z.coerce.number().int().min(1).max(10).default(3),
        serviceId: serviceIdSchema.default("check-ups"),
        practitionerId: z.string().max(40).default("any"),
      }),
      req.query,
    );
    const service = await getServiceRow(q.serviceId);
    if (!service) throw new HttpError(404, "notFound");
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
    if (spam === "tooFast") throw new HttpError(400, "tooFast");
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
      return res.json({ ok: false, reason, alternatives });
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
    if (!a) throw new HttpError(404, "notFound");
    res.json(await appointmentView(a, tokenParam(req), localeOf(req)));
  });

  r.post("/appointments/:token/cancel", formLimiter, async (req, res) => {
    const { reason } = parse(z.object({ reason: z.string().trim().max(300).optional() }), req.body);
    const a = await findByToken(tokenParam(req));
    if (!a) return res.json({ ok: false, reason: "notFound" });
    const state = await patientState(a);
    if (state === "cancelled") return res.json({ ok: false, reason: "alreadyCancelled" });
    if (state === "past") return res.json({ ok: false, reason: "past" });
    if (state === "locked") return res.json({ ok: false, reason: "tooLate" });
    await changeStatus(a.id, "cancelled", websiteActor(req, "patient"), {
      reason: reason || "Cancelled online by the patient",
    });
    const fresh = await findByToken(tokenParam(req));
    res.json({
      ok: true,
      appointment: await appointmentView(fresh!, tokenParam(req), localeOf(req)),
    });
  });

  r.post("/appointments/:token/move", formLimiter, async (req, res) => {
    const { startsAt } = parse(z.object({ startsAt: utcInstantSchema }), req.body);
    const a = await findByToken(tokenParam(req));
    if (!a) return res.json({ ok: false, reason: "notFound" });
    const state = await patientState(a);
    if (state === "cancelled") return res.json({ ok: false, reason: "alreadyCancelled" });
    if (state === "past") return res.json({ ok: false, reason: "past" });
    if (state === "locked") return res.json({ ok: false, reason: "tooLate" });
    const moved = await moveAppointment(a.id, startsAt, websiteActor(req, "patient"), {
      byPatient: true,
    });
    if (!moved.ok)
      return res.json({
        ok: false,
        reason: moved.reason === "notFound" ? "notFound" : "slotTaken",
      });
    const fresh = await findByToken(tokenParam(req));
    res.json({
      ok: true,
      appointment: await appointmentView(fresh!, tokenParam(req), localeOf(req)),
    });
  });

  r.post("/messages", formLimiter, async (req, res) => {
    const input = parse(contactInputSchema, req.body);
    const locale = parse(localeSchema.default("en"), req.body?.locale);
    const spam = antiSpam(input);
    if (spam === "tooFast") throw new HttpError(400, "tooFast");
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
    if (spam === "tooFast") throw new HttpError(400, "tooFast");
    if (spam === "spam") return res.json({ ok: true, reference: "DR-0000" });
    const request = await createDataRequest(input, websiteActor(req));
    res.json({ ok: true, reference: request.reference });
  });

  return r;
}
