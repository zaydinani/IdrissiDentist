import { z } from "zod";
import { clockTimeSchema, isoDateSchema, serviceIdSchema } from "@/lib/data/schemas/common";
import type { ServiceId } from "@/lib/data/schemas";

/**
 * The booking flow keeps its choices in the URL (?step=&treatment=&dentist=&date=&time=)
 * so back, forward and refresh work. Personal details never go in the URL.
 */
export const BOOK_STEPS = 6;
export type BookStep = 1 | 2 | 3 | 4 | 5 | 6;

/** Anything malformed is dropped, never an error: people edit URLs and follow old links. */
export const bookSearchSchema = z.object({
  step: z.coerce.number().int().min(1).max(BOOK_STEPS).catch(1),
  treatment: serviceIdSchema.optional().catch(undefined),
  dentist: z
    .string()
    .regex(/^[a-z-]{1,40}$/)
    .optional()
    .catch(undefined),
  date: isoDateSchema.optional().catch(undefined),
  time: clockTimeSchema.optional().catch(undefined),
});
export type BookSearch = z.infer<typeof bookSearchSchema>;

export interface BookServiceInfo {
  id: ServiceId;
  /** Who can do it. */
  practitionerIds: string[];
  /** Set when the treatment always goes to one specialist (orthodontics): chosen for you. */
  autoDentist?: string;
  durationMinutes: number;
  bookableOnline: boolean;
}

/** Read raw search params (server: an object; client: URLSearchParams). */
export function parseBookSearch(
  raw: Record<string, string | string[] | undefined> | URLSearchParams,
): BookSearch {
  const get = (k: string) => {
    if (raw instanceof URLSearchParams) return raw.get(k) ?? undefined;
    const v = raw[k];
    return Array.isArray(v) ? v[0] : v;
  };
  return bookSearchSchema.parse({
    step: get("step"),
    treatment: get("treatment"),
    dentist: get("dentist"),
    date: get("date"),
    time: get("time"),
  });
}

/**
 * Make the state consistent: the only dentist for a one-dentist treatment is chosen
 * for you, a dentist who doesn't do the treatment is dropped, and the step never runs
 * ahead of the first missing choice. Step 6 also needs the details, which only the
 * browser holds: `hasDetails` says whether they are filled in.
 */
export function resolveBookState(
  search: BookSearch,
  services: readonly BookServiceInfo[],
  window: { first: string; last: string },
  hasDetails = false,
): BookSearch & { step: BookStep } {
  const service = services.find((s) => s.id === search.treatment && s.bookableOnline);
  const isEmergency = search.treatment === "emergencies";
  let dentist = search.dentist;
  if (service) {
    if (service.autoDentist) dentist = service.autoDentist;
    else if (dentist && dentist !== "any" && !service.practitionerIds.includes(dentist))
      dentist = undefined;
  } else dentist = search.dentist;

  const date =
    search.date && search.date >= window.first && search.date <= window.last
      ? search.date
      : undefined;
  const time = date ? search.time : undefined;

  let max: BookStep = 6;
  if (!service) max = 1;
  else if (!dentist) max = 2;
  else if (!date) max = 3;
  else if (!time) max = 4;
  else if (!hasDetails) max = 5;

  const step = Math.min(search.step, max) as BookStep;
  return {
    step: isEmergency ? 1 : step,
    ...(search.treatment ? { treatment: search.treatment } : {}),
    ...(dentist ? { dentist } : {}),
    ...(date ? { date } : {}),
    ...(time ? { time } : {}),
  };
}

/** Build the query string for a state; unset keys are left out. */
export function bookQuery(state: Partial<BookSearch>): string {
  const params = new URLSearchParams();
  if (state.step) params.set("step", String(state.step));
  if (state.treatment) params.set("treatment", state.treatment);
  if (state.dentist) params.set("dentist", state.dentist);
  if (state.date) params.set("date", state.date);
  if (state.time) params.set("time", state.time);
  return params.toString();
}
