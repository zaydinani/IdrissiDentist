import type { Locale } from "@/brand.config";
import { addDays, toClinicDate } from "@/lib/utils/dates";
import type {
  BookingResult,
  ChangeResult,
  OpenState,
  Repository,
  SiteSettings,
  SubmitResult,
} from "../repository";
import type { Closure, Practitioner, Service, WeeklyHours } from "../schemas";
import { openStateAt } from "../opening";
import { pick, pickMedia } from "../demo/localize";
import { seedBeforeAfter, seedPeople, seedServices, seedTestimonials } from "../demo/seed";

/** What GET /public/site returns (apps/api/src/routes/public.ts). */
interface SitePayload {
  settings: SiteSettings;
  hours: WeeklyHours;
  closures: Closure[];
  practitioners: { id: string; name: string; workDays: number[]; bookable: boolean }[];
  services: {
    id: Service["id"];
    names: Record<Locale, string>;
    durationMinutes: number;
    bookableOnline: boolean;
    practitionerIds: string[];
  }[];
  now: string;
}

export interface ApiRepoOptions {
  baseUrl: string;
  secret: string;
  /** Visitor IP for the API's per-IP form limits. Read per call: it comes from request headers. */
  clientIp?: () => Promise<string | undefined>;
}

/** Site data changes when staff save; a short cache keeps pages fast without going stale. */
const SITE_REVALIDATE_SECONDS = 30;

/**
 * The Repository over the clinic API (DATA_SOURCE=api). Staff-editable facts come from the
 * API; copy that belongs to the website (summaries, bios, photos, demo quotes) stays in the
 * web app's content, matched by id, so the site reads the same in both modes.
 */
export function createApiRepo({ baseUrl, secret, clientIp }: ApiRepoOptions): Repository {
  const root = `${baseUrl.replace(/\/$/, "")}/api/v1/public`;

  async function call<T>(
    path: string,
    init: { method?: "GET" | "POST"; body?: unknown; fresh?: boolean } = {},
  ): Promise<T> {
    const ip = clientIp ? await clientIp() : undefined;
    const res = await fetch(`${root}${path}`, {
      method: init.method ?? "GET",
      headers: {
        "x-api-key": secret,
        ...(ip ? { "x-client-ip": ip } : {}),
        ...(init.body ? { "content-type": "application/json" } : {}),
      },
      ...(init.body ? { body: JSON.stringify(init.body) } : {}),
      ...(init.fresh || init.method === "POST"
        ? { cache: "no-store" as const }
        : { next: { revalidate: SITE_REVALIDATE_SECONDS } }),
    });
    if (res.status === 404) throw new NotFound();
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as {
        error?: { code?: string; alternatives?: unknown };
      } | null;
      throw new ApiError(res.status, body?.error?.code ?? "failed", body?.error ?? {});
    }
    return (await res.json()) as T;
  }

  const site = () => call<SitePayload>("/site");

  const toService = (s: SitePayload["services"][number], locale: Locale): Service => {
    const copy = seedServices.find((x) => x.id === s.id);
    return {
      id: s.id,
      name: s.names[locale] || s.names.en,
      summary: copy ? pick(copy.summary, locale) : "",
      typicalVisits: copy ? pick(copy.typicalVisits, locale) : "",
      durationMinutes: s.durationMinutes,
      practitionerIds: s.practitionerIds,
      bookableOnline: s.bookableOnline,
      order: copy?.order ?? 99,
    };
  };

  const toPerson = (
    p: SitePayload["practitioners"][number],
    locale: Locale,
  ): Practitioner | null => {
    const copy = seedPeople.find((x) => x.id === p.id);
    if (!copy) return null;
    return {
      id: p.id,
      name: p.name,
      role: pick(copy.role, locale),
      bio: pick(copy.bio, locale),
      languages: copy.languages,
      workDays: p.workDays as Practitioner["workDays"],
      bookable: p.bookable,
      photo: pickMedia(copy.photo, locale),
      placeholder: copy.placeholder,
    };
  };

  /** Website-only people (the assistant and reception) are not practitioners in the API. */
  const team = async (locale: Locale) => {
    const s = await site();
    return seedPeople.map((copy) => {
      const live = s.practitioners.find((p) => p.id === copy.id);
      return live
        ? toPerson(live, locale)!
        : {
            ...copy,
            role: pick(copy.role, locale),
            bio: pick(copy.bio, locale),
            photo: pickMedia(copy.photo, locale),
          };
    });
  };

  const change = async (path: string, body: unknown, locale: Locale): Promise<ChangeResult> => {
    try {
      return await call<ChangeResult>(path, {
        method: "POST",
        body: { ...(body as object), locale },
      });
    } catch (e) {
      if (e instanceof NotFound) return { ok: false, reason: "notFound" };
      // Business refusals (too late to change online, time taken) come back as 409.
      if (e instanceof ApiError && e.status === 409)
        return { ok: false, reason: e.code } as ChangeResult;
      throw e;
    }
  };

  const submit = async (path: string, body: unknown): Promise<SubmitResult> => {
    try {
      return await call<SubmitResult>(path, { method: "POST", body });
    } catch {
      return { ok: false, reason: "failed" };
    }
  };

  return {
    async getSiteSettings() {
      const { settings } = await site();
      return {
        showBeforeAfter: settings.showBeforeAfter,
        showTestimonials: settings.showTestimonials,
        bookingWindowWeeks: settings.bookingWindowWeeks,
        cutoffHours: settings.cutoffHours,
      };
    },
    async getServices(locale) {
      const s = await site();
      return s.services.map((x) => toService(x, locale)).sort((a, b) => a.order - b.order);
    },
    async getService(locale, id) {
      const s = await site();
      const row = s.services.find((x) => x.id === id);
      return row ? toService(row, locale) : null;
    },
    async getPractitioners(locale) {
      const s = await site();
      return s.practitioners
        .filter((p) => p.bookable)
        .map((p) => toPerson(p, locale))
        .filter((p): p is Practitioner => p !== null);
    },
    getTeam: team,
    async getOpeningHours() {
      return (await site()).hours;
    },
    async getClosures(range) {
      // Only whole-clinic closures matter to visitors; a dentist's day off is not news.
      return (await site()).closures.filter(
        (c) => !c.practitionerId && !c.range && c.date >= range.from && c.date <= range.to,
      );
    },
    async getOpenState(): Promise<OpenState> {
      const s = await site();
      const now = new Date(s.now);
      const today = toClinicDate(now);
      const closedDates = s.closures
        .filter(
          (c) => !c.practitionerId && !c.range && c.date >= today && c.date <= addDays(today, 14),
        )
        .map((c) => c.date);
      return openStateAt({ hours: s.hours, closedDates, now });
    },

    async getMonthAvailability({ serviceId, practitionerId, month }) {
      const q = new URLSearchParams({ serviceId, practitionerId, month });
      return call(`/availability/days?${q}`, { fresh: true });
    },
    async getSlots({ serviceId, practitionerId, date, includeTaken = false }) {
      const q = new URLSearchParams({
        serviceId,
        practitionerId,
        date,
        includeTaken: includeTaken ? "1" : "0",
      });
      return call(`/availability/times?${q}`, { fresh: true });
    },
    async getNextFreeDays({ count, serviceId = "check-ups", practitionerId = "any" }) {
      const q = new URLSearchParams({ count: String(count), serviceId, practitionerId });
      return call(`/availability/next?${q}`);
    },

    async createBooking(input, locale) {
      try {
        return await call<BookingResult>("/bookings", {
          method: "POST",
          body: { ...input, locale },
        });
      } catch (e) {
        if (e instanceof ApiError && e.status === 409)
          return {
            ok: false,
            reason: e.code,
            alternatives: (e.details.alternatives as never) ?? [],
          } as BookingResult;
        throw e;
      }
    },
    async getAppointmentByToken(token, locale) {
      try {
        return await call(`/appointments/${encodeURIComponent(token)}?locale=${locale}`, {
          fresh: true,
        });
      } catch (e) {
        if (e instanceof NotFound) return null;
        throw e;
      }
    },
    async cancelByToken(token, reason, locale) {
      return change(
        `/appointments/${encodeURIComponent(token)}/cancel`,
        reason ? { reason } : {},
        locale,
      );
    },
    async rescheduleByToken(token, startsAt, locale) {
      return change(`/appointments/${encodeURIComponent(token)}/reschedule`, { startsAt }, locale);
    },

    createMessage: (input) => submit("/messages", input),
    createDataRequest: (input) => submit("/data-requests", input),

    // Demo quotes and pictures belong to the website's content; the API only switches them.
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

class NotFound extends Error {}

class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly details: Record<string, unknown>,
  ) {
    super(`Clinic API answered ${status} ${code}`);
  }
}
