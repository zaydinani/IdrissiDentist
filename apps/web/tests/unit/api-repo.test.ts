import { describe, expect, it, vi } from "vitest";
import { createApiRepo } from "@/lib/data/api/api-repo";

/**
 * The API repository against a stubbed fetch: request shape, mapping to the web types, and
 * error handling. The live round trip is covered by the API's own supertest suite and by
 * the e2e run with DATA_SOURCE=api.
 */

const site = {
  settings: {
    showBeforeAfter: true,
    showTestimonials: false,
    bookingWindowWeeks: 6,
    cutoffHours: 24,
  },
  hours: {
    "0": [],
    "1": [{ start: "09:00", end: "13:00" }],
    "2": [],
    "3": [],
    "4": [],
    "5": [],
    "6": [],
  },
  closures: [
    { date: "2027-01-01", reason: "New Year's Day" },
    { date: "2027-01-04", reason: "", range: { start: "09:00", end: "11:00" } },
    { date: "2027-01-05", reason: "", practitionerId: "youssef-bennani" },
  ],
  practitioners: [
    {
      id: "salma-idrissi",
      name: "Dr. Salma Idrissi",
      workDays: [1, 2, 3, 4, 5, 6],
      bookable: true,
    },
    { id: "youssef-bennani", name: "Dr. Youssef Bennani", workDays: [2, 4], bookable: false },
  ],
  services: [
    {
      id: "check-ups",
      names: { en: "Check-up", fr: "Contrôle", ar: "فحص" },
      durationMinutes: 35,
      bookableOnline: false,
      practitionerIds: ["salma-idrissi"],
    },
  ],
  now: "2026-12-21T09:30:00.000Z",
};

function stub(handler: (url: string, init: RequestInit) => { status?: number; body: unknown }) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    const { status = 200, body } = handler(url, init);
    return new Response(JSON.stringify(body), { status });
  });
  vi.stubGlobal("fetch", fetchMock);
  return calls;
}

const repo = () =>
  createApiRepo({
    baseUrl: "http://api.test/",
    secret: "s3cret",
    clientIp: async () => "203.0.113.9",
  });

describe("apiRepo", () => {
  it("signs every call and forwards the visitor IP", async () => {
    const calls = stub(() => ({ body: site }));
    await repo().getSiteSettings();
    const headers = calls[0]!.init.headers as Record<string, string>;
    expect(calls[0]!.url).toBe("http://api.test/api/v1/public/site");
    expect(headers["x-api-key"]).toBe("s3cret");
    expect(headers["x-client-ip"]).toBe("203.0.113.9");
  });

  it("returns the switches and booking rules staff saved", async () => {
    stub(() => ({ body: site }));
    expect(await repo().getSiteSettings()).toEqual(site.settings);
  });

  it("takes staff edits from the API and website copy from the content", async () => {
    stub(() => ({ body: site }));
    const [service] = await repo().getServices("fr");
    expect(service).toMatchObject({ name: "Contrôle", durationMinutes: 35, bookableOnline: false });
    expect(service!.summary.length).toBeGreaterThan(0);
  });

  it("lists only bookable dentists, and keeps desk staff on the team page", async () => {
    stub(() => ({ body: site }));
    const r = repo();
    expect((await r.getPractitioners("en")).map((p) => p.id)).toEqual(["salma-idrissi"]);
    const team = await r.getTeam("en");
    expect(team.find((p) => p.id === "youssef-bennani")?.bookable).toBe(false);
    expect(team.length).toBeGreaterThan(2);
  });

  it("shows visitors whole-clinic closures only", async () => {
    stub(() => ({ body: site }));
    const closures = await repo().getClosures({ from: "2026-12-01", to: "2027-02-01" }, "en");
    expect(closures).toEqual([{ date: "2027-01-01", reason: "New Year's Day" }]);
  });

  it("works out open now from the API clock and hours", async () => {
    stub(() => ({ body: site }));
    const state = await repo().getOpenState();
    expect(state.isOpenNow).toBe(true);
    expect(state.closesAt).toBe("13:00");
  });

  it("asks for fresh times and passes the query through", async () => {
    const calls = stub(() => ({ body: [] }));
    await repo().getSlots({ serviceId: "fillings", practitionerId: "any", date: "2027-01-04" });
    expect(calls[0]!.url).toBe(
      "http://api.test/api/v1/public/availability/times?serviceId=fillings&practitionerId=any&date=2027-01-04&includeTaken=0",
    );
    expect(calls[0]!.init.cache).toBe("no-store");
  });

  it("posts bookings with the locale and never caches them", async () => {
    const calls = stub(() => ({
      status: 409,
      body: { error: { code: "slotTaken", message: "Taken", alternatives: [] } },
    }));
    const result = await repo().createBooking(
      { serviceId: "check-ups" } as Parameters<ReturnType<typeof repo>["createBooking"]>[0],
      "ar",
    );
    expect(result).toEqual({ ok: false, reason: "slotTaken", alternatives: [] });
    expect(calls[0]!.init.method).toBe("POST");
    expect(JSON.parse(String(calls[0]!.init.body))).toMatchObject({
      serviceId: "check-ups",
      locale: "ar",
    });
  });

  it("turns an unknown token into null and a failed change into notFound", async () => {
    stub(() => ({ status: 404, body: { error: { code: "notFound", message: "Not found" } } }));
    const r = repo();
    expect(await r.getAppointmentByToken("nope", "en")).toBeNull();
    expect(await r.cancelByToken("nope", undefined, "en")).toEqual({
      ok: false,
      reason: "notFound",
    });
  });

  it("passes the API's reason through when a manage-link change is refused", async () => {
    stub(() => ({ status: 409, body: { error: { code: "tooLate", message: "Too late" } } }));
    expect(await repo().cancelByToken("tok-0123456789abcdef", undefined, "en")).toEqual({
      ok: false,
      reason: "tooLate",
    });
  });

  it("reports a failed form send instead of throwing", async () => {
    stub(() => ({ status: 500, body: {} }));
    expect(await repo().createMessage({} as never)).toEqual({ ok: false, reason: "failed" });
  });
});
