import { z } from "zod";
import { headlineSchema } from "./content-headline";
import { mediaSchema, serviceIdSchema } from "./schemas/common";

/**
 * Copy for the inner pages (everything except home). Shape only: the words live in
 * content/<locale>. Live facts (hours, people, free times, durations, prices never)
 * come from the repository, so they are not duplicated here.
 */

const text = z.string().min(1);
export const pageMetaSchema = z.object({
  title: z.string().max(60),
  description: z.string().max(155),
});
const titled = z.object({ title: text, text });
const labelled = z.object({ label: text, text });
const faqItemSchema = z.object({
  /** Anchor for deep links (/faq#id). Lowercase words joined by dashes. */
  id: z.string().regex(/^[a-z0-9-]+$/),
  question: text,
  answer: text,
});
export type FaqItem = z.infer<typeof faqItemSchema>;

const ctaBandSchema = z.object({ headline: headlineSchema, text: z.string() });

// ---- Care -----------------------------------------------------------------------

export const careCategorySchema = z.enum([
  "everyday",
  "children",
  "straightening",
  "rebuilding",
  "urgent",
]);
export type CareCategory = z.infer<typeof careCategorySchema>;
export const treatmentSlugSchema = z.enum([
  "check-ups",
  "fillings",
  "children",
  "orthodontics",
  "crowns-implants",
]);
export type TreatmentSlug = z.infer<typeof treatmentSlugSchema>;

const careSchema = z.object({
  meta: pageMetaSchema,
  headline: headlineSchema,
  sideHeadline: headlineSchema,
  sideText: text,
  filterLabel: text,
  filters: z.record(careCategorySchema, text),
  all: text,
  /** ICU plural, e.g. "{count, plural, one {# treatment} other {# treatments}}". */
  count: text,
  viewTreatment: text,
  bookThis: text,
  emergency: z.object({ name: text, text, whatToDo: text }),
  promise: z.object({ eyebrow: text, items: z.array(titled).length(3) }),
  cta: ctaBandSchema.extend({ book: text, ask: text }),
});

const treatmentSchema = z.object({
  meta: pageMetaSchema,
  /** Category shown on /care and above the headline. */
  category: careCategorySchema,
  categoryLabel: text,
  /** Short name on cards ("Check-ups & cleaning"). */
  name: text,
  headline: headlineSchema,
  intro: text,
  /** Plain one-liner on /care. */
  summary: text,
  /** Chips: visits, duration, rhythm. The dentist is added from the repository. */
  facts: z.array(text).min(1).max(4),
  /** Small tags on /care. */
  tags: z.array(text).max(5),
  photo: mediaSchema,
  whatItIs: z.object({ lead: headlineSchema, body: text }),
  steps: z.object({
    headline: headlineSchema,
    total: text,
    items: z
      .array(z.object({ minutes: z.number().int().positive(), label: text, title: text, text }))
      .min(2)
      .max(6),
  }),
  /** "Does it hurt? / How often? / Insurance?" band. */
  answers: z.array(z.object({ label: text, title: text, text })).length(3),
  durations: z.array(z.object({ label: text, visit: text, visits: text })).min(1),
  faq: z.object({ headline: headlineSchema, items: z.array(faqItemSchema).min(2) }),
  /** Practitioner shown in "Who does it" and pre-selected in the booking band. */
  dentistId: z.string(),
  /** Service booked from the band at the bottom. */
  bookService: serviceIdSchema.exclude(["emergencies"]),
  oftenNext: z.array(treatmentSlugSchema).length(3),
  /** Main button in the hero ("Book a check-up"). */
  book: text,
  band: ctaBandSchema,
});
export type TreatmentContent = z.infer<typeof treatmentSchema>;

const treatmentPageSchema = z.object({
  whatItIs: text,
  whoDoesIt: text,
  meetTeam: text,
  oftenNext: headlineSchema,
  allTreatments: text,
  durationsCaption: text,
  durationColumns: z.tuple([text, text, text]),
  fullCalendar: text,
  noTimes: text,
  items: z.record(treatmentSlugSchema, treatmentSchema),
});

// ---- Emergencies ----------------------------------------------------------------

const emergenciesSchema = z.object({
  meta: pageMetaSchema,
  headline: headlineSchema,
  intro: text,
  callLabel: text,
  whatsapp: text,
  redFlag: z.object({ lead: text, text }),
  picker: z.object({
    headline: headlineSchema,
    intro: text,
    label: text,
    avoid: text,
    scenarios: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z-]+$/),
          label: text,
          title: text,
          urgency: text,
          steps: z.array(text).min(2).max(6),
          avoid: text,
        }),
      )
      .length(6),
    then: z.object({ eyebrow: text, title: text, text }),
    disclaimer: text,
  }),
  hours: z.object({ eyebrow: text, headline: headlineSchema, text, night: labelled }),
});

// ---- Team -----------------------------------------------------------------------

const teamSchema = z.object({
  meta: pageMetaSchema,
  headline: headlineSchema,
  intro: text,
  /** Long profiles for the two dentists, keyed by practitioner id. */
  profiles: z.record(
    z.string(),
    z.object({
      eyebrow: text,
      quote: text,
      bio: text,
      trainedAt: text,
      photo: mediaSchema,
    }),
  ),
  labels: z.object({ speaks: text, atClinic: text, trainedAt: text, bookWith: text }),
  desk: z.object({ headline: headlineSchema, intro: text, bios: z.record(z.string(), text) }),
  together: z.object({ eyebrow: text, headline: headlineSchema, items: z.array(titled).length(3) }),
  cta: ctaBandSchema.extend({ firstAvailable: text }),
});

// ---- First visit ----------------------------------------------------------------

const firstVisitSchema = z.object({
  meta: pageMetaSchema,
  headline: headlineSchema,
  intro: text,
  book: text,
  call: text,
  badge: z.object({ value: text, label: text }),
  bring: z.object({
    eyebrow: text,
    headline: headlineSchema,
    text,
    items: z.array(titled).length(4),
  }),
  timeline: z.object({
    headline: headlineSchema,
    note: text,
    items: z.array(z.object({ time: text, title: text, text })).min(3),
  }),
  nervous: z.object({ headline: headlineSchema, text, items: z.array(titled).length(3) }),
  children: z.object({ eyebrow: text, title: text, text, link: text, photo: mediaSchema }),
  leaveWith: z.object({ eyebrow: text, title: text, items: z.array(text).min(2) }),
  cta: ctaBandSchema.extend({ book: text, whatsapp: text }),
});

// ---- Clinic ---------------------------------------------------------------------

const clinicSchema = z.object({
  meta: pageMetaSchema,
  headline: headlineSchema,
  findUs: text,
  floor: text,
  photos: z.array(mediaSchema).length(4),
  inside: z.object({
    eyebrow: text,
    items: z
      .array(z.object({ value: text, title: text, text, accent: z.boolean().optional() }))
      .length(4),
  }),
  gettingHere: z.object({
    headline: headlineSchema,
    rows: z.array(labelled).min(2),
    openMap: text,
    sendAddress: text,
    /** Prefilled WhatsApp text; {address} is replaced. */
    sendAddressMessage: text,
    map: mediaSchema,
  }),
  hours: z.object({
    eyebrow: text,
    headline: headlineSchema,
    text,
    /** Value on closed days in the week table ("Closed · emergencies by phone"). */
    closedDay: text,
    closureLabel: text,
    /** "{date}" and "{reason}" are replaced with the next closure from the repository. */
    closureText: text,
    closureNote: text,
    noClosure: text,
  }),
  cta: ctaBandSchema,
});

// ---- FAQ ------------------------------------------------------------------------

const faqSchema = z.object({
  meta: pageMetaSchema,
  headline: headlineSchema,
  intro: text,
  searchLabel: text,
  searchPlaceholder: text,
  all: text,
  categoriesLabel: text,
  /** "{query}" is replaced. */
  empty: text,
  emptyAction: text,
  groups: z
    .array(
      z.object({
        id: z.string().regex(/^[a-z-]+$/),
        label: text,
        items: z.array(faqItemSchema).min(1),
      }),
    )
    .min(1),
  cta: ctaBandSchema.extend({ whatsapp: text, contact: text }),
});

// ---- Contact ----------------------------------------------------------------------

const contactSchema = z.object({
  meta: pageMetaSchema,
  headline: headlineSchema,
  /** "{link}" is replaced with the booking link. */
  intro: text,
  introLink: text,
  channels: z.object({
    call: labelled,
    whatsapp: z.object({ label: text, title: text, text }),
    email: labelled,
    visit: z.object({ label: text, text, directions: text }),
  }),
  form: z.object({
    title: text,
    required: text,
    fullName: text,
    fullNamePlaceholder: text,
    phone: text,
    phonePlaceholder: text,
    email: text,
    emailHint: text,
    emailPlaceholder: text,
    topic: text,
    topics: z.object({
      question: text,
      appointment: text,
      insurance: text,
      children: text,
      other: text,
    }),
    message: text,
    messagePlaceholder: text,
    consent: text,
    consentLink: text,
    submit: text,
    sending: text,
    replyNote: text,
  }),
  pain: z.object({ eyebrow: text, title: text, text }),
  hoursTitle: text,
  map: mediaSchema,
});

const thankYouSchema = z.object({
  meta: pageMetaSchema,
  eyebrow: text,
  headline: headlineSchema,
  text,
  home: text,
  book: text,
  whileYouWait: text,
  links: z.object({ faq: text, firstVisit: text, findUs: text }),
  pain: text,
  callUs: text,
});

// ---- Booking ----------------------------------------------------------------------

const bookSchema = z.object({
  meta: pageMetaSchema,
  headline: headlineSchema,
  side: text,
  steps: z.tuple([text, text, text, text, text, text]),
  /** Accessible name of the step bar. */
  stepsLabel: text,
  /** "Step {current} of {total}". */
  stepOf: text,
  continue: text,
  back: text,
  edit: text,
  treatment: z.object({
    title: text,
    options: z.array(z.object({ id: serviceIdSchema, label: text, detail: text })).length(7),
    emergencyTitle: text,
    emergencyText: text,
  }),
  dentist: z.object({
    title: text,
    firstAvailable: text,
    firstAvailableDetail: text,
    /** "{days}" is replaced, e.g. "Tue & Thu". */
    worksOn: text,
    orthoNote: text,
  }),
  day: z.object({
    title: text,
    previous: text,
    next: text,
    legend: z.object({ free: text, full: text, closed: text, today: text }),
    todayNote: text,
    windowNote: text,
    loadError: text,
    retry: text,
  }),
  time: z.object({
    title: text,
    morning: text,
    afternoon: text,
    taken: text,
    none: text,
    saturdayNote: text,
    loadError: text,
  }),
  details: z.object({
    title: text,
    fullName: text,
    phone: text,
    phoneHint: text,
    email: text,
    emailHint: text,
    forChild: text,
    childName: text,
    note: text,
    noteHint: text,
    /** "{count} / {max}". */
    noteCounter: text,
    reminder: text,
    consent: text,
    consentLink: text,
  }),
  review: z.object({
    title: text,
    rows: z.object({
      treatment: text,
      dentist: text,
      when: text,
      name: text,
      phone: text,
      note: text,
    }),
    confirm: text,
    confirming: text,
    slotTaken: text,
    chooseAnother: text,
    failed: text,
  }),
  summary: z.object({
    title: text,
    treatment: text,
    dentist: text,
    day: text,
    time: text,
    empty: text,
  }),
  reassurance: z.array(text).length(3),
});

const confirmedSchema = z.object({
  meta: pageMetaSchema,
  eyebrow: text,
  /** "See you " + weekday (italic clay) + ".". */
  before: text,
  after: text,
  text,
  where: text,
  reference: text,
  addToCalendar: text,
  directions: text,
  change: text,
  bring: z.object({ title: text, items: z.array(text).min(2) }),
  arrive: text,
  firstVisitLink: text,
  missing: z.object({ title: text, text, book: text }),
});

const manageSchema = z.object({
  meta: pageMetaSchema,
  eyebrow: text,
  /** "Hello, " + first name (italic clay) + ".". */
  hello: text,
  helloAfter: text,
  /** Short label before the booking reference on the card, e.g. "Ref.". */
  reference: text,
  footnote: text,
  upcoming: z.object({ title: text, text, reschedule: text, cancel: text }),
  reschedulePanel: z.object({ title: text, text, fullCalendar: text, confirm: text, none: text }),
  cancelPanel: z.object({ title: text, reason: text, reasonHint: text, confirm: text, keep: text }),
  rescheduled: z.object({ title: text, text }),
  cancelled: z.object({ title: text, text, book: text }),
  locked: z.object({ title: text, text }),
  past: z.object({ title: text, text, book: text }),
  invalid: z.object({ title: text, text, home: text }),
  failed: text,
  with: text,
  minutes: text,
});

// ---- Legal and privacy --------------------------------------------------------------

const legalSchema = z.object({
  meta: pageMetaSchema,
  headline: headlineSchema,
  updated: text,
  notice: labelled,
  tocLabel: text,
  privacyLink: text,
  notice01: z.object({ title: text, rows: z.array(labelled).min(3), note: text }),
  terms: z.object({ title: text, intro: text, items: z.array(text).min(2) }),
  booking: z.object({
    title: text,
    cards: z.array(z.object({ value: text, text })).length(4),
    note: text,
  }),
  accessibility: z.object({ title: text, text, note: text }),
});

const privacySchema = z.object({
  meta: pageMetaSchema,
  headline: headlineSchema,
  side: text,
  notice: labelled,
  cards: z.array(titled).length(6),
  cookies: z.object({
    title: text,
    change: text,
    columns: z.tuple([text, text, text, text]),
    rows: z
      .array(
        z.object({
          id: z.enum(["essential", "preferences", "statistics"]),
          type: text,
          purpose: text,
          duration: text,
        }),
      )
      .length(3),
    note: text,
    alwaysOn: text,
  }),
  request: z.object({
    eyebrow: text,
    headline: headlineSchema,
    text,
    kindLabel: text,
    kinds: z.object({ access: text, correction: text, deletion: text, objection: text }),
    fullName: text,
    phone: text,
    email: text,
    emailHint: text,
    details: text,
    detailsHint: text,
    detailsPlaceholder: text,
    consent: text,
    submit: text,
    sending: text,
    successTitle: text,
    /** "{reference}" is replaced. */
    successText: text,
  }),
});

export const pagesSchema = z.object({
  care: careSchema,
  treatment: treatmentPageSchema,
  emergencies: emergenciesSchema,
  team: teamSchema,
  firstVisit: firstVisitSchema,
  clinic: clinicSchema,
  faq: faqSchema,
  contact: contactSchema,
  thankYou: thankYouSchema,
  book: bookSchema,
  confirmed: confirmedSchema,
  manage: manageSchema,
  legal: legalSchema,
  privacy: privacySchema,
});
export type PagesContent = z.infer<typeof pagesSchema>;
