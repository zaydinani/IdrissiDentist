import type { SiteContent } from "@/lib/data/content-schema";
import { photoSlot } from "@/lib/data/content-media";
import { book, confirmed, manage } from "./pages/booking";
import { care, treatment } from "./pages/care";
import { contact, faq, thankYou } from "./pages/faq";
import { legal, privacy } from "./pages/legal";
import { clinic, emergencies, firstVisit, team } from "./pages/visit";

const content: SiteContent = {
  care,
  treatment,
  emergencies,
  team,
  firstVisit,
  clinic,
  faq,
  contact,
  thankYou,
  book,
  confirmed,
  manage,
  legal,
  privacy,
  meta: { locale: "en", needsTranslation: false },
  site: {
    title: "Cabinet Dentaire Dr. Idrissi · Tangier",
    description:
      "A small dental clinic in central Tangier. Check-ups, children's care, braces and emergencies, explained before anything starts. Book online.",
  },
  home: {
    title: "Dentist in central Tangier · Dr. Idrissi",
    description:
      "Check-ups, children's care, braces and emergencies in central Tangier. We explain options and cost before anything starts. Book a visit online.",
    hero: {
      eyebrow: "Dental clinic · Tangier · since 2019",
      headline: { before: "A calm visit, ", accent: "explained", after: " from the start." },
      intro:
        "Check-ups, children's care, braces and emergencies in a small clinic where nothing starts until you understand it.",
      watermark: "calm.",
      nextFreeLabel: "Next free day",
      sideEyebrow: "Book in a minute",
      sideTitle: "Pick the day that suits you.",
      trust: "AMO · CNOPS · mutuelles · Darija, FR, AR, EN, ES",
      portrait: photoSlot(
        "/images/home/hero-salma-idrissi",
        "Dr. Salma Idrissi, smiling, in a white coat",
        "4:5",
      ),
    },
    about: {
      eyebrow: "About the clinic",
      lead: "A small clinic",
      middle: " in the heart of Tangier, where ",
      accent: "nothing starts",
      afterAccent: " until you understand it",
      end: " and feels right to you.",
      stats: {
        since: "Caring for families in central Tangier",
        dentists: "Dentists who know you by name",
        languages: "Languages: Darija, French, Arabic, English, Spanish",
        firstVisit: "For a first visit, with time to talk",
        minutesUnit: "min",
      },
    },
    care: {
      headingLines: ["What we", "do."],
      lead: "Six kinds of care, one calm clinic. The cost is explained in person, before we start.",
      allLink: "All treatments",
      checkUps: {
        label: "No. 01 · Check-ups",
        title: "Check-ups",
        text: "A full look, a clean and a clear plan. Usually one visit.",
        photo: photoSlot(
          "/images/home/check-up",
          "Imane talking a patient through her check-up",
          "3:4",
        ),
      },
      fillings: {
        label: "No. 02 · Fillings & root canals",
        figure: "1–3",
        text: "visits to save a tooth",
      },
      orthodontics: {
        label: "No. 03 · Orthodontics",
        title: "Braces & aligners",
        text: "Tuesdays and Thursdays, with Dr. Bennani",
        photo: photoSlot("/images/home/aligners", "A young woman holding a clear aligner", "1:1"),
      },
      crowns: {
        label: "No. 04 · Crowns & implants",
        titleLines: ["Rebuild,", "step by step"],
        text: "Planned together, usually 2 visits",
      },
      children: {
        label: "No. 05 · Children",
        titleLines: ["Little", "smiles"],
        text: "Gentle first visits from age 3",
      },
      emergencies: {
        titleLines: ["Emer-", "gency"],
        text: "Call us: we'll tell you when you can come today",
      },
    },
    firstVisit: {
      headline: { before: "Your first visit, ", accent: "step by step", after: "." },
      intro:
        "Thirty unhurried minutes in three parts. We explain as we go, and every decision stays yours.",
      ticks: ["0 min", "10", "20", "30 min"],
      timeBarLabel: "A first visit takes about 30 minutes: 10 to talk, 10 to look, 10 to plan.",
      steps: [
        {
          title: "Talk",
          minutes: "10 min",
          text: "Before the chair, we sit and listen: what hurts, what worries you, how much detail you want to hear.",
        },
        {
          title: "Look",
          minutes: "10 min",
          text: "A careful check, and an X-ray only if it's needed. We show you what we see, on screen.",
        },
        {
          title: "Plan",
          minutes: "10 min",
          text: "The options, the number of visits and the cost, in plain words. Take it home and decide when you're ready.",
        },
      ],
      cta: "Book a first visit",
      nervous:
        "Nervous? Say so in your booking note. We'll plan extra time and agree a simple signal to pause.",
    },
    beforeAfter: {
      eyebrow: "Before & after",
      headline: { before: "What a few visits ", accent: "can", after: " change" },
      intro:
        "Drag the handle to compare. Shared with each patient's written consent. Results vary from one patient to another.",
      before: "Before",
      after: "After",
      handle: "Compare before and after",
      withConsent: "with consent",
      demoImages: "Demo images, not patient results",
    },
    team: {
      headline: { before: "The people who'll ", accent: "look after", after: " you" },
      cta: "Meet the team",
      listLabel: "Choose a person to read about",
      languagesLabel: "Languages",
      daysLabel: "At the clinic",
      bookWith: "Book with",
      spoken: { darija: "Darija", fr: "French", ar: "Arabic", en: "English", es: "Spanish" },
    },
    testimonials: {
      headline: { before: "In our patients' ", accent: "words", after: "" },
    },
    plans: {
      headline: { before: "Clear plans, ", accent: "no surprises", after: "" },
      insuranceTitle: "Insurance & payment",
      insuranceText:
        "Every treatment starts with a plan in plain words, including the cost, before anything begins.",
      points: [
        "AMO/CNSS, CNOPS and most private mutuelles",
        "We fill in your reimbursement forms with you",
        "Pay at the clinic, cash or card",
        "Cancel online up to 24 hours before",
      ],
      durationsCaption: "How long things take",
      columns: ["Treatment", "Visit", "Visits"],
      rows: [
        { label: "First visit & check-up", visit: "30 min", visits: "1" },
        { label: "Cleaning", visit: "40 min", visits: "1" },
        { label: "Filling", visit: "30–60 min", visits: "1" },
        { label: "Root canal", visit: "60 min", visits: "2–3" },
        { label: "Crown", visit: "60 min", visits: "2" },
        { label: "Clear aligners", visit: "20 min checks", visits: "12–18 mo" },
      ],
      note: "No price list online: every mouth is different, so we explain the cost in person before anything starts.",
    },
    visit: {
      eyebrow: "Visit us",
      floor: "first floor",
      today: "Today",
      sundayNote: "Closed",
      access: "Paid parking 2 min away · taxis stop at the door",
      directions: "Get directions",
      photo: photoSlot(
        "/images/home/waiting-room",
        "The waiting area: a grey sofa under framed tooth drawings",
        "4:5",
      ),
    },
    booking: {
      eyebrow: "Book a visit",
      live: "Live",
      headline: { before: "Choose a time that ", accent: "suits", after: " you" },
      reasonLabel: "What is it for?",
      reasons: [
        { id: "check-ups", label: "Check-up" },
        { id: "cleaning", label: "Cleaning" },
        { id: "children", label: "Children" },
        { id: "orthodontics", label: "Orthodontics" },
        { id: "emergencies", label: "Toothache" },
      ],
      nextLabel: "Next free times",
      none: "No free times online in the next 8 weeks. Please call us.",
      urgentTitle: "In pain? Don't wait for a slot.",
      urgentText: "Call us now. We'll tell you when you can come in.",
      callPrefix: "Call",
      ctaPrefix: "Book",
      ctaFallback: "Open the calendar",
      note: "No payment online · cancel online up to 24 hours before",
      calendarLink: "See the full calendar",
    },
    faq: {
      headline: { before: "Good ", accent: "questions", after: "" },
      intro: "The ones we hear most at the desk.",
      allLink: "All questions",
      items: [
        {
          id: "insurance",
          question: "Do you take my insurance?",
          answer:
            "Yes. We accept AMO/CNSS, CNOPS and most private mutuelles, and we fill in your reimbursement forms with you.",
        },
        {
          id: "cost",
          question: "How much will my visit cost?",
          answer:
            "It depends on what you need. We explain the options and the cost before any treatment, and you pay at the clinic.",
        },
        {
          id: "first-visit",
          question: "How long is a first visit?",
          answer:
            "About 30 minutes: we talk, take a careful look, and explain the plan in plain words.",
        },
        {
          id: "children",
          question: "From what age can children come?",
          answer:
            "From age 3, or earlier if something worries you. First visits are short and gentle.",
        },
      ],
    },
  },
};

export default content;
