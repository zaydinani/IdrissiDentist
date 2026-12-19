import { hash, verify } from "@node-rs/argon2";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";
import crypto from "node:crypto";
import { decrypt, encrypt, hmac, randomToken } from "../lib/core";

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

/** Accepts the current code and one step either side (clock drift). */
export function checkTotp(sealed: string | null, code: string): boolean {
  if (!sealed) return false;
  const delta = totp(decrypt(sealed), "check").validate({ token: code, window: 1 });
  return delta !== null;
}

export function currentTotp(base32: string): string {
  return totp(base32, "code").generate();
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
