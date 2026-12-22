import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "../src/lib/core";
import { TODAY, addDays, app, instant, resetDb, signIn } from "./helpers";

type Client = Awaited<ReturnType<typeof signIn>>;
let owner: Client;
let practitioner: Client;
let reception: Client;
let idrissiVisit: string;
let bennaniVisit: string;

beforeAll(async () => {
  await resetDb();
  owner = await signIn("owner");
  practitioner = await signIn("practitioner");
  reception = await signIn("reception");
  const book = (practitionerId: string, serviceId: string, time: string) =>
    reception.post("/api/v1/admin/appointments", {
      serviceId,
      practitionerId,
      startsAt: instant(TODAY, time),
      fullName: `Patient ${time}`,
      phone: "+212611223344",
      reminderLocale: "fr",
      consent: true,
    });
  idrissiVisit = (await book("salma-idrissi", "check-ups", "10:00")).body.visit.id;
  bennaniVisit = (await book("youssef-bennani", "orthodontics", "10:00")).body.visit.id;
});

// Every staff route, with the roles allowed (Team screen table).
const ROUTES: {
  method: "get" | "post" | "put" | "patch" | "del";
  url: string;
  allowed: ("owner" | "practitioner" | "reception")[];
}[] = [
  { method: "get", url: "/api/v1/admin/today", allowed: ["owner", "practitioner", "reception"] },
  {
    method: "get",
    url: `/api/v1/admin/agenda?from=${TODAY}&to=${addDays(TODAY, 5)}`,
    allowed: ["owner", "practitioner", "reception"],
  },
  {
    method: "get",
    url: "/api/v1/admin/appointments",
    allowed: ["owner", "practitioner", "reception"],
  },
  { method: "get", url: "/api/v1/admin/appointments/export.csv", allowed: ["owner", "reception"] },
  { method: "get", url: "/api/v1/admin/messages", allowed: ["owner", "reception"] },
  { method: "post", url: "/api/v1/admin/messages/none/status", allowed: ["owner", "reception"] },
  { method: "get", url: "/api/v1/admin/data-requests", allowed: ["owner"] },
  { method: "post", url: "/api/v1/admin/data-requests/none/step", allowed: ["owner"] },
  { method: "get", url: "/api/v1/admin/data-requests/none/export.json", allowed: ["owner"] },
  { method: "post", url: "/api/v1/admin/data-requests/none/delete-data", allowed: ["owner"] },
  { method: "get", url: "/api/v1/admin/schedule", allowed: ["owner"] },
  { method: "put", url: "/api/v1/admin/schedule/hours", allowed: ["owner"] },
  { method: "put", url: "/api/v1/admin/practitioners/none/days", allowed: ["owner"] },
  { method: "post", url: "/api/v1/admin/closures", allowed: ["owner"] },
  { method: "del", url: "/api/v1/admin/closures/none", allowed: ["owner"] },
  { method: "get", url: "/api/v1/admin/services", allowed: ["owner"] },
  { method: "patch", url: "/api/v1/admin/services/none", allowed: ["owner"] },
  { method: "get", url: "/api/v1/admin/settings", allowed: ["owner"] },
  { method: "patch", url: "/api/v1/admin/settings", allowed: ["owner"] },
  { method: "get", url: "/api/v1/admin/team", allowed: ["owner"] },
  { method: "post", url: "/api/v1/admin/team/invite", allowed: ["owner"] },
  { method: "post", url: "/api/v1/admin/team/none/reset-2fa", allowed: ["owner"] },
  { method: "post", url: "/api/v1/admin/team/none/deactivate", allowed: ["owner"] },
  { method: "get", url: "/api/v1/admin/activity", allowed: ["owner"] },
  { method: "get", url: "/api/v1/admin/activity/export.csv", allowed: ["owner"] },
];

describe("roles are checked in the API on every route", () => {
  for (const route of ROUTES) {
    it(`${route.method.toUpperCase()} ${route.url.split("?")[0]}`, async () => {
      const clients = { owner, practitioner, reception };
      for (const [role, client] of Object.entries(clients) as [keyof typeof clients, Client][]) {
        const res = await client[route.method](route.url);
        if (route.allowed.includes(role)) expect(res.status, `${role} should pass`).not.toBe(403);
        else expect(res.status, `${role} should be refused`).toBe(403);
      }
      // Nobody signed in: always 401 (or 403 for a write without Origin).
      const anon =
        route.method === "get"
          ? await request(app).get(route.url)
          : await request(app)
              [route.method === "del" ? "delete" : route.method](route.url)
              .set("Origin", "http://localhost:3000");
      expect(anon.status).toBe(401);
    });
  }
});

describe("practitioners only see and change their own visits", () => {
  it("lists only their own visits", async () => {
    const list = await practitioner.get("/api/v1/admin/appointments");
    const ids = list.body.items.map((v: { id: string }) => v.id);
    expect(ids).toContain(bennaniVisit);
    expect(ids).not.toContain(idrissiVisit);
    const today = await practitioner.get("/api/v1/admin/today");
    expect(
      today.body.visits.every(
        (v: { practitionerId: string }) => v.practitionerId === "youssef-bennani",
      ),
    ).toBe(true);
  });

  it("can't open or change another dentist's visit", async () => {
    expect((await practitioner.get(`/api/v1/admin/appointments/${idrissiVisit}`)).status).toBe(404);
    expect(
      (
        await practitioner.post(`/api/v1/admin/appointments/${idrissiVisit}/status`, {
          status: "active",
        })
      ).status,
    ).toBe(404);
    expect(
      (
        await practitioner.post(`/api/v1/admin/appointments/${idrissiVisit}/cancel`, {
          reason: "Test",
        })
      ).status,
    ).toBe(404);
    expect((await practitioner.get(`/api/v1/admin/appointments/${bennaniVisit}`)).status).toBe(200);
  });

  it("can't book for another dentist", async () => {
    const res = await practitioner.post("/api/v1/admin/appointments", {
      serviceId: "check-ups",
      practitionerId: "salma-idrissi",
      startsAt: instant(TODAY, "16:00"),
      fullName: "Someone",
      phone: "+212611223344",
      reminderLocale: "fr",
      consent: true,
    });
    expect(res.status).toBe(403);
  });

  it("the owner can't deactivate themselves", async () => {
    const me = await db().user.findFirstOrThrow({ where: { role: "owner" } });
    expect((await owner.post(`/api/v1/admin/team/${me.id}/deactivate`)).status).toBe(400);
  });
});
