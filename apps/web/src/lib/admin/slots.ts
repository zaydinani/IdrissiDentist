import { clockOf, minutesOf } from "@/lib/utils/dates";
import { clinicTime } from "./format";

export interface Gap {
  startsAt: string;
  endsAt: string;
  minutes: number;
  practitionerId: string;
}

export const SLOT_STEP = 15;

/** Start times every 15 minutes inside free gaps where a visit of `duration` fits. */
export function startTimes(gaps: Gap[], duration: number): string[] {
  const out = new Set<string>();
  for (const g of gaps) {
    const from = minutesOf(clinicTime(g.startsAt));
    const to = minutesOf(clinicTime(g.endsAt));
    for (let m = Math.ceil(from / 5) * 5; m + duration <= to; m += SLOT_STEP) out.add(clockOf(m));
  }
  return [...out].sort();
}
