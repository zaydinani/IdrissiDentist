import type { Locale } from "@prisma/client";
import request from "supertest";
import { addDays, zonedToUtc } from "@template-dental/shared/dates";
import { createApp } from "../src/app";
import { backupCodeHash, currentTotp, hashPassword, sealSecret } from "../src/auth/security";
import { DEFAULT_SETTINGS } from "../src/domain/clinic";
import { DEMO_BACKUP_CODE, DEMO_PASSWORD, DEMO_TOTP_SECRET, DEMO_USERS } from "../src/demo";
import { db, setClock } from "../src/lib/core";

export const ORIGIN = "http://localhost:3000";
export const API_KEY = "test_api_shared_secret_0123456789abcdef";
export const app = createApp();

/** Tuesday 15 December 2026: both dentists work. */
export const TODAY = "2026-12-15";
let clockMs = zonedToUtc(TODAY, "08:00").getTime();
export function setNow(date: string, time: string) {
  clockMs = zonedToUtc(date, time).getTime();
}
export function advance(minutes: number) {
  clockMs += minutes * 60_000;
}
setClock(() => new Date(clockMs));

const HOURS = {
  0: [],
  1: [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  2: [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  3: [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  4: [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  5: [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  6: [{ start: "09:00", end: "13:00" }],
};

let passwordHash: string | undefined;

/** Empty database with the clinic, 2 dentists, 7 services and 3 signed-up staff. */
export async function resetDb() {
  setNow(TODAY, "08:00");
  await db().$transaction([
    db().$executeRawUnsafe(`ALTER TABLE "AuditLog" DISABLE TRIGGER USER`),
    db().$executeRawUnsafe(
      `TRUNCATE "AuditLog", "Notification", "Outbox", "AppointmentEvent", "Appointment", "Patient", "Message", "DataRequest", "Closure", "BackupCode", "Session", "TrustedDevice", "User", "_PractitionerToService", "Service", "Practitioner", "OpeningHours", "Setting" RESTART IDENTITY CASCADE`,
    ),
    db().$executeRawUnsafe(`ALTER TABLE "AuditLog" ENABLE TRIGGER USER`),
  ]);
  await db().setting.create({ data: { key: "clinic", value: DEFAULT_SETTINGS as object } });
  await db().openingHours.createMany({
    data: Object.entries(HOURS).map(([d, r]) => ({ weekday: Number(d), ranges: r })),
  });
  await db().practitioner.createMany({
    data: [
      {
        id: "salma-idrissi",
        name: "Dr. Salma Idrissi",
        shortName: "Dr. Idrissi",
        roleLabel: {},
        workDays: [1, 2, 3, 4, 5, 6],
        bookable: true,
        order: 1,
      },
      {
        id: "youssef-bennani",
        name: "Dr. Youssef Bennani",
        shortName: "Dr. Bennani",
        roleLabel: {},
        workDays: [2, 4],
        bookable: true,
        order: 2,
      },
      {
        id: "khadija",
        name: "Khadija",
        shortName: "Khadija",
        roleLabel: {},
        workDays: [1, 2, 3, 4, 5, 6],
        bookable: false,
        order: 3,
      },
    ],
  });
  const services = [
    ["check-ups", 30, true, "salma-idrissi"],
    ["cleaning", 40, true, "salma-idrissi"],
    ["fillings", 45, true, "salma-idrissi"],
    ["children", 30, true, "salma-idrissi"],
    ["orthodontics", 30, true, "youssef-bennani"],
    ["crowns-implants", 30, true, "salma-idrissi"],
    ["emergencies", 30, false, "salma-idrissi"],
  ] as const;
  for (const [i, [id, minutes, online, who]] of services.entries()) {
    await db().service.create({
      data: {
        id,
        nameEn: id,
        nameFr: id,
        nameAr: id,
        minutes,
        bookableOnline: online,
        emergency: id === "emergencies",
        order: i,
        practitioners: { connect: [{ id: who }] },
      },
    });
  }
  passwordHash ??= await hashPassword(DEMO_PASSWORD);
  const secret = sealSecret(DEMO_TOTP_SECRET);
  for (const [role, email, name, practitionerId] of [
    ["owner", DEMO_USERS.owner, "Dr. Salma Idrissi", "salma-idrissi"],
    ["practitioner", DEMO_USERS.practitioner, "Dr. Youssef Bennani", "youssef-bennani"],
    ["reception", DEMO_USERS.reception, "Khadija", "khadija"],
  ] as const) {
    const u = await db().user.create({
      data: {
        role,
        email,
        name,
        practitionerId,
        passwordHash,
        totpSecretEnc: secret,
        totpEnabled: true,
      },
    });
    await db().backupCode.create({
      data: { userId: u.id, codeHash: backupCodeHash(DEMO_BACKUP_CODE) },
    });
  }
}

export type Agent = ReturnType<typeof request.agent>;

export function csrfOf(agent: Agent): string {
  // superagent keeps cookies in agent.jar
  const jar = (
    agent as unknown as {
      jar: { getCookie(name: string, access: unknown): { value: string } | undefined };
    }
  ).jar;
  const access = { domain: "127.0.0.1", path: "/", secure: false, script: false };
  return jar.getCookie("idr_csrf", access)?.value ?? "";
}

/** A signed-in agent (password + 2FA). Its post/patch helpers add Origin and CSRF. */
export async function signIn(role: keyof typeof DEMO_USERS) {
  const agent = request.agent(app);
  const login = await agent
    .post("/api/v1/auth/login")
    .set("Origin", ORIGIN)
    .send({ email: DEMO_USERS[role], password: DEMO_PASSWORD });
  if (login.status !== 200) throw new Error(`login ${login.status} ${JSON.stringify(login.body)}`);
  // Tests sign the same people in many times within one 30-second step; a code is accepted
  // once (tested on its own in auth.test.ts), so the helper forgets the last step first.
  await db().user.update({ where: { email: DEMO_USERS[role] }, data: { totpLastStep: null } });
  const code = await agent
    .post("/api/v1/auth/2fa")
    .set("Origin", ORIGIN)
    .set("x-csrf-token", csrfOf(agent))
    .send({ code: currentTotp(DEMO_TOTP_SECRET) });
  if (code.status !== 200) throw new Error(`2fa ${code.status} ${JSON.stringify(code.body)}`);
  return staffClient(agent);
}

export function staffClient(agent: Agent) {
  const csrf = () => csrfOf(agent);
  return {
    agent,
    get: (url: string) => agent.get(url),
    post: (url: string, body: object = {}) =>
      agent.post(url).set("Origin", ORIGIN).set("x-csrf-token", csrf()).send(body),
    put: (url: string, body: object = {}) =>
      agent.put(url).set("Origin", ORIGIN).set("x-csrf-token", csrf()).send(body),
    patch: (url: string, body: object = {}) =>
      agent.patch(url).set("Origin", ORIGIN).set("x-csrf-token", csrf()).send(body),
    del: (url: string) => agent.delete(url).set("Origin", ORIGIN).set("x-csrf-token", csrf()),
  };
}

export const publicApi = {
  get: (url: string) => request(app).get(url).set("x-api-key", API_KEY),
  post: (url: string, body: object) => request(app).post(url).set("x-api-key", API_KEY).send(body),
};

export const instant = (date: string, time: string) => zonedToUtc(date, time).toISOString();
export { addDays };

export function bookingBody(over: Partial<Record<string, unknown>> = {}) {
  return {
    serviceId: "check-ups",
    practitionerId: "salma-idrissi",
    startsAt: instant(addDays(TODAY, 1), "09:00"),
    fullName: "Test Patient",
    phone: "+212612000111",
    consent: true,
    reminderLocale: "fr" as Locale,
    website: "",
    startedAt: Date.now() - 10_000,
    ...over,
  };
}
