import type { Locale } from "@prisma/client";

/**
 * Patient and staff messages in EN/FR/AR, used for emails (outbox) and for the pre-filled
 * WhatsApp links the desk sends in one click. Short, calm and specific; never a price.
 */
export type Template =
  | "booking_received"
  | "confirmed"
  | "moved"
  | "cancelled"
  | "reminder"
  | "invite"
  | "password_reset";

export interface TemplatePayload {
  clinic: string;
  phone?: string;
  name?: string;
  service?: string;
  /** Visit start, ISO UTC; shown in clinic time. */
  startsAt?: string;
  reference?: string;
  /** The patient's manage link (only known when the booking is made). */
  manageUrl?: string;
  /** First-login link (invite, reset). */
  link?: string;
  hours?: number;
  inviter?: string;
}

const LOCALE_TAG: Record<Locale, string> = { en: "en-GB", fr: "fr-MA", ar: "ar-MA" };

export function visitTime(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(LOCALE_TAG[locale], {
    timeZone: "Africa/Casablanca",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

type Text = { subject: string; lines: string[] };
type Builder = (p: TemplatePayload, when: string) => Text;

const TEMPLATES: Record<Locale, Record<Template, Builder>> = {
  en: {
    booking_received: (p, when) => ({
      subject: `Booking received · ${p.clinic}`,
      lines: [
        `Hello ${p.name ?? ""},`.trim(),
        `We received your booking: ${p.service}, ${when}. Ref. ${p.reference}.`,
        "We'll confirm by phone or WhatsApp and remind you the day before.",
        ...(p.manageUrl ? [`Change or cancel: ${p.manageUrl}`] : []),
      ],
    }),
    confirmed: (p, when) => ({
      subject: `Visit confirmed · ${p.clinic}`,
      lines: [
        `Hello ${p.name ?? ""},`.trim(),
        `Your visit is confirmed: ${p.service}, ${when}. Ref. ${p.reference}.`,
      ],
    }),
    moved: (p, when) => ({
      subject: `Visit moved · ${p.clinic}`,
      lines: [
        `Hello ${p.name ?? ""},`.trim(),
        `Your visit has moved to ${when} (${p.service}). Ref. ${p.reference}.`,
      ],
    }),
    cancelled: (p, when) => ({
      subject: `Visit cancelled · ${p.clinic}`,
      lines: [
        `Hello ${p.name ?? ""},`.trim(),
        `Your visit on ${when} is cancelled. Ref. ${p.reference}.`,
        ...(p.phone ? [`To book again, call ${p.phone}.`] : []),
      ],
    }),
    reminder: (p, when) => ({
      subject: `Reminder: your visit · ${p.clinic}`,
      lines: [
        `Hello ${p.name ?? ""},`.trim(),
        `A reminder of your visit: ${p.service}, ${when}.`,
        ...(p.phone ? [`Can't come? Please call ${p.phone}.`] : []),
      ],
    }),
    invite: (p) => ({
      subject: `Your account for the ${p.clinic} dashboard`,
      lines: [
        `${p.inviter ?? "The clinic"} created your account.`,
        `Choose your password within ${p.hours ?? 72} hours: ${p.link}`,
      ],
    }),
    password_reset: (p) => ({
      subject: `Reset your password · ${p.clinic}`,
      lines: [`Choose a new password within ${p.hours ?? 72} hours: ${p.link}`],
    }),
  },
  fr: {
    booking_received: (p, when) => ({
      subject: `Rendez-vous reçu · ${p.clinic}`,
      lines: [
        `Bonjour ${p.name ?? ""},`.trim(),
        `Nous avons reçu votre demande : ${p.service}, ${when}. Réf. ${p.reference}.`,
        "Nous confirmons par téléphone ou WhatsApp et vous le rappelons la veille.",
        ...(p.manageUrl ? [`Modifier ou annuler : ${p.manageUrl}`] : []),
      ],
    }),
    confirmed: (p, when) => ({
      subject: `Rendez-vous confirmé · ${p.clinic}`,
      lines: [
        `Bonjour ${p.name ?? ""},`.trim(),
        `Votre rendez-vous est confirmé : ${p.service}, ${when}. Réf. ${p.reference}.`,
      ],
    }),
    moved: (p, when) => ({
      subject: `Rendez-vous déplacé · ${p.clinic}`,
      lines: [
        `Bonjour ${p.name ?? ""},`.trim(),
        `Votre rendez-vous est déplacé au ${when} (${p.service}). Réf. ${p.reference}.`,
      ],
    }),
    cancelled: (p, when) => ({
      subject: `Rendez-vous annulé · ${p.clinic}`,
      lines: [
        `Bonjour ${p.name ?? ""},`.trim(),
        `Votre rendez-vous du ${when} est annulé. Réf. ${p.reference}.`,
        ...(p.phone ? [`Pour reprendre rendez-vous, appelez le ${p.phone}.`] : []),
      ],
    }),
    reminder: (p, when) => ({
      subject: `Rappel de votre rendez-vous · ${p.clinic}`,
      lines: [
        `Bonjour ${p.name ?? ""},`.trim(),
        `Rappel de votre rendez-vous : ${p.service}, ${when}.`,
        ...(p.phone ? [`Empêchement ? Appelez le ${p.phone}.`] : []),
      ],
    }),
    invite: (p) => ({
      subject: `Votre compte pour le tableau de bord · ${p.clinic}`,
      lines: [
        `${p.inviter ?? "Le cabinet"} a créé votre compte.`,
        `Choisissez votre mot de passe dans les ${p.hours ?? 72} heures : ${p.link}`,
      ],
    }),
    password_reset: (p) => ({
      subject: `Nouveau mot de passe · ${p.clinic}`,
      lines: [`Choisissez un nouveau mot de passe dans les ${p.hours ?? 72} heures : ${p.link}`],
    }),
  },
  ar: {
    booking_received: (p, when) => ({
      subject: `تم استلام موعدك · ${p.clinic}`,
      lines: [
        `مرحبا ${p.name ?? ""}،`.trim(),
        `توصلنا بطلب موعدك: ${p.service}، ${when}. المرجع ${p.reference}.`,
        "سنؤكد الموعد بالهاتف أو واتساب ونذكّرك به قبل يوم.",
        ...(p.manageUrl ? [`لتغيير الموعد أو إلغائه: ${p.manageUrl}`] : []),
      ],
    }),
    confirmed: (p, when) => ({
      subject: `تم تأكيد موعدك · ${p.clinic}`,
      lines: [
        `مرحبا ${p.name ?? ""}،`.trim(),
        `تم تأكيد موعدك: ${p.service}، ${when}. المرجع ${p.reference}.`,
      ],
    }),
    moved: (p, when) => ({
      subject: `تم تغيير موعدك · ${p.clinic}`,
      lines: [
        `مرحبا ${p.name ?? ""}،`.trim(),
        `تم نقل موعدك إلى ${when} (${p.service}). المرجع ${p.reference}.`,
      ],
    }),
    cancelled: (p, when) => ({
      subject: `تم إلغاء موعدك · ${p.clinic}`,
      lines: [
        `مرحبا ${p.name ?? ""}،`.trim(),
        `تم إلغاء موعدك يوم ${when}. المرجع ${p.reference}.`,
        ...(p.phone ? [`لحجز موعد جديد، اتصل بالرقم ${p.phone}.`] : []),
      ],
    }),
    reminder: (p, when) => ({
      subject: `تذكير بموعدك · ${p.clinic}`,
      lines: [
        `مرحبا ${p.name ?? ""}،`.trim(),
        `نذكّرك بموعدك: ${p.service}، ${when}.`,
        ...(p.phone ? [`إذا تعذّر عليك الحضور، اتصل بالرقم ${p.phone}.`] : []),
      ],
    }),
    invite: (p) => ({
      subject: `حسابك في لوحة التحكم · ${p.clinic}`,
      lines: [
        `أنشأ ${p.inviter ?? "العيادة"} حسابك.`,
        `اختر كلمة المرور خلال ${p.hours ?? 72} ساعة: ${p.link}`,
      ],
    }),
    password_reset: (p) => ({
      subject: `كلمة مرور جديدة · ${p.clinic}`,
      lines: [`اختر كلمة مرور جديدة خلال ${p.hours ?? 72} ساعة: ${p.link}`],
    }),
  },
};

export function renderTemplate(
  template: Template,
  locale: Locale,
  payload: TemplatePayload,
): { subject: string; text: string } {
  const when = payload.startsAt ? visitTime(payload.startsAt, locale) : "";
  const { subject, lines } = TEMPLATES[locale][template](payload, when);
  return { subject, text: lines.join("\n") };
}

/** wa.me link with the message pre-filled, for the desk to send in one click. */
export function whatsappLink(phoneE164: string, text: string): string {
  return `https://wa.me/${phoneE164.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
