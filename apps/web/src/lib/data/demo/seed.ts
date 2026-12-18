/**
 * Demo seed for the fictional Cabinet Dentaire Dr. Idrissi. Every person, photo and
 * quote is invented and marked placeholder: true; build:release fails until replaced.
 */
import type { LocalizedText, Media, ServiceId, Weekday, WeeklyHours } from "../schemas";
import { untranslated } from "./localize";

export interface SeedService {
  id: ServiceId;
  name: LocalizedText;
  summary: LocalizedText;
  typicalVisits: LocalizedText;
  durationMinutes: number;
  practitionerIds: string[];
  bookableOnline: boolean;
  order: number;
}

export interface SeedPerson {
  id: string;
  name: string;
  role: LocalizedText;
  bio: LocalizedText;
  languages: string[];
  workDays: Weekday[];
  bookable: boolean;
  photo: Media;
  placeholder: boolean;
}

const placeholderPhoto = (slug: string, alt: string, ratio: Media["ratio"] = "3:4"): Media => {
  const sizes: Record<Media["ratio"], [number, number]> = {
    "4:5": [1440, 1800],
    "3:4": [1440, 1920],
    "1:1": [1440, 1440],
    "16:9": [1920, 1080],
    "4:3": [1440, 1080],
  };
  const [width, height] = sizes[ratio];
  return { src: `/images/${slug}`, alt, width, height, ratio, placeholder: true, widths: [] };
};

export const seedHours: WeeklyHours = {
  "0": [],
  "1": [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  "2": [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  "3": [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  "4": [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  "5": [
    { start: "09:00", end: "13:00" },
    { start: "15:00", end: "19:00" },
  ],
  "6": [{ start: "09:00", end: "13:00" }],
};

/** Fixed-date Moroccan public holidays (religious holidays move each year and are added from the dashboard). */
export const seedFixedHolidays: { monthDay: string; reason: LocalizedText }[] = [
  { monthDay: "01-01", reason: untranslated("New Year's Day") },
  { monthDay: "01-11", reason: untranslated("Independence Manifesto Day") },
  { monthDay: "01-14", reason: untranslated("Amazigh New Year") },
  { monthDay: "05-01", reason: untranslated("Labour Day") },
  { monthDay: "07-30", reason: untranslated("Throne Day") },
  { monthDay: "08-14", reason: untranslated("Oued Ed-Dahab Day") },
  { monthDay: "08-20", reason: untranslated("Revolution of the King and the People") },
  { monthDay: "08-21", reason: untranslated("Youth Day") },
  { monthDay: "11-06", reason: untranslated("Green March") },
  { monthDay: "11-18", reason: untranslated("Independence Day") },
];

export const seedPeople: SeedPerson[] = [
  {
    id: "salma-idrissi",
    name: "Dr. Salma Idrissi",
    role: untranslated("General dentist · Founder"),
    bio: untranslated(
      "Dr. Idrissi opened the clinic in 2019. She is known for explaining every step before she starts, and for her patience with nervous patients and children.",
    ),
    languages: ["darija", "fr", "ar", "es"],
    workDays: [1, 2, 3, 4, 5, 6],
    bookable: true,
    photo: placeholderPhoto("team/salma-idrissi", "Dr. Salma Idrissi in the treatment room"),
    placeholder: true,
  },
  {
    id: "youssef-bennani",
    name: "Dr. Youssef Bennani",
    role: untranslated("Orthodontist"),
    bio: untranslated(
      "Dr. Bennani looks after braces and clear aligners for teenagers and adults. He plans each treatment with you, visit by visit.",
    ),
    languages: ["darija", "fr", "ar", "en"],
    workDays: [2, 4],
    bookable: true,
    photo: placeholderPhoto("team/youssef-bennani", "Dr. Youssef Bennani at the clinic"),
    placeholder: true,
  },
  {
    id: "imane",
    name: "Imane",
    role: untranslated("Dental assistant"),
    bio: untranslated(
      "Imane prepares the room, stays with you during treatment and explains aftercare.",
    ),
    languages: ["darija", "fr", "ar"],
    workDays: [1, 2, 3, 4, 5, 6],
    bookable: false,
    photo: placeholderPhoto("team/imane", "Imane, dental assistant"),
    placeholder: true,
  },
  {
    id: "khadija",
    name: "Khadija",
    role: untranslated("Reception"),
    bio: untranslated("Khadija welcomes you, plans your visits and helps with insurance forms."),
    languages: ["darija", "fr", "ar", "es"],
    workDays: [1, 2, 3, 4, 5, 6],
    bookable: false,
    photo: placeholderPhoto("team/khadija", "Khadija at the reception desk"),
    placeholder: true,
  },
];

export const seedServices: SeedService[] = [
  {
    id: "check-ups",
    name: untranslated("Check-ups & cleaning"),
    summary: untranslated("A full look, a clean and a clear plan."),
    typicalVisits: untranslated("Usually one visit"),
    durationMinutes: 30,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: true,
    order: 1,
  },
  {
    id: "cleaning",
    name: untranslated("Cleaning"),
    summary: untranslated("Tartar removed and teeth polished, so your brushing can keep up."),
    typicalVisits: untranslated("Usually one visit"),
    durationMinutes: 40,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: true,
    order: 2,
  },
  {
    id: "fillings",
    name: untranslated("Fillings & root canals"),
    summary: untranslated("Repair a tooth and keep it, explained step by step."),
    typicalVisits: untranslated("1–3 visits"),
    durationMinutes: 60,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: true,
    order: 3,
  },
  {
    id: "orthodontics",
    name: untranslated("Braces & aligners"),
    summary: untranslated("Straighter teeth for teenagers and adults, planned together."),
    typicalVisits: untranslated("Check-ups every 4–8 weeks, 12–18 months"),
    durationMinutes: 30,
    practitionerIds: ["youssef-bennani"],
    bookableOnline: true,
    order: 4,
  },
  {
    id: "crowns-implants",
    name: untranslated("Crowns, bridges & implants"),
    summary: untranslated("Rebuild a damaged or missing tooth, step by step."),
    typicalVisits: untranslated("Usually 2 visits for a crown"),
    durationMinutes: 60,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: true,
    order: 5,
  },
  {
    id: "children",
    name: untranslated("Children's care"),
    summary: untranslated("Gentle first visits from age 3, with a parent in the room."),
    typicalVisits: untranslated("Usually one visit"),
    durationMinutes: 30,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: true,
    order: 6,
  },
  {
    id: "emergencies",
    name: untranslated("Emergencies"),
    summary: untranslated("Toothache or a broken tooth: call us and we tell you when to come."),
    typicalVisits: untranslated("Call the clinic"),
    durationMinutes: 30,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: false,
    order: 7,
  },
];

export const seedTestimonials = [
  {
    id: "meryem",
    quote: untranslated(
      "I was scared of the dentist for years. Dr. Idrissi explained every step before she started and checked on me the whole time.",
    ),
    author: "Meryem B.",
    context: undefined,
    placeholder: true,
  },
  {
    id: "anas",
    quote: untranslated(
      "My son cried on his first visit. Now he asks when he can go back. They are so patient with children.",
    ),
    author: "Anas E.",
    context: untranslated("parent"),
    placeholder: true,
  },
  {
    id: "fatima",
    quote: untranslated(
      "I booked from abroad before my summer trip. They planned my visits around my dates, and everything was ready when I arrived.",
    ),
    author: "Fatima Z.",
    context: undefined,
    placeholder: true,
  },
];

export const seedBeforeAfter = [
  {
    id: "front-crown",
    treatment: untranslated("Crown on a front tooth"),
    visits: untranslated("2 visits"),
    before: placeholderPhoto(
      "before-after/front-crown-before",
      "Front tooth before the crown",
      "4:3",
    ),
    after: placeholderPhoto("before-after/front-crown-after", "Front tooth after the crown", "4:3"),
    placeholder: true,
  },
  {
    id: "clear-aligners",
    treatment: untranslated("Clear aligners"),
    visits: untranslated("14 months"),
    before: placeholderPhoto("before-after/aligners-before", "Teeth before clear aligners", "4:3"),
    after: placeholderPhoto("before-after/aligners-after", "Teeth after clear aligners", "4:3"),
    placeholder: true,
  },
];
