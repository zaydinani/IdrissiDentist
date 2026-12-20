import type { AppointmentStatus } from "./schemas/common";

/**
 * Allowed appointment status changes. The API refuses anything else; the dashboard only
 * offers these buttons. Cancelling is possible from every open status.
 */
const NEXT: Record<AppointmentStatus, readonly AppointmentStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["active", "no_show", "cancelled"],
  active: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
  no_show: [],
};

export const OPEN_STATUSES: readonly AppointmentStatus[] = ["pending", "confirmed", "active"];

export function allowedNext(from: AppointmentStatus): readonly AppointmentStatus[] {
  return NEXT[from];
}

export function canTransition(from: AppointmentStatus, to: AppointmentStatus): boolean {
  return NEXT[from].includes(to);
}

/** The one forward step the desk takes next (Confirm → Arrived → Done). */
export function nextForwardStep(from: AppointmentStatus): AppointmentStatus | null {
  if (from === "pending") return "confirmed";
  if (from === "confirmed") return "active";
  if (from === "active") return "completed";
  return null;
}

/** Statuses that hold a time in the calendar (a cancelled or missed visit frees it). */
export function blocksTime(status: AppointmentStatus): boolean {
  return status !== "cancelled" && status !== "no_show";
}
