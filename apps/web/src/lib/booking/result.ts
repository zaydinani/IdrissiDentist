import type { BookingFailure } from "@/lib/data/repository";
import type { Slot } from "@/lib/data/schemas";

/** What the confirm button gets back when the booking could not be saved. */
export type ConfirmFailure =
  | { ok: false; reason: BookingFailure; alternatives: Slot[] }
  | { ok: false; reason: "invalid" | "tooFast" | "rateLimited" | "failed"; alternatives: [] };
