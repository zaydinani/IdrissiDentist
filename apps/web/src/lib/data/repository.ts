import type { Locale } from "@/brand.config";
import type {
  Appointment,
  BeforeAfterCase,
  BookingInput,
  Closure,
  ContactInput,
  DataRequestInput,
  DayAvailability,
  Practitioner,
  Service,
  ServiceId,
  Slot,
  Testimonial,
  WeeklyHours,
} from "./schemas";

/**
 * The only door between UI and data. Pages and components call getRepository() and
 * never import seeds, JSON or a database client. demoRepo implements it today; an
 * apiRepo (apps/api) implements the same contract later.
 */

export type BookingFailure = "slotTaken" | "outOfWindow" | "notBookable" | "unknownPractitioner";

export type BookingResult =
  | { ok: true; appointment: AppointmentView }
  | { ok: false; reason: BookingFailure; alternatives: Slot[] };

export type ChangeFailure = "notFound" | "tooLate" | "alreadyCancelled" | "past" | "slotTaken";
export type ChangeResult =
  { ok: true; appointment: AppointmentView } | { ok: false; reason: ChangeFailure };

export type SubmitResult = { ok: true; reference: string } | { ok: false; reason: "failed" };

export interface AppointmentView {
  appointment: Appointment;
  serviceName: string;
  practitionerName: string;
  /** upcoming: can still be managed; locked: inside the cancel cutoff, call the clinic. */
  state: "upcoming" | "locked" | "cancelled" | "past";
}

export interface NextFreeDay {
  date: string;
  freeSlots: number;
  firstSlot: Slot;
}

export interface OpenState {
  isOpenNow: boolean;
  /** Today's closing "HH:MM" when open. */
  closesAt?: string;
  /** Next opening, when closed: clinic date + "HH:MM". */
  opensAt?: { date: string; time: string };
  todayRanges: { start: string; end: string }[];
}

/** The switches and booking rules staff can change (brand.config in the demo, Settings with the API). */
export interface SiteSettings {
  showBeforeAfter: boolean;
  showTestimonials: boolean;
  bookingWindowWeeks: number;
  cutoffHours: number;
}

export interface Repository {
  getSiteSettings(): Promise<SiteSettings>;
  getServices(locale: Locale): Promise<Service[]>;
  getService(locale: Locale, id: ServiceId): Promise<Service | null>;
  /** Bookable practitioners only. */
  getPractitioners(locale: Locale): Promise<Practitioner[]>;
  /** Everyone at the clinic, including assistant and reception. */
  getTeam(locale: Locale): Promise<Practitioner[]>;
  getOpeningHours(): Promise<WeeklyHours>;
  getClosures(range: { from: string; to: string }, locale: Locale): Promise<Closure[]>;
  getOpenState(): Promise<OpenState>;

  getMonthAvailability(input: {
    serviceId: ServiceId;
    practitionerId: string;
    month: string;
  }): Promise<DayAvailability[]>;
  getSlots(input: {
    serviceId: ServiceId;
    practitionerId: string;
    date: string;
    /** Include times nobody can take, flagged `taken` (booking calendar only). */
    includeTaken?: boolean;
  }): Promise<Slot[]>;
  getNextFreeDays(input: {
    count: number;
    serviceId?: ServiceId;
    practitionerId?: string;
  }): Promise<NextFreeDay[]>;

  createBooking(input: BookingInput, locale: Locale): Promise<BookingResult>;
  getAppointmentByToken(token: string, locale: Locale): Promise<AppointmentView | null>;
  cancelByToken(token: string, reason: string | undefined, locale: Locale): Promise<ChangeResult>;
  rescheduleByToken(token: string, startsAt: string, locale: Locale): Promise<ChangeResult>;

  createMessage(input: ContactInput): Promise<SubmitResult>;
  createDataRequest(input: DataRequestInput): Promise<SubmitResult>;

  getTestimonials(locale: Locale): Promise<Testimonial[]>;
  getBeforeAfter(locale: Locale): Promise<BeforeAfterCase[]>;
}
