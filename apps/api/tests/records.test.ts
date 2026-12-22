import { beforeEach, describe, expect, it } from "vitest";
import { runJobs } from "../src/jobs";
import { db } from "../src/lib/core";
import { TODAY, addDays, instant, publicApi, resetDb, setNow, signIn } from "./helpers";

async function phoneBooking(time = "10:00", date = TODAY) {
  const desk = await signIn("reception");
  const res = await desk.post("/api/v1/admin/appointments", {
    serviceId: "check-ups",
    practitionerId: "salma-idrissi",
    startsAt: instant(date, time),
    fullName: "Status Patient",
    phone: "0661000009",
    reminderLocale: "ar",
    consent: true,
  });
  return { desk, id: res.body.visit.id as string };
}

describe("status changes", () => {
  beforeEach(resetDb);

  it("follows confirmed → active → completed and writes history and Activity each time", async () => {
    const { desk, id } = await phoneBooking();
    expect(
      (await desk.post(`/api/v1/admin/appointments/${id}/status`, { status: "completed" })).status,
    ).toBe(409);
    expect(
      (await desk.post(`/api/v1/admin/appointments/${id}/status`, { status: "active" })).body.visit
        .status,
    ).toBe("active");
    expect(
      (await desk.post(`/api/v1/admin/appointments/${id}/status`, { status: "no_show" })).status,
    ).toBe(409);
    expect(
      (await desk.post(`/api/v1/admin/appointments/${id}/status`, { status: "completed" })).body
        .visit.status,
    ).toBe("completed");
    expect(
      (await desk.post(`/api/v1/admin/appointments/${id}/status`, { status: "confirmed" })).status,
    ).toBe(409);
    const kinds = (
      await db().appointmentEvent.findMany({ where: { appointmentId: id }, orderBy: { at: "asc" } })
    ).map((e) => e.kind);
    expect(kinds).toEqual(["booked", "arrived", "done"]);
    const actions = (await db().auditLog.findMany({ where: { category: "visits" } })).map(
      (a) => a.action,
    );
    expect(actions).toEqual(
      expect.arrayContaining(["booking.phone", "visit.arrived", "visit.done"]),
    );
  });

  it("pending → confirmed, confirmed → no-show, and cancel needs a reason", async () => {
    await resetDb();
    const res = await publicApi.post("/api/v1/public/bookings", {
      serviceId: "check-ups",
      practitionerId: "salma-idrissi",
      startsAt: instant(addDays(TODAY, 1), "09:00"),
      fullName: "Online Patient",
      phone: "+212612000333",
      consent: true,
      reminderLocale: "fr",
      website: "",
      startedAt: Date.now() - 9000,
    });
    const id = res.body.appointment.appointment.id;
    const desk = await signIn("reception");
    expect(
      (await desk.post(`/api/v1/admin/appointments/${id}/status`, { status: "confirmed" })).body
        .visit.status,
    ).toBe("confirmed");
    expect(
      (await desk.post(`/api/v1/admin/appointments/${id}/cancel`, { reason: "" })).status,
    ).toBe(400);
    expect(
      (await desk.post(`/api/v1/admin/appointments/${id}/status`, { status: "no_show" })).body.visit
        .status,
    ).toBe("no_show");
    expect(
      (await desk.post(`/api/v1/admin/appointments/${id}/cancel`, { reason: "Too late" })).status,
    ).toBe(409);
  });

  it("cancelling frees the time for someone else", async () => {
    const { desk, id } = await phoneBooking("11:00");
    await desk.post(`/api/v1/admin/appointments/${id}/cancel`, {
      reason: "Patient asked by phone",
    });
    const again = await desk.post("/api/v1/admin/appointments", {
      serviceId: "check-ups",
      practitionerId: "salma-idrissi",
      startsAt: instant(TODAY, "11:00"),
      fullName: "Next Patient",
      phone: "0661000010",
      reminderLocale: "fr",
      consent: true,
    });
    expect(again.status).toBe(201);
    const cancelled = await db().appointment.findUniqueOrThrow({ where: { id } });
    expect(cancelled.cancelReason).toBe("Patient asked by phone");
  });
});

describe("activity log", () => {
  beforeEach(resetDb);

  it("has no route to change or delete a line, even for the owner", async () => {
    const owner = await signIn("owner");
    const list = await owner.get("/api/v1/admin/activity");
    const id = list.body.items[0].id;
    expect((await owner.put(`/api/v1/admin/activity/${id}`, { action: "x" })).status).toBe(404);
    expect((await owner.patch(`/api/v1/admin/activity/${id}`, { action: "x" })).status).toBe(404);
    expect((await owner.del(`/api/v1/admin/activity/${id}`)).status).toBe(404);
  });

  it("the database refuses UPDATE and DELETE", async () => {
    await signIn("owner");
    await expect(db().auditLog.updateMany({ data: { action: "tampered" } })).rejects.toThrow();
    await expect(db().auditLog.deleteMany({})).rejects.toThrow();
    expect(await db().auditLog.count()).toBeGreaterThan(0);
  });

  it("records who, what, when, device and a truncated IP", async () => {
    const owner = await signIn("owner");
    const line = (await owner.get("/api/v1/admin/activity")).body.items.find(
      (i: { action: string }) => i.action === "signin.ok",
    );
    expect(line.actor).toBe("Dr. Salma Idrissi");
    expect(line.ip === null || /x\.x$|:x$/.test(line.ip)).toBe(true);
  });
});

describe("data requests", () => {
  beforeEach(resetDb);

  const send = (kind: string) =>
    publicApi.post("/api/v1/public/data-requests", {
      kind,
      fullName: "Houda Rami",
      phone: "0681642309",
      consent: true,
      website: "",
      startedAt: Date.now() - 9000,
    });

  it("is due 30 days after it arrives, and the checklist sets the status", async () => {
    const res = await send("deletion");
    expect(res.body.reference).toBe("DR-0001");
    const stored = await db().dataRequest.findFirstOrThrow();
    expect(stored.dueAt.getTime() - stored.receivedAt.getTime()).toBe(30 * 86_400_000);
    const owner = await signIn("owner");
    expect(
      (
        await owner.post(`/api/v1/admin/data-requests/${stored.id}/step`, {
          step: "identity",
          done: true,
        })
      ).body.status,
    ).toBe("in_progress");
    for (const step of ["find", "act", "reply"])
      await owner.post(`/api/v1/admin/data-requests/${stored.id}/step`, { step, done: true });
    const done = await db().dataRequest.findFirstOrThrow();
    expect(done.status).toBe("done");
    expect(done.closedAt).not.toBeNull();
  });

  it("exports JSON and a readable page, and deletes booking data only after the typed confirmation", async () => {
    const desk = await signIn("reception");
    await desk.post("/api/v1/admin/appointments", {
      serviceId: "check-ups",
      practitionerId: "salma-idrissi",
      startsAt: instant(TODAY, "15:00"),
      fullName: "Houda Rami",
      phone: "0681642309",
      reminderLocale: "fr",
      consent: true,
      patientNote: "Mornings please",
    });
    await send("deletion");
    const owner = await signIn("owner");
    const req = await db().dataRequest.findFirstOrThrow();
    const json = await owner.get(`/api/v1/admin/data-requests/${req.id}/export.json`);
    expect(json.body.patients[0].visits).toHaveLength(1);
    const html = await owner.get(`/api/v1/admin/data-requests/${req.id}/export.html`);
    expect(html.text).toContain("Houda Rami");
    expect(
      (await owner.post(`/api/v1/admin/data-requests/${req.id}/delete-data`, { confirm: "yes" }))
        .status,
    ).toBe(400);
    const del = await owner.post(`/api/v1/admin/data-requests/${req.id}/delete-data`, {
      confirm: req.reference,
    });
    expect(del.body.patients).toBe(1);
    const patient = await db().patient.findFirstOrThrow();
    expect(patient.fullName).toBe("Removed on request");
    expect((await db().appointment.findFirstOrThrow()).patientNote).toBeNull();
  });
});

describe("jobs", () => {
  beforeEach(resetDb);

  it("deletes messages 6 months after done, keeps the rest, logs the count", async () => {
    const old = new Date(Date.UTC(2026, 4, 1));
    await db().message.createMany({
      data: [
        {
          fullName: "Old",
          phone: "0600000001",
          topic: "other",
          body: "Old question",
          locale: "en",
          status: "done",
          doneAt: old,
        },
        {
          fullName: "Recent",
          phone: "0600000002",
          topic: "other",
          body: "Recent question",
          locale: "en",
          status: "done",
          doneAt: new Date(Date.UTC(2026, 10, 1)),
        },
        {
          fullName: "Open",
          phone: "0600000003",
          topic: "other",
          body: "Open question",
          locale: "en",
        },
      ],
    });
    const report = await runJobs();
    expect(report.messagesRemoved).toBe(1);
    expect((await db().message.findMany()).map((m) => m.fullName).sort()).toEqual([
      "Open",
      "Recent",
    ]);
    expect(await db().auditLog.count({ where: { action: "jobs.messagesRemoved" } })).toBe(1);
  });

  it("anonymises booking data past the retention period", async () => {
    const long = new Date(Date.UTC(2024, 0, 10));
    const p = await db().patient.create({
      data: {
        fullName: "Long Ago",
        phone: "0600000004",
        reminderLocale: "fr",
        consentAt: long,
        createdAt: long,
      },
    });
    await db().appointment.create({
      data: {
        tokenHash: "x1",
        reference: "IDR-2401-0001",
        serviceId: "check-ups",
        practitionerId: "salma-idrissi",
        patientId: p.id,
        startsAt: long,
        endsAt: new Date(long.getTime() + 1800_000),
        status: "completed",
        source: "online",
        reminderLocale: "fr",
        patientNote: "note",
      },
    });
    expect((await runJobs()).patientsAnonymised).toBe(1);
    expect((await db().patient.findUniqueOrThrow({ where: { id: p.id } })).fullName).toBe(
      "Removed (retention)",
    );
  });

  it("builds the reminder queue and sends what is due", async () => {
    const desk = await signIn("reception");
    await desk.post("/api/v1/admin/appointments", {
      serviceId: "check-ups",
      practitionerId: "salma-idrissi",
      startsAt: instant(addDays(TODAY, 1), "10:00"),
      fullName: "Reminded",
      phone: "0661000011",
      reminderLocale: "fr",
      consent: true,
    });
    setNow(TODAY, "10:05");
    const report = await runJobs();
    expect(report.remindersQueued).toBe(1);
    expect(report.remindersSent).toBe(1);
    expect((await runJobs()).remindersSent).toBe(0);
  });
});
