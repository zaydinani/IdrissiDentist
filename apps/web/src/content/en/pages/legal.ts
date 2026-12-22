import type { PagesContent } from "@/lib/data/content-pages";

export const legal: PagesContent["legal"] = {
  meta: {
    title: "Legal notice & terms · Cabinet Dentaire Dr. Idrissi",
    description:
      "Legal notice, terms of use, booking terms and accessibility statement for the website of Cabinet Dentaire Dr. Idrissi, Tangier.",
  },
  headline: { before: "Legal notice\n& ", accent: "terms", after: "" },
  updated: "Last updated: 1 December 2026",
  notice: {
    label: "Template text.",
    text: "Every clinic detail on this page must be checked, and the whole page reviewed by a lawyer in Morocco before the site goes live.",
  },
  tocLabel: "On this page",
  privacyLink: "Privacy & cookies",
  notice01: {
    title: "Legal notice",
    rows: [
      { label: "Practice", text: "Cabinet Dentaire Dr. Salma Idrissi" },
      {
        label: "Address",
        text: "Immeuble Al Andalous, 48 Boulevard Pasteur, 1st floor, 90000 Tangier, Morocco",
      },
      {
        label: "Professional registration",
        text: "Ordre National des Médecins Dentistes, no. 2147",
      },
      {
        label: "Business identifiers",
        text: "ICE 002847315000062 · IF 40215837 · Patente 50417286",
      },
      { label: "Publication director", text: "Dr. Salma Idrissi" },
      { label: "Contact", text: "+212 5 39 94 27 18 · contact@cabinet-idrissi.ma" },
      {
        label: "Hosting",
        text: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States",
      },
    ],
    note: "This website gives general information about the practice and lets patients book appointments. In line with the dentists' code of ethics, it contains no advertising and no prices.",
  },
  terms: {
    title: "Terms of use",
    intro: "By using this website, you accept these terms.",
    items: [
      "The information on this site is general. It is not a diagnosis and does not replace a consultation.",
      "Texts, photos and the logo belong to Cabinet Dentaire Dr. Salma Idrissi. Please don't copy them without permission.",
      "We try to keep the site accurate and available, but can't guarantee it is always error-free.",
      "Links to other websites are given for convenience. We are not responsible for their content.",
      "These terms follow Moroccan law. The courts of Tangier are competent.",
    ],
  },
  booking: {
    title: "Booking terms",
    cards: [
      {
        value: "24 h",
        text: "Cancel or change online until 24 hours before. After that, please call.",
      },
      { value: "8 weeks", text: "You can book up to 8 weeks ahead." },
      {
        value: "No payment online",
        text: "You pay at the clinic, after the cost has been explained.",
      },
      {
        value: "15 min",
        text: "If you're more than 15 minutes late, we may need to move your visit.",
      },
    ],
    note: "Missed appointments without notice: after two missed visits, we may ask you to book by phone. Emergencies are handled by phone, not through online booking.",
  },
  accessibility: {
    title: "Accessibility",
    text: "We want everyone to be able to use this site. It is built to follow the WCAG 2.1 AA guidelines: readable contrast, keyboard navigation, text alternatives for images, and right-to-left Arabic.",
    note: "At the clinic: first floor, with a lift. If something on the site or at the clinic is hard for you to use, tell us at contact@cabinet-idrissi.ma or +212 5 39 94 27 18 and we'll help.",
  },
};

export const privacy: PagesContent["privacy"] = {
  meta: {
    title: "Privacy & cookies · Cabinet Dentaire Dr. Idrissi",
    description:
      "What data the clinic collects, why, for how long and who sees it. Your rights under law 09-08, cookie settings and a data request form.",
  },
  headline: { before: "Your data,\n", accent: "kept close.", after: "" },
  side: "We collect only what we need to book and care for you. We never sell it. Last updated: 1 December 2026.",
  notice: {
    label: "Template text.",
    text: "Check every detail, declare the processing to the CNDP (law 09-08), and have the page reviewed before going live.",
  },
  cards: [
    {
      title: "What we collect",
      text: "Name, phone, email if you give it, the reason for your visit, and any note you write. At the clinic: your dental record.",
    },
    {
      title: "Why",
      text: "To book and remind you of visits, to treat you safely, and to meet our legal duties as a health practice.",
    },
    {
      title: "How long",
      text: "Booking details: 24 months after your last visit. Dental records: as long as Moroccan law requires for medical records.",
    },
    {
      title: "Who sees it",
      text: "Our team only, plus our hosting provider (Vercel) and our email provider (Resend), who act on our instructions.",
    },
    {
      title: "Your rights",
      text: "See, correct or delete your data, or object to its use. Use the form below. You can also contact the CNDP.",
    },
    {
      title: "Security",
      text: "Encrypted connections, access limited by role, and regular backups. CNDP declaration no. D-GC-318/2025.",
    },
  ],
  cookies: {
    title: "Cookies",
    change: "Change cookie settings",
    columns: ["Type", "What it does", "How long", "Status"],
    rows: [
      {
        id: "essential",
        type: "Essential",
        purpose: "Keeps your booking steps and language choice working.",
        duration: "Session",
      },
      {
        id: "preferences",
        type: "Preferences",
        purpose: "Remembers your cookie choice and light or dark theme.",
        duration: "6 months",
      },
      {
        id: "statistics",
        type: "Statistics",
        purpose: "Counts visits anonymously so we can improve the site (Plausible Analytics).",
        duration: "13 months",
      },
    ],
    note: "Statistics are off unless you turn them on. No advertising cookies, ever.",
    alwaysOn: "Always on",
  },
  request: {
    eyebrow: "Data request",
    headline: { before: "Ask about\n", accent: "your data.", after: "" },
    text: "We reply within 30 days. We may ask you to confirm who you are at the clinic before sharing a dental record.",
    kindLabel: "What would you like to do?",
    kinds: {
      access: "See my data",
      correction: "Correct it",
      deletion: "Delete it",
      objection: "Object to use",
    },
    fullName: "Full name",
    phone: "Phone used for booking",
    email: "Email",
    emailHint: "Optional.",
    details: "Details",
    detailsHint: "Optional",
    detailsPlaceholder: "Tell us anything that helps",
    consent: "I agree that the clinic uses these details to answer my request.",
    submit: "Send my request",
    sending: "Sending…",
    successTitle: "Request received",
    successText: "Your reference is {reference}. We reply within 30 days, by phone or email.",
  },
};
