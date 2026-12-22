import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../src/lib/core";
import { TODAY, addDays, bookingBody, instant, publicApi, resetDb, setNow } from "./helpers";

const TOMORROW = addDays(TODAY, 1);
beforeEach(resetDb);

describe("public read endpoints", () => {
  it("lists services and practitioners", async () => {
    const services = await publicApi.get("/api/v1/public/services");
    expect(services.status).toBe(200);
    expect(services.body.items).toHaveLength(7);
    const emergency = services.body.items.find((s: { id: string }) => s.id === "emergencies");
    expect(emergency).toMatchObject({ bookableOnline: false, emergency: true });
    const people = await publicApi.get("/api/v1/public/practitioners");
    expect(people.body.items.map((p: { id: string }) => p.id)).toEqual(
      expect.arrayContaining(["salma-idrissi", "youssef-bennani"]),
    );
  });

  it("gives the public settings without anything internal", async () => {
    const res = await publicApi.get("/api/v1/public/settings");
    expect(res.body).toMatchObject({ bookingWindowWeeks: 8, cutoffHours: 24 });
    expect(JSON.stringify(res.body)).not.toMatch(/retention|reminderTiming|secret/i);
  });

  it("says whether the clinic is open, from the real hours in clinic time", async () => {
    setNow(TODAY, "18:40"); // Tuesday, closes at 19:00
    const soon = await publicApi.get("/api/v1/public/status?locale=fr");
    expect(soon.body).toMatchObject({ tone: "soon", minutesLeft: 20, time: "19:00" });
    setNow(TODAY, "13:30");
    expect((await publicApi.get("/api/v1/public/status")).body).toMatchObject({
      tone: "closed",
      time: "15:00",
    });
  });

  it("shows a holiday as closed with its name", async () => {
    await db().closure.create({
      data: { startDate: TOMORROW, endDate: TOMORROW, kind: "holiday", reason: "Holiday" },
    });
    setNow(TOMORROW, "10:00");
    const res = await publicApi.get("/api/v1/public/status");
    expect(res.body).toMatchObject({ tone: "closed", reason: "Holiday" });
  });

  it("lists free days for a month and free times for a day, never today", async () => {
    const days = await publicApi.get(
      `/api/v1/public/availability/days?serviceId=check-ups&practitionerId=any&month=${TODAY.slice(0, 7)}`,
    );
    expect(days.status).toBe(200);
    const times = await publicApi.get(
      `/api/v1/public/availability/times?serviceId=check-ups&practitionerId=salma-idrissi&date=${TOMORROW}`,
    );
    expect(times.status).toBe(200);
    expect(JSON.stringify(times.body)).toContain(instant(TOMORROW, "09:00"));
    const today = await publicApi.get(
      `/api/v1/public/availability/times?serviceId=check-ups&practitionerId=salma-idrissi&date=${TODAY}`,
    );
    expect(JSON.stringify(today.body)).not.toContain(instant(TODAY, "15:00"));
  });
});

describe("calendar file", () => {
  it("downloads the visit as an .ics file by its manage token", async () => {
    const booked = await publicApi.post("/api/v1/public/bookings", bookingBody());
    const token = booked.body.appointment.appointment.token as string;
    const res = await publicApi.get(`/api/v1/public/appointments/${token}/ics`);
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toMatch(/text\/calendar/);
    expect(res.headers["content-disposition"]).toMatch(/attachment/);
    expect(res.text).toContain("BEGIN:VEVENT");
    expect(res.text).not.toContain("Test Patient"); // no patient name in a file that gets shared
    expect(
      (await publicApi.get("/api/v1/public/appointments/not-a-real-token-xx/ics")).status,
    ).toBe(404);
  });
});
