import { randomBytes, randomUUID } from "node:crypto";
import { brand, type Locale } from "@/brand.config";
import {
  addDays,
  daysInMonth,
  minutesOf,
  toClinicDate,
  weekdayOf,
  zonedToUtc,
  clockOf,
} from "@/lib/utils/dates";
import {
  assignPractitioner,
  bookingWindow,
  monthAvailability,
  nextFreeDays,
  slotsForDay,
  SLOT_STEP_MINUTES,
  type AvailabilityContext,
  type BusyInterval,
} from "../availability";
import type {
  AppointmentView,
  BookingResult,
  ChangeResult,
  OpenState,
  Repository,
  SubmitResult,
} from "../repository";
import type { Appointment, Closure, Practitioner, Service, ServiceId } from "../schemas";
import { openStateAt } from "../opening";
import { pick, pickMedia } from "./localize";
import {
  seedBeforeAfter,
  seedFixedHolidays,
  seedHours,
  seedPeople,
  seedServices,
  seedTestimonials,
} from "./seed";

/** Small deterministic PRNG so the demo calendar looks the same on every run. */
function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const newToken = () => randomBytes(24).toString("base64url");

/** IDR-<yymm>-<nnnn>, e.g. IDR-2612-0418: short enough to read over the phone. */
export function bookingReference(store: { bookings: number }, now: Date): string {
  store.bookings += 1;
  const yymm = toClinicDate(now).slice(2, 7).replace("-", "");
  return `IDR-${yymm}-${String(store.bookings).padStart(4, "0")}`;
}

interface DemoStore {
  appointments: Map<string, Appointment>;
  /** Counter behind the short booking references. */
  bookings: number;
  messages: number;
  dataRequests: number;
}

export interface DemoRepoOptions {
  clock?: () => Date;
  /** Share of slots pre-booked on a normal day (0–1). */
  occupancy?: number;
  store?: DemoStore;
}

export function createDemoStore(): DemoStore {
  return { appointments: new Map(), bookings: 417, messages: 0, dataRequests: 0 };
}

export function createDemoRepo(options: DemoRepoOptions = {}): Repository {
  const clock = options.clock ?? (() => new Date());
  const occupancy = options.occupancy ?? 0.55;
  const store = options.store ?? createDemoStore();
  seedDemoAppointments(store, clock());

  const toService = (s: (typeof seedServices)[number], locale: Locale): Service => ({
    id: s.id,
    name: pick(s.name, locale),
    summary: pick(s.summary, locale),
    typicalVisits: pick(s.typicalVisits, locale),
    durationMinutes: s.durationMinutes,
    practitionerIds: s.practitionerIds,
    bookableOnline: s.bookableOnline,
    order: s.order,
  });

  const toPerson = (p: (typeof seedPeople)[number], locale: Locale): Practitioner => ({
    id: p.id,
    name: p.name,
    role: pick(p.role, locale),
    bio: pick(p.bio, locale),
    languages: p.languages,
    workDays: p.workDays,
    bookable: p.bookable,
    photo: pickMedia(p.photo, locale),
    placeholder: p.placeholder,
  });

  const closuresBetween = (from: string, to: string, locale: Locale): Closure[] => {
    const out: Closure[] = [];
    for (let year = Number(from.slice(0, 4)); year <= Number(to.slice(0, 4)); year++) {
      for (const h of seedFixedHolidays) {
        const date = `${year}-${h.monthDay}`;
        if (date >= from && date <= to) out.push({ date, reason: pick(h.reason, locale) });
      }
    }
    return out;
  };

  /** Pre-booked time for the given dates: generated, never stored, so it is stable across restarts. */
  const generatedBusy = (dates: string[]): BusyInterval[] => {
    const busy: BusyInterval[] = [];
    for (const date of dates) {
      const weekday = weekdayOf(date);
      const ranges = seedHours[String(weekday) as keyof typeof seedHours] ?? [];
      const dayRandom = rng(hashSeed(date))();
      const fullDay = dayRandom < 0.14;
      for (const person of seedPeople.filter((p) => p.bookable && p.workDays.includes(weekday))) {
        const next = rng(hashSeed(`${date}:${person.id}`));
        for (const r of ranges) {
          for (let m = minutesOf(r.start); m < minutesOf(r.end); m += SLOT_STEP_MINUTES) {
            if (fullDay || next() < occupancy) {
              busy.push({
                practitionerId: person.id,
                startsAt: zonedToUtc(date, clockOf(m)).toISOString(),
                endsAt: zonedToUtc(date, clockOf(m + SLOT_STEP_MINUTES)).toISOString(),
              });
            }
          }
        }
      }
    }
    return busy;
  };

  const storedBusy = (): BusyInterval[] =>
    [...store.appointments.values()]
      .filter((a) => a.status !== "cancelled")
      .map((a) => ({ practitionerId: a.practitionerId, startsAt: a.startsAt, endsAt: a.endsAt }));

  const context = (dates: string[]): AvailabilityContext => {
    const now = clock();
    const sorted = [...dates].sort();
    const from = sorted[0] ?? toClinicDate(now);
    const to = sorted[sorted.length - 1] ?? from;
    return {
      hours: seedHours,
      closures: closuresBetween(from, to, "en"),
      practitioners: seedPeople.map((p) => toPerson(p, "en")),
      busy: [...generatedBusy(dates), ...storedBusy()],
      now,
      windowWeeks: brand.booking.windowWeeks,
    };
  };

  const serviceById = (id: ServiceId) => {
    const s = seedServices.find((x) => x.id === id);
    return s ? toService(s, "en") : null;
  };

  const view = (a: Appointment, locale: Locale): AppointmentView => {
    const now = clock().getTime();
    const start = new Date(a.startsAt).getTime();
    const cutoff = brand.booking.cancelCutoffHours * 3_600_000;
    const service = seedServices.find((s) => s.id === a.serviceId);
    const person = seedPeople.find((p) => p.id === a.practitionerId);
    let state: AppointmentView["state"] = "upcoming";
    if (a.status === "cancelled") state = "cancelled";
    else if (start <= now) state = "past";
    else if (start - now < cutoff) state = "locked";
    return {
      appointment: a,
      serviceName: service ? pick(service.name, locale) : a.serviceId,
      practitionerName: person?.name ?? a.practitionerId,
      state,
    };
  };

  const nearestAlternatives = (
    service: Service,
    practitionerId: string,
    date: string,
    startsAt: string,
  ) => {
    const dates = [date, addDays(date, 1), addDays(date, 2)];
    const ctx = context(dates);
    const target = new Date(startsAt).getTime();
    return dates
      .flatMap((d) => slotsForDay(ctx, { service, practitionerId, date: d }))
      .sort(
        (a, b) =>
          Math.abs(new Date(a.startsAt).getTime() - target) -
          Math.abs(new Date(b.startsAt).getTime() - target),
      )
      .slice(0, 3)
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  };

  return {
    async getSiteSettings() {
      return {
        showBeforeAfter: brand.features.showBeforeAfter,
        showTestimonials: brand.features.showTestimonials,
        bookingWindowWeeks: brand.booking.windowWeeks,
        cutoffHours: brand.booking.cancelCutoffHours,
      };
    },
    async getServices(locale) {
      return seedServices.map((s) => toService(s, locale)).sort((a, b) => a.order - b.order);
    },
    async getService(locale, id) {
      const s = seedServices.find((x) => x.id === id);
      return s ? toService(s, locale) : null;
    },
    async getPractitioners(locale) {
      return seedPeople.filter((p) => p.bookable).map((p) => toPerson(p, locale));
    },
    async getTeam(locale) {
      return seedPeople.map((p) => toPerson(p, locale));
    },
    async getOpeningHours() {
      return seedHours;
    },
    async getClosures(range, locale) {
      return closuresBetween(range.from, range.to, locale);
    },
    async getOpenState(): Promise<OpenState> {
      const now = clock();
      const today = toClinicDate(now);
      const closedDates = closuresBetween(today, addDays(today, 14), "en").map((c) => c.date);
      return openStateAt({ hours: seedHours, closedDates, now });
    },

    async getMonthAvailability({ serviceId, practitionerId, month }) {
      const service = serviceById(serviceId);
      if (!service) return [];
      return monthAvailability(context(daysInMonth(month)), { service, practitionerId, month });
    },
    async getSlots({ serviceId, practitionerId, date, includeTaken = false }) {
      const service = serviceById(serviceId);
      if (!service) return [];
      return slotsForDay(context([date]), { service, practitionerId, date, includeTaken });
    },
    async getNextFreeDays({ count, serviceId = "check-ups", practitionerId = "any" }) {
      const service = serviceById(serviceId);
      if (!service) return [];
      const { first, last } = bookingWindow(clock(), brand.booking.windowWeeks);
      const dates: string[] = [];
      for (let d = first; d <= last; d = addDays(d, 1)) dates.push(d);
      return nextFreeDays(context(dates), { service, practitionerId }, count);
    },

    async createBooking(input, locale): Promise<BookingResult> {
      const service = serviceById(input.serviceId);
      if (!service || !service.bookableOnline)
        return { ok: false, reason: "notBookable", alternatives: [] };
      if (
        input.practitionerId !== "any" &&
        !service.practitionerIds.includes(input.practitionerId)
      ) {
        return { ok: false, reason: "unknownPractitioner", alternatives: [] };
      }
      const date = toClinicDate(new Date(input.startsAt));
      const { first, last } = bookingWindow(clock(), brand.booking.windowWeeks);
      if (date < first || date > last)
        return { ok: false, reason: "outOfWindow", alternatives: [] };

      // Check and insert with no await in between: one synchronous section, so two
      // requests can't both take the slot (apps/api does this in one DB transaction).
      const ctx = context([date]);
      const slot = slotsForDay(ctx, { service, practitionerId: input.practitionerId, date }).find(
        (s) => s.startsAt === input.startsAt,
      );
      const practitionerId = slot ? assignPractitioner(slot, ctx.busy, date) : undefined;
      if (!slot || !practitionerId) {
        return {
          ok: false,
          reason: "slotTaken",
          alternatives: nearestAlternatives(service, input.practitionerId, date, input.startsAt),
        };
      }
      const nowIso = clock().toISOString();
      const appointment: Appointment = {
        id: randomUUID(),
        token: newToken(),
        reference: bookingReference(store, clock()),
        serviceId: service.id,
        practitionerId,
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
        status: "pending",
        patient: {
          fullName: input.fullName,
          phone: input.phone,
          ...(input.email ? { email: input.email } : {}),
          ...(input.forChild && input.childFirstName
            ? { childFirstName: input.childFirstName }
            : {}),
        },
        ...(input.note ? { note: input.note } : {}),
        reminderLocale: input.reminderLocale,
        consentAt: nowIso,
        createdAt: nowIso,
      };
      store.appointments.set(appointment.token, appointment);
      return { ok: true, appointment: view(appointment, locale) };
    },

    async getAppointmentByToken(token, locale) {
      const a = store.appointments.get(token);
      return a ? view(a, locale) : null;
    },

    async cancelByToken(token, _reason, locale): Promise<ChangeResult> {
      const a = store.appointments.get(token);
      if (!a) return { ok: false, reason: "notFound" };
      const current = view(a, locale);
      if (current.state === "cancelled") return { ok: false, reason: "alreadyCancelled" };
      if (current.state === "past") return { ok: false, reason: "past" };
      if (current.state === "locked") return { ok: false, reason: "tooLate" };
      const updated: Appointment = { ...a, status: "cancelled" };
      store.appointments.set(token, updated);
      return { ok: true, appointment: view(updated, locale) };
    },

    async rescheduleByToken(token, startsAt, locale): Promise<ChangeResult> {
      const a = store.appointments.get(token);
      if (!a) return { ok: false, reason: "notFound" };
      const current = view(a, locale);
      if (current.state === "cancelled") return { ok: false, reason: "alreadyCancelled" };
      if (current.state === "past") return { ok: false, reason: "past" };
      if (current.state === "locked") return { ok: false, reason: "tooLate" };
      const service = serviceById(a.serviceId);
      if (!service) return { ok: false, reason: "notFound" };
      const date = toClinicDate(new Date(startsAt));
      // Free the current slot while checking, so moving within the same day works.
      store.appointments.delete(token);
      const ctx = context([date]);
      const slot = slotsForDay(ctx, { service, practitionerId: a.practitionerId, date }).find(
        (s) => s.startsAt === startsAt,
      );
      if (!slot) {
        store.appointments.set(token, a);
        return { ok: false, reason: "slotTaken" };
      }
      const updated: Appointment = {
        ...a,
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
        status: "pending",
      };
      store.appointments.set(token, updated);
      return { ok: true, appointment: view(updated, locale) };
    },

    async createMessage(): Promise<SubmitResult> {
      store.messages += 1;
      return { ok: true, reference: `M-${String(store.messages).padStart(4, "0")}` };
    },
    async createDataRequest(): Promise<SubmitResult> {
      store.dataRequests += 1;
      return { ok: true, reference: `D-${String(store.dataRequests).padStart(4, "0")}` };
    },

    async getTestimonials(locale) {
      return seedTestimonials.map((t) => ({
        id: t.id,
        quote: pick(t.quote, locale),
        author: t.author,
        ...(t.context ? { context: pick(t.context, locale) } : {}),
        placeholder: t.placeholder,
      }));
    },
    async getBeforeAfter(locale) {
      return seedBeforeAfter.map((c) => ({
        id: c.id,
        treatment: pick(c.treatment, locale),
        visits: pick(c.visits, locale),
        before: pickMedia(c.before, locale),
        after: pickMedia(c.after, locale),
        placeholder: c.placeholder,
      }));
    },
  };
}

/**
 * Three fixed appointments so the manage-appointment page can be tried in every state:
 * /appointment/demo-upcoming-0000000000, demo-locked-…, demo-past-….
 */
export const DEMO_TOKENS = {
  upcoming: "demo-upcoming-0000000000",
  locked: "demo-locked-00000000000000",
  past: "demo-past-0000000000000000",
} as const;

function seedDemoAppointments(store: DemoStore, now: Date) {
  if (store.appointments.size > 0) return;
  const today = toClinicDate(now);
  const make = (token: string, startsAt: Date): Appointment => ({
    id: token,
    token,
    reference: bookingReference(store, now),
    serviceId: "check-ups",
    practitionerId: "salma-idrissi",
    startsAt: startsAt.toISOString(),
    endsAt: new Date(startsAt.getTime() + 30 * 60_000).toISOString(),
    status: "confirmed",
    patient: { fullName: "Nadia El Amrani", phone: "+212612345678" },
    reminderLocale: "en",
    consentAt: now.toISOString(),
    createdAt: now.toISOString(),
  });
  store.appointments.set(
    DEMO_TOKENS.upcoming,
    make(DEMO_TOKENS.upcoming, zonedToUtc(addDays(today, 6), "10:00")),
  );
  store.appointments.set(
    DEMO_TOKENS.locked,
    make(DEMO_TOKENS.locked, new Date(now.getTime() + 20 * 3_600_000)),
  );
  store.appointments.set(
    DEMO_TOKENS.past,
    make(DEMO_TOKENS.past, zonedToUtc(addDays(today, -3), "10:00")),
  );
}
