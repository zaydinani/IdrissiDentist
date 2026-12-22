import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../src/lib/core";
import {
  TODAY,
  addDays,
  bookingBody,
  instant,
  publicApi,
  resetDb,
  setNow,
  signIn,
} from "./helpers";

const TOMORROW = addDays(TODAY, 1); // Wednesday: Dr. Idrissi only

describe("online booking rules", () => {
  beforeEach(resetDb);

  it("books a free slot as pending and returns the manage token once", async () => {
    const res = await publicApi.post("/api/v1/public/bookings", bookingBody());
    expect(res.body.ok).toBe(true);
    expect(res.body.appointment.appointment.status).toBe("pending");
    expect(res.body.appointment.appointment.reference).toMatch(/^IDR-\d{4}-\d{4}$/);
    const token = res.body.appointment.appointment.token;
    expect((await publicApi.get(`/api/v1/public/appointments/${token}`)).body.state).toBe(
      "upcoming",
    );
    const stored = await db().appointment.findFirstOrThrow();
    expect(stored.tokenHash).not.toBe(token);
  });

  it("never double-books: 10 parallel requests for one slot give exactly one booking", async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        publicApi.post(
          "/api/v1/public/bookings",
          bookingBody({ fullName: `Racer ${i}`, phone: `+21261200011${i}` }),
        ),
      ),
    );
    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    const losers = results.filter((r) => r.status !== 200);
    expect(losers.every((r) => r.status === 409 && r.body.error.code === "slotTaken")).toBe(true);
    // The loser is told the closest free times.
    expect(Array.isArray(losers[0]?.body.error.alternatives)).toBe(true);
    expect(await db().appointment.count()).toBe(1);
  });

  it("first available assigns a dentist who works that day", async () => {
    const res = await publicApi.post(
      "/api/v1/public/bookings",
      bookingBody({ practitionerId: "any" }),
    );
    expect(res.body.appointment.appointment.practitionerId).toBe("salma-idrissi");
  });

  it("refuses the lunch break, closures, days off, the same day and beyond the window", async () => {
    const refused = async (body: object) => {
      const res = await publicApi.post("/api/v1/public/bookings", bookingBody(body));
      return { ok: res.status === 200, reason: res.body.error?.code as string | undefined };
    };
    expect((await refused({ startsAt: instant(TOMORROW, "13:30") })).ok).toBe(false); // lunch
    expect((await refused({ startsAt: instant(TOMORROW, "19:00") })).ok).toBe(false); // after hours
    expect(
      (
        await refused({
          serviceId: "orthodontics",
          practitionerId: "youssef-bennani",
          startsAt: instant(TOMORROW, "10:00"),
        })
      ).ok,
    ).toBe(false); // Wednesday
    setNow(TODAY, "07:00");
    expect((await refused({ startsAt: instant(TODAY, "15:00") })).reason).toBe("outOfWindow"); // same day
    expect((await refused({ startsAt: instant(addDays(TODAY, 8 * 7 + 1), "09:00") })).reason).toBe(
      "outOfWindow",
    );
    await db().closure.create({
      data: { startDate: TOMORROW, endDate: TOMORROW, kind: "holiday", reason: "Holiday" },
    });
    expect((await refused({})).ok).toBe(false);
    await db().closure.deleteMany();
    await db().closure.create({
      data: {
        startDate: TOMORROW,
        endDate: TOMORROW,
        startTime: "09:00",
        endTime: "11:00",
        kind: "blocked",
        reason: "Training",
      },
    });
    expect((await refused({ startsAt: instant(TOMORROW, "10:00") })).ok).toBe(false);
    expect((await refused({ startsAt: instant(TOMORROW, "11:00") })).ok).toBe(true);
  });

  it("never books emergencies online", async () => {
    const res = await publicApi.post(
      "/api/v1/public/bookings",
      bookingBody({ serviceId: "emergencies" }),
    );
    expect(res.status).toBe(400);
  });

  it("drops honeypot bookings and refuses forms sent too fast", async () => {
    const spam = await publicApi.post(
      "/api/v1/public/bookings",
      bookingBody({ website: "http://spam" }),
    );
    expect(spam.status === 400 || spam.status === 409).toBe(true);
    expect(
      (await publicApi.post("/api/v1/public/bookings", bookingBody({ startedAt: Date.now() })))
        .status,
    ).toBe(400);
    expect(await db().appointment.count()).toBe(0);
  });

  it("refuses public calls without the shared key", async () => {
    const { default: request } = await import("supertest");
    const { app } = await import("./helpers");
    expect((await request(app).get("/api/v1/public/site")).status).toBe(401);
    expect((await request(app).get("/api/v1/public/site").set("x-api-key", "wrong")).status).toBe(
      401,
    );
  });

  it("shows the website holiday names but never the staff's own closure reasons", async () => {
    const owner = await signIn("owner");
    const day = addDays(TODAY, 3);
    for (const body of [
      { date: day, period: "allDay", kind: "holiday", reason: "Independence Day" },
      { date: addDays(day, 1), period: "morning", reason: "Dr. Idrissi at the bank" },
    ]) {
      expect((await owner.post("/api/v1/admin/closures", body)).status).toBe(201);
    }
    const site = (await publicApi.get("/api/v1/public/site")).body as {
      closures: { date: string; reason: string }[];
    };
    expect(site.closures.find((c) => c.date === day)?.reason).toBe("Independence Day");
    expect(site.closures.find((c) => c.date === addDays(day, 1))?.reason).toBe("");
    expect(JSON.stringify(site)).not.toContain("bank");
  });
});

describe("phone bookings by the desk", () => {
  beforeEach(resetDb);

  it("may be same-day and at any 5-minute start, but never overlapping", async () => {
    const desk = await signIn("reception");
    const body = {
      serviceId: "fillings",
      practitionerId: "salma-idrissi",
      startsAt: instant(TODAY, "10:15"),
      fullName: "Omar Benjelloun",
      phone: "0661204518",
      reminderLocale: "fr",
      consent: true,
    };
    const ok = await desk.post("/api/v1/admin/appointments", body);
    expect(ok.status).toBe(201);
    expect(ok.body.visit.status).toBe("confirmed");
    expect(ok.body.visit.source).toBe("phone");
    const clash = await desk.post("/api/v1/admin/appointments", {
      ...body,
      startsAt: instant(TODAY, "10:45"),
      fullName: "Other",
    });
    expect(clash.status).toBe(409);
    const lunch = await desk.post("/api/v1/admin/appointments", {
      ...body,
      startsAt: instant(TODAY, "12:30"),
      fullName: "Lunch",
    });
    expect(lunch.status).toBe(409);
    expect(lunch.body.error.code).toBe("outsideHours");
  });

  it("checks a move on the server", async () => {
    const desk = await signIn("reception");
    const a = await desk.post("/api/v1/admin/appointments", {
      serviceId: "check-ups",
      practitionerId: "salma-idrissi",
      startsAt: instant(TOMORROW, "09:00"),
      fullName: "Amal A",
      phone: "0661000001",
      reminderLocale: "fr",
      consent: true,
    });
    expect(a.status, JSON.stringify(a.body)).toBe(201);
    await desk.post("/api/v1/admin/appointments", {
      serviceId: "check-ups",
      practitionerId: "salma-idrissi",
      startsAt: instant(TOMORROW, "10:00"),
      fullName: "Badr B",
      phone: "0661000002",
      reminderLocale: "fr",
      consent: true,
    });
    expect(
      (
        await desk.post(`/api/v1/admin/appointments/${a.body.visit.id}/move`, {
          startsAt: instant(TOMORROW, "10:15"),
        })
      ).status,
    ).toBe(409);
    const moved = await desk.post(`/api/v1/admin/appointments/${a.body.visit.id}/move`, {
      startsAt: instant(TOMORROW, "11:00"),
    });
    expect(moved.status).toBe(200);
    const events = await db().appointmentEvent.findMany({
      where: { appointmentId: a.body.visit.id, kind: "moved" },
    });
    expect(events).toHaveLength(1);
  });
});

describe("patient changes through the manage link", () => {
  beforeEach(resetDb);

  it("cancels and moves more than 24 hours ahead, and refuses inside 24 hours", async () => {
    const far = await publicApi.post(
      "/api/v1/public/bookings",
      bookingBody({ startsAt: instant(addDays(TODAY, 3), "09:00") }),
    );
    const token = far.body.appointment.appointment.token;
    const moved = await publicApi.post(`/api/v1/public/appointments/${token}/reschedule`, {
      startsAt: instant(addDays(TODAY, 3), "11:00"),
    });
    expect(moved.status).toBe(200);
    const near = await publicApi.post(
      "/api/v1/public/bookings",
      bookingBody({
        startsAt: instant(TOMORROW, "09:00"),
        fullName: "Near",
        phone: "+212612000222",
      }),
    );
    const nearToken = near.body.appointment.appointment.token;
    setNow(TODAY, "10:00"); // now 23 hours before
    expect((await publicApi.get(`/api/v1/public/appointments/${nearToken}`)).body.state).toBe(
      "locked",
    );
    expect(
      (await publicApi.post(`/api/v1/public/appointments/${nearToken}/cancel`, {})).body.error.code,
    ).toBe("tooLate");
    expect(
      (
        await publicApi.post(`/api/v1/public/appointments/${nearToken}/reschedule`, {
          startsAt: instant(addDays(TODAY, 3), "15:00"),
        })
      ).body.error.code,
    ).toBe("tooLate");
    const cancelled = await publicApi.post(`/api/v1/public/appointments/${token}/cancel`, {
      reason: "Travelling",
    });
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.appointment.state).toBe("cancelled");
    expect(
      (await publicApi.post(`/api/v1/public/appointments/${token}/cancel`, {})).body.error.code,
    ).toBe("alreadyCancelled");
  });

  it("returns not found for an unknown token", async () => {
    expect(
      (await publicApi.get("/api/v1/public/appointments/not-a-real-token-at-all")).status,
    ).toBe(404);
  });

  it("the online booking appears in the desk's Today when it is for today", async () => {
    // A desk booking for today shows; online is never same-day, so the desk view shows tomorrow's in the agenda.
    const res = await publicApi.post("/api/v1/public/bookings", bookingBody());
    const desk = await signIn("reception");
    const agenda = await desk.get(`/api/v1/admin/agenda?from=${TOMORROW}&to=${TOMORROW}`);
    expect(agenda.body.appointments.map((a: { id: string }) => a.id)).toContain(
      res.body.appointment.appointment.id,
    );
  });
});
