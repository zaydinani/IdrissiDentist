"use server";

import { redirect } from "next/navigation";
import { getRepository } from "@/lib/data";
import { localeSchema } from "@/lib/data/schemas/common";
import { bookingInputSchema, MIN_FILL_MS } from "@/lib/data/schemas/forms";
import type { ConfirmFailure } from "@/lib/booking/result";
import { clientIp } from "@/lib/utils/client-ip";
import { createRateLimiter } from "@/lib/utils/rate-limit";

/** Ten bookings per connection per ten minutes: a family booking together still fits. */
const limiter = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 });

/**
 * Confirm a booking. The browser already checked the input with the same schema; this
 * checks it again, then the repository checks the slot and saves it in one step.
 */
export async function confirmBooking(raw: unknown, rawLocale: unknown): Promise<ConfirmFailure> {
  const locale = localeSchema.catch("en").parse(rawLocale);
  const input = bookingInputSchema.safeParse(raw);

  // A filled honeypot is a bot: answer like a slot clash and save nothing.
  if (!input.success) {
    const honeypot = input.error.issues.some((i) => i.path[0] === "website");
    return { ok: false, reason: honeypot ? "failed" : "invalid", alternatives: [] };
  }
  if (Date.now() - input.data.startedAt < MIN_FILL_MS) {
    return { ok: false, reason: "tooFast", alternatives: [] };
  }
  if (!limiter.check(`book:${await clientIp()}`).allowed) {
    return { ok: false, reason: "rateLimited", alternatives: [] };
  }

  const result = await getRepository().createBooking(input.data, locale);
  if (!result.ok) return result;
  // The token is the secret part of the link; the short reference is shown on the page.
  redirect(
    `/${locale}/book/confirmed?ref=${encodeURIComponent(result.appointment.appointment.token)}`,
  );
}
