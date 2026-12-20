import type { NextFunction, Request, Response } from "express";
import type { Session, User } from "@prisma/client";
import type { Role, StaffUser } from "@template-dental/shared/schemas/admin";
import { env } from "../env";
import type { Actor } from "../lib/audit";
import {
  HttpError,
  db,
  deviceLabel,
  forbidden,
  hmac,
  now,
  randomToken,
  safeEqual,
  sha256,
} from "../lib/core";

/**
 * Server sessions in Postgres. The httpOnly cookie carries a random token; the database keeps
 * only its SHA-256. Sessions last 8 hours, are rotated on every sign-in step, and are all
 * revoked when a password or 2FA is reset. A separate CSRF token (cookie readable by the page,
 * echoed in a header) is bound to the session.
 */
export const SESSION_COOKIE = "idr_session";
export const CSRF_COOKIE = "idr_csrf";
export const DEVICE_COOKIE = "idr_device";
export const SESSION_HOURS = 8;
const PENDING_MINUTES = 10;
const DEVICE_DAYS = 30;

export type Stage = "password" | "setup" | "full";

export interface AuthContext {
  session: Session;
  user: User;
}

declare module "express-serve-static-core" {
  interface Request {
    auth?: AuthContext;
  }
}

const cookieBase = () => ({
  httpOnly: true,
  secure: env().COOKIE_SECURE,
  sameSite: "strict" as const,
  path: "/",
});

export async function startSession(
  req: Request,
  res: Response,
  user: User,
  stage: Stage,
  opts: { persistent?: boolean } = {},
): Promise<void> {
  // Rotation: whatever session the browser had is gone before the new one starts.
  await endSession(req, res, { keepCookies: true });
  const token = randomToken();
  const csrf = randomToken(24);
  const lifetimeMs = stage === "full" ? SESSION_HOURS * 3600_000 : PENDING_MINUTES * 60_000;
  await db().session.create({
    data: {
      id: sha256(token),
      userId: user.id,
      stage,
      csrfHash: sha256(csrf),
      ip: req.ip ?? null,
      device: deviceLabel(req.get("user-agent")),
      expiresAt: new Date(now().getTime() + lifetimeMs),
    },
  });
  const persistent = opts.persistent !== false && stage === "full";
  res.cookie(SESSION_COOKIE, token, {
    ...cookieBase(),
    ...(persistent ? { maxAge: lifetimeMs } : {}),
  });
  res.cookie(CSRF_COOKIE, csrf, {
    ...cookieBase(),
    httpOnly: false,
    ...(persistent ? { maxAge: lifetimeMs } : {}),
  });
}

export async function endSession(
  req: Request,
  res: Response,
  opts: { keepCookies?: boolean } = {},
) {
  const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
  if (token) await db().session.deleteMany({ where: { id: sha256(token) } });
  if (!opts.keepCookies) {
    res.clearCookie(SESSION_COOKIE, cookieBase());
    res.clearCookie(CSRF_COOKIE, { ...cookieBase(), httpOnly: false });
  }
}

export async function revokeAllSessions(userId: string): Promise<void> {
  await db().session.deleteMany({ where: { userId } });
  await db().trustedDevice.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: now() },
  });
}

/** Reads the session cookie on every request; attaches req.auth when valid. */
export async function loadSession(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
  if (!token) return next();
  const session = await db().session.findUnique({
    where: { id: sha256(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt <= now() || !session.user.active) {
    if (session)
      await db()
        .session.delete({ where: { id: session.id } })
        .catch(() => {});
    res.clearCookie(SESSION_COOKIE, cookieBase());
    return next();
  }
  const { user, ...rest } = session;
  req.auth = { session: rest, user };
  // Last-seen once a minute is enough for the Team screen.
  if (now().getTime() - session.lastSeenAt.getTime() > 60_000) {
    await db().session.update({ where: { id: session.id }, data: { lastSeenAt: now() } });
    await db().user.update({ where: { id: user.id }, data: { lastSeenAt: now() } });
  }
  next();
}

export function requireStage(...stages: Stage[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) return next(new HttpError(401, "signedOut"));
    if (!stages.includes(req.auth.session.stage as Stage))
      return next(new HttpError(401, "stepMissing"));
    next();
  };
}

export const requireStaff = requireStage("full");

export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth || req.auth.session.stage !== "full")
      return next(new HttpError(401, "signedOut"));
    if (!roles.includes(req.auth.user.role)) return next(forbidden());
    next();
  };
}

/**
 * CSRF for every state-changing request: SameSite=Strict cookies, an Origin that must be the
 * web app, and (once signed in) the session-bound token in the x-csrf-token header.
 */
export function csrfGuard(req: Request, _res: Response, next: NextFunction) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  if (!origin || !env().WEB_ORIGIN.includes(origin)) return next(new HttpError(403, "badOrigin"));
  if (req.auth) {
    const header = req.get("x-csrf-token") ?? "";
    if (!header || !safeEqual(sha256(header), req.auth.session.csrfHash)) {
      return next(new HttpError(403, "badCsrf"));
    }
  }
  next();
}

// ---- Trusted devices ("Trust this computer for 30 days") ------------------------------------------

export async function trustDevice(req: Request, res: Response, userId: string): Promise<void> {
  const id = randomToken(18);
  const expiresAt = new Date(now().getTime() + DEVICE_DAYS * 86_400_000);
  await db().trustedDevice.create({
    data: { userId, tokenHash: sha256(id), device: deviceLabel(req.get("user-agent")), expiresAt },
  });
  // Signed and tied to the user: a copied cookie is useless for any other account.
  const value = `${userId}.${id}.${hmac(`${userId}.${id}`)}`;
  res.cookie(DEVICE_COOKIE, value, { ...cookieBase(), maxAge: DEVICE_DAYS * 86_400_000 });
}

export async function isTrustedDevice(req: Request, userId: string): Promise<boolean> {
  const raw = req.cookies?.[DEVICE_COOKIE] as string | undefined;
  if (!raw) return false;
  const [uid, id, sig] = raw.split(".");
  if (!uid || !id || !sig || uid !== userId || !safeEqual(sig, hmac(`${uid}.${id}`))) return false;
  const device = await db().trustedDevice.findUnique({ where: { tokenHash: sha256(id) } });
  return Boolean(
    device && device.userId === userId && !device.revokedAt && device.expiresAt > now(),
  );
}

// ---- Helpers for routes ----------------------------------------------------------------------------

export function staffView(user: User): StaffUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    ...(user.title ? { title: user.title } : {}),
    ...(user.practitionerId ? { practitionerId: user.practitionerId } : {}),
    initial: user.name
      .replace(/^Dr\.?\s+/, "")
      .charAt(0)
      .toUpperCase(),
  };
}

export function actorOf(req: Request): Actor {
  return {
    id: req.auth?.user.id ?? null,
    label: req.auth?.user.name ?? "unknown",
    ip: req.ip ?? null,
    userAgent: req.get("user-agent") ?? null,
  };
}

/** Practitioners only ever see their own visits. */
export function ownPractitionerScope(req: Request): string | undefined {
  return req.auth?.user.role === "practitioner"
    ? (req.auth.user.practitionerId ?? "none")
    : undefined;
}
