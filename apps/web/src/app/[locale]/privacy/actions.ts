"use server";

import { randomInt } from "node:crypto";
import { getRepository } from "@/lib/data";
import { MIN_FILL_MS } from "@/lib/data/schemas/forms";
import {
  dataRequestErrors,
  validateDataRequest,
  type DataRequestState,
} from "@/lib/forms/data-request";
import { clientIp } from "@/lib/utils/client-ip";
import { createRateLimiter } from "@/lib/utils/rate-limit";

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

/** A data request (see, correct, delete, object). Stored for the team; nothing is sent. */
export async function sendDataRequest(
  _prev: DataRequestState,
  fd: FormData,
): Promise<DataRequestState> {
  // A filled honeypot is a bot: look like a success, store nothing.
  const website = fd.get("website");
  if (typeof website === "string" && website.length > 0) {
    return { status: "success", reference: `D-${String(randomInt(1000, 9999))}` };
  }

  const startedAt = Number(fd.get("startedAt"));
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < MIN_FILL_MS) {
    return { status: "error", errors: {}, formError: "tooFast" };
  }
  if (!limiter.check(`data-request:${await clientIp()}`).allowed) {
    return { status: "error", errors: {}, formError: "rateLimited" };
  }

  const parsed = validateDataRequest(fd);
  if (!parsed.success) return { status: "error", errors: dataRequestErrors(parsed.error) };

  const result = await getRepository().createDataRequest(parsed.data);
  if (!result.ok) return { status: "error", errors: {}, formError: "failed" };
  return { status: "success", reference: result.reference };
}
