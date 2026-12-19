import { COMMON_PASSWORDS } from "./common-passwords";

/**
 * Password rules for staff accounts, the same in the first-login form (live checklist) and in
 * the API (which has the final word). Length beats complexity rules: 12 characters minimum,
 * never a well-known password, never the person's email or the clinic's name.
 */
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export interface PasswordChecks {
  length: boolean;
  notPersonal: boolean;
  notCommon: boolean;
}

const normalise = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");

export function passwordChecks(
  password: string,
  context: { email?: string; clinicName?: string },
): PasswordChecks {
  const plain = normalise(password);
  const personal = [
    context.email?.split("@")[0] ?? "",
    context.email ?? "",
    context.clinicName ?? "",
    "idrissi",
  ]
    .map(normalise)
    .filter((v) => v.length >= 4);
  const notPersonal = !personal.some((p) => plain.includes(p));
  // A known password with digits or symbols added at the end is still a known password.
  const stem = plain.replace(/\d+$/, "");
  const notCommon =
    !COMMON_PASSWORDS.has(plain) && !COMMON_PASSWORDS.has(stem) && !/^(.)\1+$/.test(plain);
  return {
    length: password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH,
    notPersonal,
    notCommon,
  };
}

export function isAcceptablePassword(
  password: string,
  context: { email?: string; clinicName?: string },
): boolean {
  const c = passwordChecks(password, context);
  return c.length && c.notPersonal && c.notCommon;
}

/** 0–4 strength bars for the meter: one per rule met, the fourth for 16+ characters. */
export function passwordStrength(checks: PasswordChecks, length: number): number {
  const met = [checks.length, checks.notPersonal, checks.notCommon].filter(Boolean).length;
  return Math.min(4, met + (checks.length && length >= 16 ? 1 : 0));
}
