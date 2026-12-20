import { Router } from "express";
import { z } from "zod";
import { isAcceptablePassword } from "@template-dental/shared/password";
import {
  firstLoginPasswordSchema,
  loginInputSchema,
  totpInputSchema,
  totpSetupConfirmSchema,
} from "@template-dental/shared/schemas/admin";
import { parse } from "../app";
import {
  backupCodeHash,
  burnPasswordCheck,
  checkTotp,
  hashPassword,
  newBackupCodes,
  newTotpSecret,
  sealSecret,
  totpEnrollment,
  verifyPassword,
} from "../auth/security";
import {
  actorOf,
  endSession,
  isTrustedDevice,
  requireStage,
  revokeAllSessions,
  staffView,
  startSession,
  trustDevice,
} from "../auth/session";
import { getSettings } from "../domain/clinic";
import { env } from "../env";
import { audit } from "../lib/audit";
import { HttpError, db, decrypt, now, sha256 } from "../lib/core";

export const MAX_FAILED_SIGNINS = 5;
export const LOCK_MINUTES = 15;

export function authRouter() {
  const r = Router();

  r.get("/me", (req, res) => {
    if (!req.auth) return res.json({ user: null, stage: null });
    res.json({ user: staffView(req.auth.user), stage: req.auth.session.stage });
  });

  r.post("/login", async (req, res) => {
    const input = parse(loginInputSchema.extend({ remember: z.boolean().default(true) }), req.body);
    const user = await db().user.findUnique({ where: { email: input.email } });
    const actor = {
      label: "unknown",
      ip: req.ip ?? null,
      userAgent: req.get("user-agent") ?? null,
    };

    if (!user || !user.active || !user.passwordHash) {
      await burnPasswordCheck(input.password);
      throw new HttpError(401, "wrongCredentials");
    }
    if (user.lockedUntil && user.lockedUntil > now()) {
      throw new HttpError(423, "locked", { until: user.lockedUntil.toISOString() });
    }
    if (!(await verifyPassword(user.passwordHash, input.password))) {
      const failed = user.failedAttempts + 1;
      const lock = failed >= MAX_FAILED_SIGNINS;
      await db().user.update({
        where: { id: user.id },
        data: {
          failedAttempts: lock ? 0 : failed,
          ...(lock ? { lockedUntil: new Date(now().getTime() + LOCK_MINUTES * 60_000) } : {}),
        },
      });
      if (lock) {
        await audit(actor, "signin.locked", "signin", user.email, {
          attempts: failed,
          minutes: LOCK_MINUTES,
        });
        throw new HttpError(423, "locked", {
          until: new Date(now().getTime() + LOCK_MINUTES * 60_000).toISOString(),
        });
      }
      await audit(actor, "signin.failed", "signin", user.email, { attempts: failed });
      throw new HttpError(401, "wrongCredentials", { attemptsLeft: MAX_FAILED_SIGNINS - failed });
    }

    await db().user.update({
      where: { id: user.id },
      data: { failedAttempts: 0, lockedUntil: null },
    });
    if (!user.totpEnabled) {
      await startSession(req, res, user, "setup");
      return res.json({ next: "setup" });
    }
    if (await isTrustedDevice(req, user.id)) {
      await startSession(req, res, user, "full", { persistent: input.remember });
      await audit(
        { ...actorOf(req), id: user.id, label: user.name },
        "signin.trusted",
        "signin",
        user.email,
      );
      return res.json({ next: "done", user: staffView(user) });
    }
    await startSession(req, res, user, "password");
    // Remembered for the code step, which creates the real session.
    res.cookie("idr_remember", input.remember ? "1" : "0", {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      secure: env().COOKIE_SECURE,
    });
    res.json({ next: "2fa" });
  });

  r.post("/2fa", requireStage("password"), async (req, res) => {
    const input = parse(totpInputSchema, req.body);
    const user = req.auth!.user;
    const actor = { ...actorOf(req), id: user.id, label: user.name };
    let ok = false;
    let usedBackup = false;
    if (/^\d{6}$/.test(input.code)) {
      ok = checkTotp(user.totpSecretEnc, input.code);
    } else {
      const code = await db().backupCode.findFirst({
        where: { userId: user.id, usedAt: null, codeHash: backupCodeHash(input.code) },
      });
      if (code) {
        await db().backupCode.update({ where: { id: code.id }, data: { usedAt: now() } });
        ok = true;
        usedBackup = true;
      }
    }
    if (!ok) {
      const failed = user.failedAttempts + 1;
      const lock = failed >= MAX_FAILED_SIGNINS;
      await db().user.update({
        where: { id: user.id },
        data: {
          failedAttempts: lock ? 0 : failed,
          ...(lock ? { lockedUntil: new Date(now().getTime() + LOCK_MINUTES * 60_000) } : {}),
        },
      });
      if (lock) {
        await endSession(req, res);
        await audit(actor, "signin.locked", "signin", user.email, {
          attempts: failed,
          minutes: LOCK_MINUTES,
        });
        throw new HttpError(423, "locked");
      }
      await audit(actor, "signin.badCode", "signin", user.email, {});
      throw new HttpError(401, "wrongCode");
    }
    await db().user.update({ where: { id: user.id }, data: { failedAttempts: 0 } });
    await startSession(req, res, user, "full", { persistent: req.cookies?.idr_remember !== "0" });
    res.clearCookie("idr_remember", { path: "/" });
    if (input.trustDevice) await trustDevice(req, res, user.id);
    await audit(actor, usedBackup ? "signin.backupCode" : "signin.ok", "signin", user.email, {
      trustedDevice: input.trustDevice,
    });
    res.json({ next: "done", user: staffView(user) });
  });

  r.post("/logout", async (req, res) => {
    if (req.auth) await audit(actorOf(req), "signout", "signin", req.auth.user.email);
    await endSession(req, res);
    res.json({ ok: true });
  });

  // ---- First login: invite link → own password → 2FA setup --------------------------------

  r.get("/invite/:token", async (req, res) => {
    const user = await db().user.findUnique({
      where: { inviteTokenHash: sha256(String(req.params.token)) },
    });
    if (!user || !user.inviteExpiresAt || user.inviteExpiresAt < now() || !user.active) {
      throw new HttpError(410, "inviteExpired");
    }
    const owner = await db().user.findFirst({
      where: { role: "owner" },
      orderBy: { createdAt: "asc" },
    });
    res.json({ name: user.name, email: user.email, invitedBy: owner?.name ?? null });
  });

  r.post("/first-login", async (req, res) => {
    const input = parse(firstLoginPasswordSchema, req.body);
    const user = await db().user.findUnique({ where: { inviteTokenHash: sha256(input.token) } });
    if (!user || !user.inviteExpiresAt || user.inviteExpiresAt < now() || !user.active) {
      throw new HttpError(410, "inviteExpired");
    }
    const settings = await getSettings();
    if (
      !isAcceptablePassword(input.password, { email: user.email, clinicName: settings.clinic.name })
    ) {
      throw new HttpError(400, "invalid", { fields: { password: "weakPassword" } });
    }
    const updated = await db().user.update({
      where: { id: user.id },
      data: {
        passwordHash: await hashPassword(input.password),
        inviteTokenHash: null,
        inviteExpiresAt: null,
        totpEnabled: false,
        totpSecretEnc: null,
      },
    });
    await revokeAllSessions(user.id);
    await audit(
      { ...actorOf(req), id: user.id, label: user.name },
      "team.passwordSet",
      "settings",
      user.email,
    );
    await startSession(req, res, updated, "setup");
    res.json({ next: "setup" });
  });

  r.post("/2fa/setup", requireStage("setup"), async (req, res) => {
    const user = req.auth!.user;
    // Keep the same secret while the page is reloaded, until it is confirmed.
    let base32: string;
    if (user.totpSecretEnc && !user.totpEnabled) {
      base32 = decrypt(user.totpSecretEnc);
    } else {
      base32 = newTotpSecret();
      await db().user.update({
        where: { id: user.id },
        data: { totpSecretEnc: sealSecret(base32), totpEnabled: false },
      });
    }
    res.json(await totpEnrollment(base32, user.email));
  });

  r.post("/2fa/setup/confirm", requireStage("setup"), async (req, res) => {
    const input = parse(totpSetupConfirmSchema, req.body);
    const user = await db().user.findUniqueOrThrow({ where: { id: req.auth!.user.id } });
    if (!checkTotp(user.totpSecretEnc, input.code)) throw new HttpError(401, "wrongCode");
    const codes = newBackupCodes();
    await db().$transaction([
      db().backupCode.deleteMany({ where: { userId: user.id } }),
      db().backupCode.createMany({
        data: codes.map((c) => ({ userId: user.id, codeHash: backupCodeHash(c) })),
      }),
      db().user.update({ where: { id: user.id }, data: { totpEnabled: true, lastSeenAt: now() } }),
    ]);
    await startSession(req, res, user, "full");
    await audit(
      { ...actorOf(req), id: user.id, label: user.name },
      "signin.twoStepSetup",
      "signin",
      user.email,
    );
    // Shown once; only hashes are stored.
    res.json({ next: "done", backupCodes: codes, user: staffView(user) });
  });

  return r;
}
