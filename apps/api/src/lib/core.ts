import crypto from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { env } from "../env";

// ---- Database ---------------------------------------------------------------------------------

const globalDb = globalThis as unknown as { __idrissiDb?: PrismaClient };
export function db(): PrismaClient {
  globalDb.__idrissiDb ??= new PrismaClient();
  return globalDb.__idrissiDb;
}

// ---- Clock: one source of "now", frozen by CLOCK_NOW or by tests ------------------------------

let override: (() => Date) | null = null;
export function now(): Date {
  if (override) return override();
  const frozen = env().CLOCK_NOW;
  return frozen ? new Date(frozen) : new Date();
}
export function setClock(fn: (() => Date) | null): void {
  override = fn;
}

// ---- Crypto helpers -------------------------------------------------------------------------

export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString("base64url");
export const sha256 = (value: string) => crypto.createHash("sha256").update(value).digest("hex");
export const hmac = (value: string) =>
  crypto.createHmac("sha256", env().SESSION_SECRET).update(value).digest("base64url");

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

function key(): Buffer {
  return Buffer.from(env().TOTP_ENCRYPTION_KEY, "base64");
}
/** AES-256-GCM: iv.tag.ciphertext, all base64url. */
export function encrypt(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}
export function decrypt(sealed: string): string {
  const [iv, tag, data] = sealed.split(".").map((p) => Buffer.from(p, "base64url"));
  if (!iv || !tag || !data) throw new Error("Malformed secret");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

// ---- Requests: IP and device ----------------------------------------------------------------

/** Keeps the network part only: 105.66.12.7 → 105.66.x.x, IPv6 → first 3 groups. */
export function truncateIp(ip: string | undefined | null): string | null {
  if (!ip) return null;
  const clean = ip.replace(/^::ffff:/, "");
  if (/^\d+\.\d+\.\d+\.\d+$/.test(clean)) {
    const [a, b] = clean.split(".");
    return `${a}.${b}.x.x`;
  }
  if (clean.includes(":")) return clean.split(":").slice(0, 3).join(":") + ":x";
  return null;
}

/** A short, human label for the browser and system ("Windows · Chrome"), never the full UA. */
export function deviceLabel(userAgent: string | undefined): string {
  if (!userAgent) return "Unknown device";
  const os = /iPad|Tablet/.test(userAgent)
    ? "Tablet"
    : /Android/.test(userAgent)
      ? "Android"
      : /iPhone/.test(userAgent)
        ? "iPhone"
        : /Windows/.test(userAgent)
          ? "Windows"
          : /Mac OS X/.test(userAgent)
            ? "Mac"
            : /Linux/.test(userAgent)
              ? "Linux"
              : "Computer";
  const browser = /Edg\//.test(userAgent)
    ? "Edge"
    : /Firefox\//.test(userAgent)
      ? "Firefox"
      : /Chrome\//.test(userAgent)
        ? "Chrome"
        : /Safari\//.test(userAgent)
          ? "Safari"
          : "Browser";
  return `${os} · ${browser}`;
}

// ---- Errors -----------------------------------------------------------------------------------

/** Safe, generic English for each code; screens translate the code, never this text. */
const MESSAGES: Record<string, string> = {
  invalid: "Some fields need attention.",
  notFound: "Not found.",
  forbidden: "You don't have access to this.",
  notSignedIn: "Please sign in.",
  badOrigin: "Request refused.",
  badCsrf: "Request refused.",
  tooManyRequests: "Too many attempts. Please wait and try again.",
  wrongCredentials: "The email or password is not right.",
  locked: "Too many attempts. The account is locked for a while.",
  slotTaken: "This time was just taken.",
  insideCutoff: "Too close to the visit to change it online. Please call.",
  badTransition: "This status change is not allowed.",
  serverError: "Something went wrong.",
};

/**
 * The one error type: a stable code the screens translate, the HTTP status, a safe message
 * and optional details (field errors, next free times…). Never carries a stack to the client.
 */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(code);
  }

  get safeMessage(): string {
    return MESSAGES[this.code] ?? "The request could not be completed.";
  }
}

/** Response body for every error: { error: { code, message, fields?, ...details } }. */
export function errorBody(code: string, message: string, details?: Record<string, unknown>) {
  return { error: { code, message, ...(details ?? {}) } };
}
export const notFound = () => new AppError(404, "notFound");
export const forbidden = () => new AppError(403, "forbidden");
