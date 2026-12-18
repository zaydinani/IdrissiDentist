/**
 * Cookie consent, stored in a first-party cookie so a future server-side analytics
 * loader can read it too. Nothing optional runs until `analytics` is true.
 */
export const CONSENT_COOKIE = "idrissi-consent";
const CHANGE_EVENT = "idrissi:consent";
const OPEN_EVENT = "idrissi:cookie-settings";
const SIX_MONTHS = 60 * 60 * 24 * 182;

export interface Consent {
  analytics: boolean;
}

export function parseConsent(cookieHeader: string): Consent | null {
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${CONSENT_COOKIE}=analytics:([01])`));
  return match ? { analytics: match[1] === "1" } : null;
}

export function readConsent(): Consent | null {
  return typeof document === "undefined" ? null : parseConsent(document.cookie);
}

export function writeConsent(consent: Consent) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=analytics:${consent.analytics ? 1 : 0}; Max-Age=${SIX_MONTHS}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function onConsentChange(listener: () => void) {
  window.addEventListener(CHANGE_EVENT, listener);
  return () => window.removeEventListener(CHANGE_EVENT, listener);
}

/** The footer's "Cookie settings" link reopens the banner. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onOpenCookieSettings(listener: () => void) {
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
}
