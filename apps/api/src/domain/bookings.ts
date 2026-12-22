import { Prisma } from "@prisma/client";
import type { Appointment, AppointmentStatus, Locale } from "@prisma/client";
import {
  assignPractitioner,
  bookingWindow,
  slotsForDay,
  staffTimeProblem,
  type TimeProblem,
} from "@template-dental/shared/availability";
import { addDays, toClinicDate } from "@template-dental/shared/dates";
import { blocksTime, canTransition } from "@template-dental/shared/status";
import type { Actor } from "../lib/audit";
import { audit } from "../lib/audit";
import { AppError, db, now, randomToken, sha256 } from "../lib/core";
import { notifyVisit } from "../lib/outbox";
import { env } from "../env";
import { availabilityContext, getServiceRow, getSettings, ruleService, type Db } from "./clinic";

type Tx = Prisma.TransactionClient;

/**
 * Every write that books or moves time runs here, in one transaction behind a clinic-wide
 * advisory lock: the availability check and the insert can never interleave with another
 * booking, so two people can't take the same time (tested with parallel requests).
 */
export async function withBookingLock<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
  try {
    return await db().$transaction(
      async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('idrissi-bookings'))`;
        return fn(tx);
      },
      { timeout: 15_000, maxWait: 10_000 },
    );
  } catch (e) {
    // The database's own overlap guard (exclusion constraint) behind the lock.
    if (e instanceof Error && e.message.includes("Appointment_no_overlap"))
      throw new AppError(409, "slotTaken");
    throw e;
  }
}

async function nextReference(tx: Tx, at: Date): Promise<string> {
  const yymm = toClinicDate(at).slice(2, 7).replace("-", "");
  const prefix = `IDR-${yymm}-`;
  const last = await tx.appointment.findFirst({
    where: { reference: { startsWith: prefix } },
    orderBy: { reference: "desc" },
    select: { reference: true },
  });
  const n = last ? Number(last.reference.slice(prefix.length)) + 1 : 1;
  return `${prefix}${String(n).padStart(4, "0")}`;
}

async function findOrCreatePatient(
  tx: Tx,
  p: {
    fullName: string;
    phone: string;
    email?: string | undefined;
    reminderLocale: Locale;
    consentAt: Date;
  },
) {
  const phone = p.phone.replace(/[^\d+]/g, "");
  const existing = await tx.patient.findFirst({
    where: { phone, fullName: { equals: p.fullName, mode: "insensitive" }, anonymisedAt: null },
  });
  if (existing) {
    return tx.patient.update({
      where: { id: existing.id },
      data: {
        reminderLocale: p.reminderLocale,
        consentAt: p.consentAt,
        ...(p.email ? { email: p.email } : {}),
      },
    });
  }
  return tx.patient.create({
    data: {
      fullName: p.fullName,
      phone,
      email: p.email ?? null,
      reminderLocale: p.reminderLocale,
      consentAt: p.consentAt,
    },
  });
}

export interface NewBooking {
  serviceId: string;
  practitionerId: string; // or "any" (online only)
  startsAt: string;
  fullName: string;
  phone: string;
  email?: string | undefined;
  childFirstName?: string | undefined;
  patientNote?: string | undefined;
  staffNote?: string | undefined;
  reminderLocale: Locale;
  label?: string | undefined;
}

export type BookingOutcome =
  | { ok: true; appointment: Appointment; token: string }
  | {
      ok: false;
      reason: "slotTaken" | "outOfWindow" | "notBookable" | "unknownPractitioner" | TimeProblem;
    };

/** Online booking (website): the patient's chosen slot must still be in the free list. */
export async function bookOnline(input: NewBooking, actor: Actor): Promise<BookingOutcome> {
  const service = await getServiceRow(input.serviceId);
  if (!service || service.emergency || !service.bookableOnline)
    return { ok: false, reason: "notBookable" };
  const date = toClinicDate(new Date(input.startsAt));

  return withBookingLock(async (tx) => {
    const ctx = await availabilityContext({ from: date, to: date }, { client: tx });
    const { first, last } = bookingWindow(ctx.now, ctx.windowWeeks);
    if (date < first || date > last) return { ok: false, reason: "outOfWindow" } as const;
    if (
      input.practitionerId !== "any" &&
      !ctx.practitioners.some((p) => p.id === input.practitionerId)
    ) {
      return { ok: false, reason: "unknownPractitioner" } as const;
    }
    const slots = slotsForDay(ctx, {
      service: ruleService(service),
      practitionerId: input.practitionerId,
      date,
    });
    const slot = slots.find((s) => s.startsAt === new Date(input.startsAt).toISOString());
    if (!slot) return { ok: false, reason: "slotTaken" } as const;
    const practitionerId =
      input.practitionerId === "any"
        ? assignPractitioner(slot, ctx.busy, date)
        : input.practitionerId;
    if (!practitionerId) return { ok: false, reason: "slotTaken" } as const;
    return insertAppointment(tx, {
      ...input,
      practitionerId,
      startsAt: slot.startsAt,
      endsAt: slot.endsAt,
      source: "online",
      status: "pending",
      actor,
      eventData: { firstAvailable: input.practitionerId === "any" },
    });
  });
}

/** Phone booking by the desk: any 5-minute start, same day allowed, still never overlapping. */
export async function bookByPhone(
  input: NewBooking & { durationMinutes?: number },
  actor: Actor,
): Promise<BookingOutcome> {
  const service = await getServiceRow(input.serviceId);
  if (!service) return { ok: false, reason: "notBookable" };
  const startsAt = new Date(input.startsAt);
  const endsAt = new Date(startsAt.getTime() + (input.durationMinutes ?? service.minutes) * 60_000);
  const date = toClinicDate(startsAt);

  return withBookingLock(async (tx) => {
    const ctx = await availabilityContext({ from: date, to: date }, { client: tx });
    const problem = staffTimeProblem(ctx, {
      practitionerId: input.practitionerId,
      startsAt,
      endsAt,
    });
    if (problem)
      return { ok: false, reason: problem === "overlap" ? "slotTaken" : problem } as const;
    return insertAppointment(tx, {
      ...input,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      source: "phone",
      status: "confirmed",
      actor,
      eventData: {},
    });
  });
}

async function insertAppointment(
  tx: Tx,
  b: NewBooking & {
    startsAt: string;
    endsAt: string;
    source: "online" | "phone";
    status: AppointmentStatus;
    actor: Actor;
    eventData: Record<string, unknown>;
  },
): Promise<BookingOutcome> {
  const at = now();
  const patient = await findOrCreatePatient(tx, {
    fullName: b.fullName,
    phone: b.phone,
    email: b.email,
    reminderLocale: b.reminderLocale,
    consentAt: at,
  });
  const token = randomToken(24);
  const appointment = await tx.appointment.create({
    data: {
      tokenHash: sha256(token),
      reference: await nextReference(tx, at),
      serviceId: b.serviceId,
      practitionerId: b.practitionerId,
      patientId: patient.id,
      childFirstName: b.childFirstName ?? null,
      label: b.label ?? null,
      startsAt: new Date(b.startsAt),
      endsAt: new Date(b.endsAt),
      status: b.status,
      source: b.source,
      patientNote: b.patientNote ?? null,
      staffNote: b.staffNote ?? null,
      reminderLocale: b.reminderLocale,
    },
  });
  await tx.appointmentEvent.create({
    data: {
      at: now(),
      appointmentId: appointment.id,
      kind: "booked",
      data: { source: b.source, serviceId: b.serviceId, ...b.eventData } as Prisma.InputJsonValue,
      actorId: b.actor.id ?? null,
      actorLabel: b.actor.label,
    },
  });
  const service = await tx.service.findUniqueOrThrow({ where: { id: b.serviceId } });
  await notifyVisit(
    tx,
    { ...appointment, patient, service },
    b.source === "online" ? "booking_received" : "confirmed",
    b.source === "online"
      ? { manageUrl: `${env().PUBLIC_SITE_URL}/${b.reminderLocale}/appointment/${token}` }
      : {},
  );
  await audit(
    b.actor,
    b.source === "online" ? "booking.online" : "booking.phone",
    "visits",
    appointment.reference,
    { patient: b.fullName, startsAt: b.startsAt },
    tx,
  );
  return { ok: true, appointment, token };
}

// ---- Status changes -----------------------------------------------------------------------

const EVENT_KIND: Partial<Record<AppointmentStatus, string>> = {
  confirmed: "confirmed",
  active: "arrived",
  completed: "done",
  no_show: "no_show",
  cancelled: "cancelled",
};

export async function changeStatus(
  id: string,
  to: AppointmentStatus,
  actor: Actor,
  opts: { reason?: string | undefined; scopePractitionerId?: string | undefined; client?: Db } = {},
): Promise<Appointment> {
  return db().$transaction(async (tx) => {
    const appt = await tx.appointment.findUnique({
      where: { id },
      include: { patient: true, service: true },
    });
    if (!appt || (opts.scopePractitionerId && appt.practitionerId !== opts.scopePractitionerId)) {
      throw new AppError(404, "notFound");
    }
    if (!canTransition(appt.status, to)) {
      throw new AppError(409, "badTransition", { from: appt.status, to });
    }
    if (to === "cancelled" && !opts.reason) throw new AppError(400, "reasonRequired");
    const updated = await tx.appointment.update({
      where: { id },
      data: { status: to, ...(to === "cancelled" ? { cancelReason: opts.reason ?? null } : {}) },
    });
    await tx.appointmentEvent.create({
      data: {
        at: now(),
        appointmentId: id,
        kind: EVENT_KIND[to] ?? to,
        data: { from: appt.status, to, ...(opts.reason ? { reason: opts.reason } : {}) },
        actorId: actor.id ?? null,
        actorLabel: actor.label,
      },
    });
    await audit(
      actor,
      `visit.${EVENT_KIND[to] ?? to}`,
      "visits",
      appt.reference,
      {
        patient: appt.patient.fullName,
        startsAt: appt.startsAt.toISOString(),
        ...(opts.reason ? { reason: opts.reason } : {}),
      },
      tx,
    );
    if (to === "confirmed" || to === "cancelled") await notifyVisit(tx, appt, to);
    return updated;
  });
}

/** Moves a visit (desk or patient). Keeps its length; checked like a new booking. */
export async function moveAppointment(
  id: string,
  startsAtIso: string,
  actor: Actor,
  opts: {
    practitionerId?: string | undefined;
    byPatient?: boolean;
    scopePractitionerId?: string | undefined;
  } = {},
): Promise<{ ok: true; appointment: Appointment } | { ok: false; reason: string }> {
  return withBookingLock(async (tx) => {
    const appt = await tx.appointment.findUnique({
      where: { id },
      include: { patient: true, service: { include: { practitioners: { select: { id: true } } } } },
    });
    if (!appt || (opts.scopePractitionerId && appt.practitionerId !== opts.scopePractitionerId)) {
      return { ok: false, reason: "notFound" } as const;
    }
    if (!blocksTime(appt.status) || appt.status === "completed" || appt.status === "active") {
      return { ok: false, reason: "notMovable" } as const;
    }
    const startsAt = new Date(startsAtIso);
    const length = appt.endsAt.getTime() - appt.startsAt.getTime();
    const endsAt = new Date(startsAt.getTime() + length);
    const practitionerId = opts.practitionerId ?? appt.practitionerId;
    const date = toClinicDate(startsAt);
    const ctx = await availabilityContext(
      { from: date, to: date },
      { client: tx, excludeAppointmentId: id },
    );

    if (opts.byPatient) {
      // Patients pick from the same free list as online booking.
      const slots = slotsForDay(ctx, { service: ruleService(appt.service), practitionerId, date });
      if (!slots.some((s) => s.startsAt === startsAt.toISOString()))
        return { ok: false, reason: "slotTaken" } as const;
    } else {
      const problem = staffTimeProblem(ctx, { practitionerId, startsAt, endsAt });
      if (problem)
        return { ok: false, reason: problem === "overlap" ? "slotTaken" : problem } as const;
    }
    const updated = await tx.appointment.update({
      where: { id },
      data: { startsAt, endsAt, practitionerId },
    });
    const data = { from: appt.startsAt.toISOString(), to: startsAt.toISOString(), practitionerId };
    await tx.appointmentEvent.create({
      data: {
        at: now(),
        appointmentId: id,
        kind: "moved",
        data: { ...data, byPatient: Boolean(opts.byPatient) },
        actorId: actor.id ?? null,
        actorLabel: actor.label,
      },
    });
    await audit(
      actor,
      opts.byPatient ? "visit.movedByPatient" : "visit.moved",
      "visits",
      appt.reference,
      { patient: appt.patient.fullName, ...data },
      tx,
    );
    await notifyVisit(tx, { ...appt, startsAt }, "moved");
    return { ok: true, appointment: updated } as const;
  });
}

// ---- Patient manage link ------------------------------------------------------------------

export type PatientState = "upcoming" | "locked" | "cancelled" | "past";

export async function patientState(
  appt: Pick<Appointment, "status" | "startsAt">,
): Promise<PatientState> {
  if (appt.status === "cancelled") return "cancelled";
  if (appt.startsAt <= now() || ["completed", "no_show", "active"].includes(appt.status))
    return "past";
  const { cutoffHours } = await getSettings();
  return appt.startsAt.getTime() - now().getTime() < cutoffHours * 3600_000 ? "locked" : "upcoming";
}

export async function findByToken(token: string) {
  if (!token || token.length < 16 || token.length > 100) return null;
  return db().appointment.findUnique({
    where: { tokenHash: sha256(token) },
    include: { patient: true, service: true, practitioner: true },
  });
}

/** For the dashboard's "Free times left" counter and Needs-you hints. */
export function weekRange(today: string) {
  return { from: today, to: addDays(today, 6) };
}
