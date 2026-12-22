import { beforeAll, describe, expect, it } from "vitest";
import { db } from "../src/lib/core";
import { PAGE_SIZE } from "../src/routes/admin-visits";
import { TODAY, addDays, instant, resetDb, signIn } from "./helpers";

type Row = { id: string; startsAt: string };

// 16 visits: 6 from today on, 10 in the past, so the list needs two pages and the
// first page crosses from what's coming to what's done.
beforeAll(async () => {
  await resetDb();
  const desk = await signIn("reception");
  const times = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];
  const ids: string[] = [];
  for (const date of [TODAY, addDays(TODAY, 1)])
    for (const time of times) {
      const res = await desk.post("/api/v1/admin/appointments", {
        serviceId: "check-ups",
        practitionerId: "salma-idrissi",
        startsAt: instant(date, time),
        fullName: `List ${date} ${time}`,
        phone: "0661000077",
        reminderLocale: "fr",
        consent: true,
      });
      expect(res.status).toBe(201);
      ids.push(res.body.visit.id as string);
    }
  // Send the last 10 back in time (a few weeks earlier, keeping their order).
  for (const [i, id] of ids.slice(6).entries())
    await db().appointment.update({
      where: { id },
      data: {
        startsAt: new Date(instant(addDays(TODAY, -30 + i), "10:00")),
        endsAt: new Date(instant(addDays(TODAY, -30 + i), "10:30")),
      },
    });
});

describe("appointments list order", () => {
  it("shows today and what's coming first, then the past from the most recent", async () => {
    const owner = await signIn("owner");
    const p1 = await owner.get("/api/v1/admin/appointments");
    const p2 = await owner.get("/api/v1/admin/appointments?page=2");
    expect(p1.body.total).toBe(16);
    const rows: Row[] = [...p1.body.items, ...p2.body.items];
    expect(p1.body.items).toHaveLength(PAGE_SIZE);
    expect(rows).toHaveLength(16);
    expect(new Set(rows.map((r) => r.id)).size).toBe(16);

    const start = new Date(instant(TODAY, "00:00")).getTime();
    const at = rows.map((r) => new Date(r.startsAt).getTime());
    const ahead = at.slice(0, 6);
    const past = at.slice(6);
    expect(ahead.every((t) => t >= start)).toBe(true);
    expect(past.every((t) => t < start)).toBe(true);
    expect(ahead).toEqual([...ahead].sort((a, b) => a - b));
    expect(past).toEqual([...past].sort((a, b) => b - a));
  });
});
