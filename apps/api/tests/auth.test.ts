import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { currentTotp } from "../src/auth/security";
import { DEMO_BACKUP_CODE, DEMO_PASSWORD, DEMO_TOTP_SECRET, DEMO_USERS } from "../src/demo";
import { db, randomToken, sha256 } from "../src/lib/core";
import { ORIGIN, advance, app, csrfOf, resetDb, signIn, staffClient } from "./helpers";

const login = (
  agent: ReturnType<typeof request.agent>,
  email: string,
  password = DEMO_PASSWORD,
  extra = {},
) =>
  agent
    .post("/api/v1/auth/login")
    .set("Origin", ORIGIN)
    .set("x-csrf-token", csrfOf(agent))
    .send({ email, password, ...extra });

describe("sign-in", () => {
  beforeEach(resetDb);

  it("refuses a wrong password without saying which part was wrong", async () => {
    const res = await login(request.agent(app), DEMO_USERS.reception, "not-the-password-at-all");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("wrongCredentials");
    const unknown = await login(request.agent(app), "nobody@cabinet-idrissi.test");
    expect(unknown.status).toBe(401);
    expect(unknown.body.error.code).toBe("wrongCredentials");
  });

  it("asks for the 2FA code after the password, and the admin routes stay closed until then", async () => {
    const agent = request.agent(app);
    const res = await login(agent, DEMO_USERS.reception);
    expect(res.body.next).toBe("2fa");
    expect((await agent.get("/api/v1/admin/today")).status).toBe(401);
    const bad = await agent
      .post("/api/v1/auth/2fa")
      .set("Origin", ORIGIN)
      .set("x-csrf-token", csrfOf(agent))
      .send({ code: "000000" });
    expect(bad.status).toBe(401);
    const ok = await agent
      .post("/api/v1/auth/2fa")
      .set("Origin", ORIGIN)
      .set("x-csrf-token", csrfOf(agent))
      .send({ code: currentTotp(DEMO_TOTP_SECRET) });
    expect(ok.status).toBe(200);
    expect((await agent.get("/api/v1/admin/today")).status).toBe(200);
    const me = await agent.get("/api/v1/auth/me");
    expect(me.body.user.role).toBe("reception");
  });

  it("locks the account for 15 minutes after 5 failed sign-ins and writes it to Activity", async () => {
    const agent = request.agent(app);
    for (let i = 0; i < 4; i++)
      expect((await login(agent, DEMO_USERS.reception, "wrong-password-xyz")).status).toBe(401);
    const fifth = await login(agent, DEMO_USERS.reception, "wrong-password-xyz");
    expect(fifth.status).toBe(423);
    // Even the right password is refused while locked.
    expect((await login(agent, DEMO_USERS.reception)).status).toBe(423);
    const lines = await db().auditLog.findMany({ where: { action: "signin.locked" } });
    expect(lines).toHaveLength(1);
    expect(lines[0]!.category).toBe("signin");
    advance(16);
    expect((await login(agent, DEMO_USERS.reception)).body.next).toBe("2fa");
  });

  it("accepts a backup code once", async () => {
    const a = request.agent(app);
    await login(a, DEMO_USERS.owner);
    expect(
      (
        await a
          .post("/api/v1/auth/2fa")
          .set("Origin", ORIGIN)
          .set("x-csrf-token", csrfOf(a))
          .send({ code: DEMO_BACKUP_CODE })
      ).status,
    ).toBe(200);
    const b = request.agent(app);
    await login(b, DEMO_USERS.owner);
    expect(
      (
        await b
          .post("/api/v1/auth/2fa")
          .set("Origin", ORIGIN)
          .set("x-csrf-token", csrfOf(b))
          .send({ code: DEMO_BACKUP_CODE })
      ).status,
    ).toBe(401);
  });

  it("skips the code on a trusted computer, only for the same account", async () => {
    const agent = request.agent(app);
    await login(agent, DEMO_USERS.reception);
    await agent
      .post("/api/v1/auth/2fa")
      .set("Origin", ORIGIN)
      .set("x-csrf-token", csrfOf(agent))
      .send({ code: currentTotp(DEMO_TOTP_SECRET), trustDevice: true });
    await agent
      .post("/api/v1/auth/logout")
      .set("Origin", ORIGIN)
      .set("x-csrf-token", csrfOf(agent));
    expect((await login(agent, DEMO_USERS.reception)).body.next).toBe("done");
    // The same browser still needs a code for another account.
    expect((await login(agent, DEMO_USERS.owner)).body.next).toBe("2fa");
  });

  it("ends the session after 8 hours", async () => {
    const staff = await signIn("reception");
    expect((await staff.get("/api/v1/admin/today")).status).toBe(200);
    advance(8 * 60 + 1);
    expect((await staff.get("/api/v1/admin/today")).status).toBe(401);
  });

  it("rotates the session on sign-in: the old cookie stops working", async () => {
    const staff = await signIn("reception");
    const jarCookie = (
      staff.agent as unknown as { jar: { getCookie(n: string, a: object): { value: string } } }
    ).jar.getCookie("idr_session", {
      domain: "127.0.0.1",
      path: "/",
      secure: false,
      script: false,
    });
    const old = jarCookie.value;
    await login(staff.agent, DEMO_USERS.reception);
    const res = await request(app).get("/api/v1/admin/today").set("Cookie", `idr_session=${old}`);
    expect(res.status).toBe(401);
  });

  it("revokes every session when the owner resets someone's 2FA", async () => {
    const reception = await signIn("reception");
    const owner = await signIn("owner");
    const khadija = await db().user.findUniqueOrThrow({ where: { email: DEMO_USERS.reception } });
    expect((await owner.post(`/api/v1/admin/team/${khadija.id}/reset-2fa`)).status).toBe(200);
    expect((await reception.get("/api/v1/admin/today")).status).toBe(401);
    // Next sign-in goes to 2FA setup.
    expect((await login(request.agent(app), DEMO_USERS.reception)).body.next).toBe("setup");
  });

  it("refuses state-changing requests without the web Origin or the CSRF token", async () => {
    const staff = await signIn("reception");
    const noOrigin = await staff.agent
      .post("/api/v1/auth/logout")
      .set("x-csrf-token", csrfOf(staff.agent));
    expect(noOrigin.status).toBe(403);
    const evil = await staff.agent
      .post("/api/v1/auth/logout")
      .set("Origin", "https://evil.test")
      .set("x-csrf-token", csrfOf(staff.agent));
    expect(evil.status).toBe(403);
    const noToken = await staff.agent
      .post("/api/v1/admin/messages/x/status")
      .set("Origin", ORIGIN)
      .send({ status: "done" });
    expect(noToken.status).toBe(403);
    expect(noToken.body.error.code).toBe("badCsrf");
  });

  it("sets httpOnly, SameSite=Strict session cookies", async () => {
    const res = await login(request.agent(app), DEMO_USERS.reception);
    const cookies = ([] as string[]).concat(res.headers["set-cookie"] ?? []);
    const session = cookies.find((c) => c.startsWith("idr_session="))!;
    expect(session).toMatch(/HttpOnly/i);
    expect(session).toMatch(/SameSite=Strict/i);
  });

  it("first login: invite link → own strong password → 2FA setup with 10 backup codes", async () => {
    const token = randomToken(32);
    await db().user.create({
      data: {
        email: "imane@cabinet-idrissi.test",
        name: "Imane",
        role: "reception",
        inviteTokenHash: sha256(token),
        inviteExpiresAt: new Date(Date.now() + 10 ** 12),
      },
    });
    const agent = request.agent(app);
    const info = await agent.get(`/api/v1/auth/invite/${token}`);
    expect(info.body.name).toBe("Imane");
    const weak = await agent
      .post("/api/v1/auth/first-login")
      .set("Origin", ORIGIN)
      .send({ token, password: "password1234", confirm: "password1234" });
    expect(weak.status).toBe(400);
    const personal = await agent
      .post("/api/v1/auth/first-login")
      .set("Origin", ORIGIN)
      .send({ token, password: "imane-at-the-desk", confirm: "imane-at-the-desk" });
    expect(personal.status).toBe(400);
    const strong = "quiet-harbour-lantern-41";
    const ok = await agent
      .post("/api/v1/auth/first-login")
      .set("Origin", ORIGIN)
      .send({ token, password: strong, confirm: strong });
    expect(ok.body.next).toBe("setup");
    expect((await agent.get("/api/v1/admin/today")).status).toBe(401);
    const client = staffClient(agent);
    const setup = await client.post("/api/v1/auth/2fa/setup");
    expect(setup.body.qrSvg).toContain("<svg");
    const secret = String(setup.body.secret).replace(/\s/g, "");
    const confirm = await client.post("/api/v1/auth/2fa/setup/confirm", {
      code: currentTotp(secret),
    });
    expect(confirm.status).toBe(200);
    expect(confirm.body.backupCodes).toHaveLength(10);
    expect((await agent.get("/api/v1/admin/today")).status).toBe(200);
    // The link works once.
    expect((await request(app).get(`/api/v1/auth/invite/${token}`)).status).toBe(410);
    const stored = await db().user.findUniqueOrThrow({
      where: { email: "imane@cabinet-idrissi.test" },
    });
    expect(stored.totpSecretEnc).not.toContain(secret);
  });

  it("refuses an expired invite", async () => {
    const token = randomToken(32);
    await db().user.create({
      data: {
        email: "late@cabinet-idrissi.test",
        name: "Late",
        role: "reception",
        inviteTokenHash: sha256(token),
        inviteExpiresAt: new Date(0),
      },
    });
    expect((await request(app).get(`/api/v1/auth/invite/${token}`)).status).toBe(410);
  });

  it("never sends a stack trace", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .set("Origin", ORIGIN)
      .set("Content-Type", "application/json")
      .send("{bad json");
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).not.toMatch(/at .*\.ts/);
  });
});
