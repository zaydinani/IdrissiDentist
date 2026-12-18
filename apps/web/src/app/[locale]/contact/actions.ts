"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getRepository } from "@/lib/data";
import { localeSchema } from "@/lib/data/schemas/common";
import { MIN_FILL_MS } from "@/lib/data/schemas/forms";
import { contactErrors, validateContact, type ContactState } from "@/lib/forms/contact";
import { createRateLimiter } from "@/lib/utils/rate-limit";

/** Five messages per connection per ten minutes is plenty for a person, too few for a bot. */
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export async function sendContactMessage(_prev: ContactState, fd: FormData): Promise<ContactState> {
  const locale = localeSchema.catch("en").parse(fd.get("locale"));
  const thankYou = `/${locale}/thank-you`;

  // A filled honeypot is a bot: answer as if it worked, store nothing.
  const website = fd.get("website");
  if (typeof website === "string" && website.length > 0) redirect(thankYou);

  const startedAt = Number(fd.get("startedAt"));
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return { status: "error", errors: {}, formError: "tooFast" };
  }

  if (!limiter.check(`contact:${await clientIp()}`).allowed) {
    return { status: "error", errors: {}, formError: "rateLimited" };
  }

  const parsed = validateContact(fd);
  if (!parsed.success) return { status: "error", errors: contactErrors(parsed.error) };

  const result = await getRepository().createMessage(parsed.data);
  if (!result.ok) return { status: "error", errors: {}, formError: "failed" };
  redirect(thankYou);
}
