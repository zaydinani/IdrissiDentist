"use server";

import { z } from "zod";
import { getRepository } from "@/lib/data";
import type { ChangeResult } from "@/lib/data/repository";
import { localeSchema, utcInstantSchema } from "@/lib/data/schemas/common";
import { tokenSchema, toDisplay, type AppointmentDisplay } from "@/lib/booking/view";
import { clientIp } from "@/lib/utils/client-ip";
import { createRateLimiter } from "@/lib/utils/rate-limit";

export type ManageResult =
  | { ok: true; appointment: AppointmentDisplay }
  | {
      ok: false;
      reason: "invalid" | "rateLimited" | Extract<ChangeResult, { ok: false }>["reason"];
    };

const limiter = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 });

async function guard(): Promise<boolean> {
  return limiter.check(`manage:${await clientIp()}`).allowed;
}

const toResult = (r: ChangeResult): ManageResult =>
  r.ok ? { ok: true, appointment: toDisplay(r.appointment) } : r;

/** Cancel from the manage link. The repository enforces the 24-hour cutoff. */
export async function cancelAppointment(
  rawToken: unknown,
  rawReason: unknown,
  rawLocale: unknown,
): Promise<ManageResult> {
  const token = tokenSchema.safeParse(rawToken);
  const reason = z
    .string()
    .trim()
    .max(300)
    .optional()
    .safeParse(rawReason ?? undefined);
  const locale = localeSchema.catch("en").parse(rawLocale);
  if (!token.success || !reason.success) return { ok: false, reason: "invalid" };
  if (!(await guard())) return { ok: false, reason: "rateLimited" };
  return toResult(
    await getRepository().cancelByToken(token.data, reason.data || undefined, locale),
  );
}

/** Move to another free time; availability is checked again when saving. */
export async function rescheduleAppointment(
  rawToken: unknown,
  rawStartsAt: unknown,
  rawLocale: unknown,
): Promise<ManageResult> {
  const token = tokenSchema.safeParse(rawToken);
  const startsAt = utcInstantSchema.safeParse(rawStartsAt);
  const locale = localeSchema.catch("en").parse(rawLocale);
  if (!token.success || !startsAt.success) return { ok: false, reason: "invalid" };
  if (!(await guard())) return { ok: false, reason: "rateLimited" };
  return toResult(await getRepository().rescheduleByToken(token.data, startsAt.data, locale));
}
