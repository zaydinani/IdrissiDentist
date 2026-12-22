import { hash, verify } from "@node-rs/argon2";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";
import crypto from "node:crypto";
import { env } from "../env";
import { db, decrypt, encrypt, hmac, randomToken } from "../lib/core";

// ---- Passwords: argon2id (OWASP parameters) ---------------------------------------------------

const ARGON = { memoryCost: 19_456, timeCost: 2, parallelism: 1, algorithm: 2 } as const; // 2 = argon2id

export const hashPassword = (password: string) => hash(password, ARGON);
export async function verifyPassword(stored: string | null, password: string): Promise<boolean> {
  if (!stored) return false;
  try {
    return await verify(stored, password);
  } catch {
    return false;
  }
}
/** Spends the same time as a real check when the account does not exist (no user probing). */
const DUMMY_HASH = hashPassword(randomToken(18));
export async function burnPasswordCheck(password: string): Promise<void> {
  await verifyPassword(await DUMMY_HASH, password);
}

// ---- TOTP 2FA -----------------------------------------------------------------------------------

export const TOTP_ISSUER = "Idrissi dashboard";

function totp(secretBase32: string, label: string) {
  return new OTPAuth.TOTP({
    issuer: TOTP_ISSUER,
    label,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secretBase32),
  });
}

export function newTotpSecret(): string {
  return new OTPAuth.Secret({ size: 20 }).base32;
}

export const sealSecret = (base32: string) => encrypt(base32);

/**
 * Accepts the current code and one step either side (clock drift), and each code only once:
 * the matched time step must be later than the last one accepted for this user. The update is
 * conditional, so two requests racing with the same code cannot both pass.
 */
export async function useTotp(
  user: { id: string; totpSecretEnc: string | null },
  code: string,
): Promise<boolean> {
  if (!user.totpSecretEnc) return false;
  // Real time, never the app clock: codes come from a phone, which ignores CLOCK_NOW and the
  // test clock.
  const at = Date.now();
  const delta = totp(decrypt(user.totpSecretEnc), "check").validate({
    token: code,
    window: 1,
    timestamp: at,
  });
  if (delta === null) return false;
  // A frozen CLOCK_NOW (browser tests and screenshots only; production refuses it) never moves
  // to the next step, so every sign-in would look like a reuse.
  if (env().CLOCK_NOW) return true;
  const step = Math.floor(at / 30_000) + delta;
  const claimed = await db().user.updateMany({
    where: { id: user.id, OR: [{ totpLastStep: null }, { totpLastStep: { lt: step } }] },
    data: { totpLastStep: step },
  });
  return claimed.count === 1;
}

export function currentTotp(base32: string): string {
  return totp(base32, "code").generate({ timestamp: Date.now() });
}

export async function totpEnrollment(base32: string, email: string) {
  const uri = totp(base32, email).toString();
  const qrSvg = await QRCode.toString(uri, {
    type: "svg",
    margin: 1,
    color: { dark: "#2B2520", light: "#FFFFFF" },
  });
  return { uri, qrSvg, secret: base32.replace(/(.{4})/g, "$1 ").trim() };
}

// ---- Backup codes: 10 random codes, shown once, stored as HMAC --------------------------------

export function newBackupCodes(): string[] {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 10 }, () => {
    let raw = "";
    for (let i = 0; i < 8; i++) raw += alphabet[crypto.randomInt(alphabet.length)];
    return `${raw.slice(0, 4)}-${raw.slice(4)}`;
  });
}
export const backupCodeHash = (code: string) =>
  hmac("backup:" + code.toLowerCase().replace(/[^a-z0-9]/g, ""));
