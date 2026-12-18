import { describe, expect, it } from "vitest";
import { createDemoRepo, DEMO_TOKENS } from "@/lib/data/demo/demo-repo";
import type { BookingInput } from "@/lib/data/schemas";
import { zonedToUtc } from "@/lib/utils/dates";

const now = zonedToUtc("2026-12-18", "10:00");
const repo = () => createDemoRepo({ clock: () => now, occupancy: 0 });

const input = (startsAt: string): BookingInput => ({
  serviceId: "check-ups",
  practitionerId: "any",
  startsAt,
  fullName: "Hamza Tazi",
  phone: "0612345678",
  forChild: false,
  consent: true,
  reminderLocale: "fr",
  website: "",
  startedAt: 1,
});

describe("demo repository", () => {
  it("books a free slot once; a second booking gets nearby alternatives", async () => {
    const r = repo();
    const [day] = await r.getNextFreeDays({ count: 1 });
    expect(day).toBeDefined();
    const startsAt = day!.firstSlot.startsAt;
    const first = await r.createBooking(input(startsAt), "en");
    expect(first.ok).toBe(true);
    const second = await r.createBooking(input(startsAt), "en");
    expect(second.ok).toBe(false);
    if (!second.ok) {
      expect(second.reason).toBe("slotTaken");
      expect(second.alternatives.length).toBeGreaterThan(0);
    }
  });

  it("only lets patients change an appointment more than 24 hours ahead", async () => {
    const r = repo();
    expect((await r.cancelByToken(DEMO_TOKENS.locked, undefined, "en")).ok).toBe(false);
    expect((await r.getAppointmentByToken(DEMO_TOKENS.past, "en"))?.state).toBe("past");
    const cancelled = await r.cancelByToken(DEMO_TOKENS.upcoming, "Travel", "en");
    expect(cancelled.ok && cancelled.appointment.state).toBe("cancelled");
  });

  it("is deterministic for the same day", async () => {
    const a = await createDemoRepo({ clock: () => now }).getMonthAvailability({
      serviceId: "check-ups",
      practitionerId: "any",
      month: "2027-01",
    });
    const b = await createDemoRepo({ clock: () => now }).getMonthAvailability({
      serviceId: "check-ups",
      practitionerId: "any",
      month: "2027-01",
    });
    expect(a).toEqual(b);
  });

  it("knows when the clinic is open", async () => {
    const open = await repo().getOpenState();
    expect(open.isOpenNow).toBe(true);
    expect(open.closesAt).toBe("13:00");
    const sunday = await createDemoRepo({
      clock: () => zonedToUtc("2026-12-20", "11:00"),
    }).getOpenState();
    expect(sunday.isOpenNow).toBe(false);
    expect(sunday.opensAt).toEqual({ date: "2026-12-21", time: "09:00" });
  });
});
