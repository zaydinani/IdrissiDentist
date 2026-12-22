import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { db } from "../src/lib/core";
import { setEmailNotifier, type Notifier } from "../src/lib/notify";
import { sendDueOutbox } from "../src/lib/outbox";
import { renderTemplate, whatsappLink } from "../src/lib/templates";
import { runJobs } from "../src/jobs";
import {
  TODAY,
  addDays,
  advance,
  bookingBody,
  instant,
  publicApi,
  resetDb,
  setNow,
  signIn,
} from "./helpers";

const TOMORROW = addDays(TODAY, 1);
let sent: { to: string; subject?: string | undefined; text: string }[] = [];
const capture: Notifier = {
  channel: "email",
  async send(m) {
    sent.push(m);
  },
};

beforeEach(async () => {
  await resetDb();
  sent = [];
  setEmailNotifier(capture);
});
afterEach(() => setEmailNotifier(undefined));

describe("outbox", () => {
  it("queues the booking email in the patient's language with the manage link, sent by the job", async () => {
    const res = await publicApi.post(
      "/api/v1/public/bookings",
      bookingBody({ email: "amal@exemple.ma", reminderLocale: "fr" }),
    );
    expect(res.status).toBe(200);
    const queued = await db().outbox.findMany();
    expect(queued).toHaveLength(1);
    expect(queued[0]).toMatchObject({
      channel: "email",
      to: "amal@exemple.ma",
      template: "booking_received",
      locale: "fr",
      sentAt: null,
    });
    expect(sent).toHaveLength(0); // nothing leaves inside the request
    expect(await sendDueOutbox()).toEqual({ sent: 1, failed: 0 });
    expect(sent[0]?.subject).toMatch(/^Rendez-vous reçu/);
    expect(sent[0]?.text).toContain(`/fr/appointment/${res.body.appointment.appointment.token}`);
    expect(sent[0]?.text).toContain("Réf. IDR-");
    // Running again sends nothing twice.
    expect(await sendDueOutbox()).toEqual({ sent: 0, failed: 0 });
  });

  it("writes nothing when the patient left no email", async () => {
    await publicApi.post("/api/v1/public/bookings", bookingBody());
    expect(await db().outbox.count()).toBe(0);
  });

  it("is written in the same transaction: a refused booking queues nothing", async () => {
    await publicApi.post("/api/v1/public/bookings", bookingBody({ email: "a@exemple.ma" }));
    const twice = await publicApi.post(
      "/api/v1/public/bookings",
      bookingBody({ email: "b@exemple.ma", fullName: "Other", phone: "+212612000999" }),
    );
    expect(twice.status).toBe(409);
    expect(await db().outbox.count()).toBe(1);
  });

  it("retries a failed send later with a growing wait, keeping only the error text", async () => {
    await publicApi.post("/api/v1/public/bookings", bookingBody({ email: "a@exemple.ma" }));
    setEmailNotifier({
      channel: "email",
      async send() {
        throw new Error("Provider down");
      },
    });
    expect(await sendDueOutbox()).toEqual({ sent: 0, failed: 1 });
    const row = await db().outbox.findFirstOrThrow();
    expect(row).toMatchObject({ attempts: 1, lastError: "Provider down", sentAt: null });
    expect(await sendDueOutbox()).toEqual({ sent: 0, failed: 0 }); // not due yet
    setEmailNotifier(capture);
    advance(3);
    expect(await sendDueOutbox()).toEqual({ sent: 1, failed: 0 });
  });

  it("sends each row once even when two runners start together", async () => {
    for (let i = 0; i < 3; i++)
      await publicApi.post(
        "/api/v1/public/bookings",
        bookingBody({
          email: `p${i}@exemple.ma`,
          fullName: `P ${i}`,
          phone: `+21261200030${i}`,
          startsAt: instant(TOMORROW, ["09:00", "10:00", "11:00"][i]!),
        }),
      );
    const [a, b] = await Promise.all([sendDueOutbox(), sendDueOutbox()]);
    expect(a.sent + b.sent).toBe(3);
    expect(sent).toHaveLength(3);
  });

  it("emails confirmation, move and cancel from the desk, and returns a pre-filled WhatsApp link", async () => {
    const booked = await publicApi.post(
      "/api/v1/public/bookings",
      bookingBody({ email: "amal@exemple.ma", reminderLocale: "ar" }),
    );
    const id = booked.body.appointment.appointment.id as string;
    const desk = await signIn("reception");
    const confirmed = await desk.post(`/api/v1/admin/appointments/${id}/status`, {
      status: "confirmed",
    });
    expect(confirmed.status).toBe(200);
    const link = new URL(confirmed.body.whatsappLink as string);
    expect(link.host).toBe("wa.me");
    expect(link.pathname).toBe("/212612000111");
    expect(link.searchParams.get("text")).toContain("تم تأكيد موعدك");
    const moved = await desk.post(`/api/v1/admin/appointments/${id}/move`, {
      startsAt: instant(TOMORROW, "11:00"),
    });
    expect(moved.body.whatsappLink).toMatch(/^https:\/\/wa\.me\/212612000111\?text=/);
    const cancelled = await desk.post(`/api/v1/admin/appointments/${id}/cancel`, {
      reason: "Patient asked",
    });
    expect(cancelled.body.whatsappLink).toContain("wa.me");
    const templates = (await db().outbox.findMany({ orderBy: { createdAt: "asc" } })).map(
      (o) => o.template,
    );
    expect(templates).toEqual(["booking_received", "confirmed", "moved", "cancelled"]);
    expect(new Set((await db().outbox.findMany()).map((o) => o.locale))).toEqual(new Set(["ar"]));
  });

  it("puts due reminders in the outbox once, even if the job runs twice", async () => {
    await publicApi.post("/api/v1/public/bookings", bookingBody());
    setNow(TODAY, "10:05"); // reminders go out at 10:00 the day before
    const first = await runJobs(["reminders"]);
    const second = await runJobs(["reminders"]);
    expect(first.remindersSent).toBe(1);
    expect(second.remindersSent).toBe(0);
    const rows = await db().outbox.findMany({ where: { template: "reminder" } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ channel: "whatsapp", locale: "fr", to: "+212612000111" });
  });
});

describe("templates", () => {
  const payload = {
    clinic: "Cabinet Dentaire Dr. Idrissi",
    phone: "+212 5 39 94 27 18",
    name: "Amal",
    service: "Check-up",
    startsAt: "2026-12-16T09:00:00.000Z",
    reference: "IDR-2612-0001",
  };

  it("exists for every message in all three languages, with no price", () => {
    for (const locale of ["en", "fr", "ar"] as const)
      for (const t of [
        "booking_received",
        "confirmed",
        "moved",
        "cancelled",
        "reminder",
        "invite",
        "password_reset",
      ] as const) {
        const { subject, text } = renderTemplate(t, locale, { ...payload, link: "https://x" });
        expect(subject.length).toBeGreaterThan(5);
        expect(text.length).toBeGreaterThan(5);
        expect(`${subject} ${text}`).not.toMatch(/MAD|DH|€|\$|prix|price|سعر/i);
      }
  });

  it("shows the visit in clinic time, in the patient's language", () => {
    expect(renderTemplate("reminder", "en", payload).text).toContain("16 December");
    expect(renderTemplate("reminder", "fr", payload).text).toContain("16 décembre");
    expect(renderTemplate("reminder", "ar", payload).text).toMatch(/دجنبر|ديسمبر/);
  });

  it("builds wa.me links from any phone format", () => {
    expect(whatsappLink("+212 6 61 48 30 25", "Salam")).toBe(
      "https://wa.me/212661483025?text=Salam",
    );
  });
});
