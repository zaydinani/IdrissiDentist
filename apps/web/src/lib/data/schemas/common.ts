import { z } from "zod";

export const localeSchema = z.enum(["en", "fr", "ar"]);

/** Text stored once per language in seeds and (later) the database. */
export const localizedTextSchema = z.object({ en: z.string(), fr: z.string(), ar: z.string() });
export type LocalizedText = z.infer<typeof localizedTextSchema>;

/** "YYYY-MM-DD" calendar date in the clinic time zone. */
export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");
/** "HH:MM" wall-clock time in the clinic time zone. */
export const clockTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Expected HH:MM");
/** UTC instant, ISO 8601 with Z. */
export const utcInstantSchema = z.iso.datetime({ offset: false });

export const mediaSchema = z.object({
  /** Path without size suffix, e.g. "/images/team/idrissi". Files: <src>-640.webp … -1920.webp. */
  src: z.string().startsWith("/"),
  alt: z.string().min(3),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  ratio: z.enum(["4:5", "3:4", "1:1", "16:9", "4:3"]),
  /** Demo image the buyer must replace. build:release fails while any are left. */
  placeholder: z.boolean(),
  /** Available widths; empty until the photo exists (the slot then shows a tinted frame). */
  widths: z.array(z.union([z.literal(640), z.literal(960), z.literal(1440), z.literal(1920)])),
});
export type Media = z.infer<typeof mediaSchema>;

export const appointmentStatusSchema = z.enum([
  "pending",
  "confirmed",
  "active",
  "completed",
  "cancelled",
  "no_show",
]);
export type AppointmentStatus = z.infer<typeof appointmentStatusSchema>;

export const serviceIdSchema = z.enum([
  "check-ups",
  "cleaning",
  "fillings",
  "children",
  "orthodontics",
  "crowns-implants",
  "emergencies",
]);
export type ServiceId = z.infer<typeof serviceIdSchema>;

export const weekdaySchema = z.number().int().min(0).max(6); // 0 = Sunday
export type Weekday = z.infer<typeof weekdaySchema>;
