import { z } from "zod";
import {
  appointmentStatusSchema,
  clockTimeSchema,
  isoDateSchema,
  localeSchema,
  mediaSchema,
  serviceIdSchema,
  utcInstantSchema,
  weekdaySchema,
} from "./common";

export const timeRangeSchema = z.object({ start: clockTimeSchema, end: clockTimeSchema });
export type TimeRange = z.infer<typeof timeRangeSchema>;

/** Opening hours per weekday (0 = Sunday). Empty array = closed. */
export const weeklyHoursSchema = z.record(
  z.enum(["0", "1", "2", "3", "4", "5", "6"]),
  z.array(timeRangeSchema),
);
export type WeeklyHours = z.infer<typeof weeklyHoursSchema>;

export const closureSchema = z.object({
  date: isoDateSchema,
  /** Whole day when absent. */
  range: timeRangeSchema.optional(),
  practitionerId: z.string().optional(),
  reason: z.string(),
});
export type Closure = z.infer<typeof closureSchema>;

export const serviceSchema = z.object({
  id: serviceIdSchema,
  name: z.string(),
  summary: z.string(),
  durationMinutes: z.number().int().positive(),
  typicalVisits: z.string(),
  practitionerIds: z.array(z.string()),
  /** Emergencies are never booked online: the patient calls. */
  bookableOnline: z.boolean(),
  order: z.number().int(),
});
export type Service = z.infer<typeof serviceSchema>;

export const practitionerSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.string(),
  bio: z.string(),
  languages: z.array(z.string()),
  workDays: z.array(weekdaySchema),
  bookable: z.boolean(),
  photo: mediaSchema,
  placeholder: z.boolean(),
});
export type Practitioner = z.infer<typeof practitionerSchema>;

export const appointmentSchema = z.object({
  id: z.string(),
  token: z.string(),
  /** Short reference shown to people and read over the phone, e.g. IDR-2612-0418. Not a secret. */
  reference: z.string(),
  serviceId: serviceIdSchema,
  practitionerId: z.string(),
  startsAt: utcInstantSchema,
  endsAt: utcInstantSchema,
  status: appointmentStatusSchema,
  patient: z.object({
    fullName: z.string(),
    phone: z.string(),
    email: z.string().optional(),
    childFirstName: z.string().optional(),
  }),
  note: z.string().optional(),
  reminderLocale: localeSchema,
  consentAt: utcInstantSchema,
  createdAt: utcInstantSchema,
});
export type Appointment = z.infer<typeof appointmentSchema>;

export const testimonialSchema = z.object({
  id: z.string(),
  quote: z.string(),
  author: z.string(),
  context: z.string().optional(),
  placeholder: z.boolean(),
});
export type Testimonial = z.infer<typeof testimonialSchema>;

export const beforeAfterSchema = z.object({
  id: z.string(),
  treatment: z.string(),
  visits: z.string(),
  before: mediaSchema,
  after: mediaSchema,
  placeholder: z.boolean(),
});
export type BeforeAfterCase = z.infer<typeof beforeAfterSchema>;

export const dayStatusSchema = z.enum(["free", "full", "closed", "past", "outOfWindow"]);
export type DayStatus = z.infer<typeof dayStatusSchema>;

export const dayAvailabilitySchema = z.object({
  date: isoDateSchema,
  status: dayStatusSchema,
  freeSlots: z.number().int().min(0),
});
export type DayAvailability = z.infer<typeof dayAvailabilitySchema>;

export const slotSchema = z.object({
  startsAt: utcInstantSchema,
  endsAt: utcInstantSchema,
  /** Local "HH:MM" for display and grouping. */
  time: clockTimeSchema,
  period: z.enum(["morning", "afternoon"]),
  practitionerIds: z.array(z.string()),
  /** Only present when asked for: nobody is free at this time. */
  taken: z.boolean().optional(),
});
export type Slot = z.infer<typeof slotSchema>;
