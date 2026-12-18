/** "+212612345678" → "+212 6 12 34 56 78" (Moroccan grouping); other numbers unchanged. */
export function formatPhone(e164: string): string {
  const m = /^\+212(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(e164);
  if (!m) return e164;
  return `+212 ${m.slice(1).join(" ")}`;
}

export function telHref(e164: string): string {
  return `tel:${e164}`;
}

/** wa.me link with optional pre-filled text. */
export function whatsappHref(e164: string, text?: string): string {
  const base = `https://wa.me/${e164.replace(/^\+/, "")}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
