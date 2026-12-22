import { Writable } from "node:stream";
import pino from "pino";
import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { currentTotp } from "../src/auth/security";
import { db } from "../src/lib/core";
import { logOptions } from "../src/lib/logger";
import { DEMO_TOTP_SECRET, DEMO_USERS, DEMO_PASSWORD } from "../src/demo";
import {
  API_KEY,
  ORIGIN,
  TODAY,
  addDays,
  app,
  bookingBody,
  csrfOf,
  instant,
  resetDb,
} from "./helpers";

beforeEach(resetDb);

describe("transport and headers", () => {
  it("sends security headers and hides the framework", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, db: "up" });
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("allows CORS only for the website's origin", async () => {
    const ok = await request(app).options("/api/v1/auth/login").set("Origin", ORIGIN);
    expect(ok.status).toBe(204);
    expect(ok.headers["access-control-allow-origin"]).toBe(ORIGIN);
    const other = await request(app)
      .options("/api/v1/auth/login")
      .set("Origin", "https://evil.example");
    expect(other.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("refuses bodies over 100 KB", async () => {
    const res = await request(app)
      .post("/api/v1/public/messages")
      .set("x-api-key", API_KEY)
      .send({ message: "x".repeat(110_000) });
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBeTruthy();
  });

  it("answers unknown routes with the one error shape", async () => {
    const res = await request(app).get("/api/v1/nope");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: "notFound", message: expect.any(String) } });
  });

  it("names the invalid fields in validation errors", async () => {
    const res = await request(app)
      .post("/api/v1/public/bookings")
      .set("x-api-key", API_KEY)
      .send({ ...bookingBody(), phone: "" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("invalid");
    expect(Object.keys(res.body.error.fields ?? {})).toContain("phone");
  });
});

describe("rate limits", () => {
  it("slows down password guessing per network", async () => {
    const limited = createApp({ rateLimits: true });
    let last = 0;
    for (let i = 0; i < 31; i++) {
      last = (
        await request(limited)
          .post("/api/v1/auth/login")
          .set("Origin", ORIGIN)
          .send({ email: `nobody${i}@cabinet-idrissi.test`, password: "wrong-password-xyz" })
      ).status;
    }
    expect(last).toBe(429);
  });

  it("limits public forms per visitor", async () => {
    const limited = createApp({ rateLimits: true });
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) {
      statuses.push(
        (
          await request(limited)
            .post("/api/v1/public/messages")
            .set("x-api-key", API_KEY)
            .set("x-client-ip", "203.0.113.9")
            .send({})
        ).status,
      );
    }
    expect(statuses.at(-1)).toBe(429);
    // Another visitor is not affected.
    const other = await request(limited)
      .post("/api/v1/public/messages")
      .set("x-api-key", API_KEY)
      .set("x-client-ip", "203.0.113.10")
      .send({});
    expect(other.status).toBe(400);
  });
});

describe("two-step codes", () => {
  it("accepts each code only once", async () => {
    const signInTo2fa = async () => {
      const agent = request.agent(app);
      await agent
        .post("/api/v1/auth/login")
        .set("Origin", ORIGIN)
        .send({ email: DEMO_USERS.reception, password: DEMO_PASSWORD });
      return agent;
    };
    const code = currentTotp(DEMO_TOTP_SECRET);
    const first = await signInTo2fa();
    const ok = await first
      .post("/api/v1/auth/2fa")
      .set("Origin", ORIGIN)
      .set("x-csrf-token", csrfOf(first))
      .send({ code });
    expect(ok.status).toBe(200);
    const second = await signInTo2fa();
    const replay = await second
      .post("/api/v1/auth/2fa")
      .set("Origin", ORIGIN)
      .set("x-csrf-token", csrfOf(second))
      .send({ code });
    expect(replay.status).toBe(401);
    expect(replay.body.error.code).toBe("wrongCode");
  });
});

describe("logs", () => {
  it("never write passwords, codes, tokens or patient details", () => {
    const lines: string[] = [];
    const sink = new Writable({
      write(chunk, _enc, done) {
        lines.push(chunk.toString());
        done();
      },
    });
    const log = pino({ ...logOptions(), level: "info" }, sink);
    log.info(
      {
        req: { headers: { cookie: "idr_session=abc", "x-api-key": API_KEY } },
        body: {
          password: "calm-desk-tangier-26",
          code: "123456",
          token: "manage-token-xyz",
          phone: "+212661000001",
          email: "amal@example.ma",
          fullName: "Amal Bennis",
          patientNote: "Sensitive tooth",
        },
      },
      "request",
    );
    const out = lines.join("");
    for (const secret of [
      "idr_session=abc",
      API_KEY,
      "calm-desk-tangier-26",
      "123456",
      "manage-token-xyz",
      "+212661000001",
      "amal@example.ma",
      "Amal Bennis",
      "Sensitive tooth",
    ])
      expect(out).not.toContain(secret);
    expect(out).toContain("[redacted]");
  });
});

describe("database guards", () => {
  it("refuses two open visits that overlap for one dentist, even written directly", async () => {
    const patient = await db().patient.create({
      data: {
        fullName: "Direct",
        phone: "+212661000099",
        reminderLocale: "fr",
        consentAt: new Date(),
      },
    });
    const base = {
      serviceId: "check-ups",
      practitionerId: "salma-idrissi",
      patientId: patient.id,
      status: "confirmed" as const,
      source: "phone" as const,
      reminderLocale: "fr" as const,
    };
    const day = addDays(TODAY, 2);
    await db().appointment.create({
      data: {
        ...base,
        tokenHash: "t1",
        reference: "IDR-TEST-0001",
        startsAt: new Date(instant(day, "09:00")),
        endsAt: new Date(instant(day, "09:30")),
      },
    });
    await expect(
      db().appointment.create({
        data: {
          ...base,
          tokenHash: "t2",
          reference: "IDR-TEST-0002",
          startsAt: new Date(instant(day, "09:15")),
          endsAt: new Date(instant(day, "09:45")),
        },
      }),
    ).rejects.toThrow(/Appointment_no_overlap/);
    // Back to back is fine, and a cancelled visit frees its time.
    await db().appointment.create({
      data: {
        ...base,
        tokenHash: "t3",
        reference: "IDR-TEST-0003",
        startsAt: new Date(instant(day, "09:30")),
        endsAt: new Date(instant(day, "10:00")),
      },
    });
    await db().appointment.create({
      data: {
        ...base,
        status: "cancelled",
        tokenHash: "t4",
        reference: "IDR-TEST-0004",
        startsAt: new Date(instant(day, "09:00")),
        endsAt: new Date(instant(day, "09:30")),
      },
    });
  });
});
