import type { Prisma, PrismaClient } from "@prisma/client";
import type { AvailabilityContext } from "@template-dental/shared/availability";
import { addDays } from "@template-dental/shared/dates";
import type { ClinicSettings } from "@template-dental/shared/schemas/admin";
import { settingsSchema } from "@template-dental/shared/schemas/admin";
import type { Closure, TimeRange, WeeklyHours } from "@template-dental/shared/schemas/entities";
type Locale = "en" | "fr" | "ar";
import { db, now } from "../lib/core";

export type Db = PrismaClient | Prisma.TransactionClient;

// ---- Settings -------------------------------------------------------------------------------------

export const DEFAULT_SETTINGS: ClinicSettings = {
  clinic: {
    name: "Cabinet Dentaire Dr. Idrissi",
    address: "Immeuble Al Andalous, 48 Boulevard Pasteur, 1st floor, 90000 Tangier",
    phone: "+212 5 39 94 27 18",
    whatsapp: "+212 6 61 48 30 25",
    email: "contact@cabinet-idrissi.ma",
    instagram: "",
  },
  showBeforeAfter: true,
  showTestimonials: true,
  bookingWindowWeeks: 8,
  cutoffHours: 24,
  reminderTiming: "dayBefore",
  retentionMonths: 24,
};

export async function getSettings(client: Db = db()): Promise<ClinicSettings> {
  const row = await client.setting.findUnique({ where: { key: "clinic" } });
  const parsed = settingsSchema.safeParse({
    ...DEFAULT_SETTINGS,
    ...((row?.value as object) ?? {}),
  });
  return parsed.success ? parsed.data : DEFAULT_SETTINGS;
}

export async function saveSettings(next: ClinicSettings, client: Db = db()): Promise<void> {
  await client.setting.upsert({
    where: { key: "clinic" },
    create: { key: "clinic", value: next as unknown as Prisma.InputJsonValue },
    update: { value: next as unknown as Prisma.InputJsonValue },
  });
}

// ---- Schedule ---------------------------------------------------------------------------------------

export async function getWeeklyHours(client: Db = db()): Promise<WeeklyHours> {
  const rows = await client.openingHours.findMany();
  const hours = { "0": [], "1": [], "2": [], "3": [], "4": [], "5": [], "6": [] } as WeeklyHours;
  for (const r of rows) hours[String(r.weekday) as keyof WeeklyHours] = r.ranges as TimeRange[];
  return hours;
}

export interface ClosureRow {
  id: string;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  practitionerId: string | null;
  kind: "holiday" | "blocked" | "away";
  reason: string;
}

/** Closures touching [from, to], one entry per day (what the availability rules expect). */
export async function getClosures(from: string, to: string, client: Db = db()) {
  const rows = (await client.closure.findMany({
    where: { startDate: { lte: to }, endDate: { gte: from } },
    orderBy: { startDate: "asc" },
  })) as ClosureRow[];
  const perDay: (Closure & { id: string; kind: ClosureRow["kind"] })[] = [];
  for (const r of rows) {
    for (
      let d = r.startDate < from ? from : r.startDate;
      d <= r.endDate && d <= to;
      d = addDays(d, 1)
    ) {
      perDay.push({
        id: r.id,
        kind: r.kind,
        date: d,
        reason: r.reason,
        ...(r.startTime && r.endTime ? { range: { start: r.startTime, end: r.endTime } } : {}),
        ...(r.practitionerId ? { practitionerId: r.practitionerId } : {}),
      });
    }
  }
  return { rows, perDay };
}

export async function practitionersForRules(client: Db = db()) {
  return client.practitioner.findMany({ orderBy: { order: "asc" } });
}

/** Everything the shared availability rules need, read from the database. */
export async function availabilityContext(
  range: { from: string; to: string },
  opts: { client?: Db; excludeAppointmentId?: string } = {},
): Promise<AvailabilityContext> {
  const client = opts.client ?? db();
  const [hours, closures, practitioners, settings, busy] = await Promise.all([
    getWeeklyHours(client),
    getClosures(addDays(range.from, -1), addDays(range.to, 1), client),
    practitionersForRules(client),
    getSettings(client),
    client.appointment.findMany({
      where: {
        status: { notIn: ["cancelled", "no_show"] },
        startsAt: { gte: new Date(`${addDays(range.from, -1)}T00:00:00Z`) },
        endsAt: { lte: new Date(`${addDays(range.to, 2)}T00:00:00Z`) },
        ...(opts.excludeAppointmentId ? { id: { not: opts.excludeAppointmentId } } : {}),
      },
      select: { practitionerId: true, startsAt: true, endsAt: true },
    }),
  ]);
  return {
    hours,
    closures: closures.perDay,
    practitioners: practitioners.map((p) => ({
      id: p.id,
      bookable: p.bookable,
      workDays: p.workDays,
    })),
    busy: busy.map((b) => ({
      practitionerId: b.practitionerId,
      startsAt: b.startsAt.toISOString(),
      endsAt: b.endsAt.toISOString(),
    })),
    now: now(),
    windowWeeks: settings.bookingWindowWeeks,
  };
}

// ---- Services -------------------------------------------------------------------------------------

export type ServiceRow = Prisma.ServiceGetPayload<{
  include: { practitioners: { select: { id: true } } };
}>;

export const serviceName = (
  s: { nameEn: string; nameFr: string; nameAr: string },
  locale: Locale,
) => (locale === "fr" ? s.nameFr : locale === "ar" ? s.nameAr : s.nameEn);

export function ruleService(s: ServiceRow) {
  return {
    id: s.id,
    bookableOnline: s.bookableOnline && !s.emergency,
    durationMinutes: s.minutes,
    practitionerIds: s.practitioners.map((p) => p.id),
  };
}

export async function getServiceRow(id: string, client: Db = db()): Promise<ServiceRow | null> {
  return client.service.findUnique({
    where: { id },
    include: { practitioners: { select: { id: true } } },
  });
}
