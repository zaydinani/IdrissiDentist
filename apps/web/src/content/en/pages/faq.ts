import type { PagesContent } from "@/lib/data/content-pages";
import { mapImage } from "@/lib/data/content-media";

export const faq: PagesContent["faq"] = {
  meta: {
    title: "Questions & answers · Dentist in Tangier",
    description:
      "Booking, cost and insurance, first visits, children, emergencies and your data: the questions we hear most at the desk, answered plainly.",
  },
  headline: { before: "Good\n", accent: "questions.", after: "" },
  intro:
    "The questions we hear most at the desk, answered plainly. Can't find yours? Ask us on WhatsApp.",
  searchLabel: "Search the questions",
  searchPlaceholder: "Search: insurance, children, pain…",
  all: "All",
  categoriesLabel: "Topics",
  empty: "No question matches “{query}”.",
  emptyAction: "Ask us on WhatsApp",
  groups: [
    {
      id: "booking",
      label: "Booking",
      items: [
        {
          id: "how-to-book",
          question: "How do I book a visit?",
          answer:
            "Online in about a minute: choose what it is for, a dentist or “first available”, a free day on the calendar and a time. You can also call or send us a WhatsApp message.",
        },
        {
          id: "cancel-or-move",
          question: "Can I cancel or move my appointment?",
          answer:
            "Yes, online up to 24 hours before, with the link in your confirmation message. After that, please call the clinic.",
        },
        {
          id: "email-needed",
          question: "Do I need an email address to book?",
          answer: "No. Your name and phone number are enough. Email is optional.",
        },
        {
          id: "how-far-ahead",
          question: "How far ahead can I book?",
          answer:
            "Up to 8 weeks ahead. For the same day, please call: we keep time free for emergencies.",
        },
      ],
    },
    {
      id: "cost",
      label: "Cost, insurance & payment",
      items: [
        {
          id: "insurance",
          question: "Do you take my insurance?",
          answer:
            "We work with AMO/CNSS, CNOPS and most private mutuelles, and we fill in your reimbursement forms with you.",
        },
        {
          id: "treatment-cost",
          question: "How much will my treatment cost?",
          answer:
            "It depends on what you need. We explain the options and the cost in person, before any treatment, so you can decide. We don't publish a price list: every mouth is different.",
        },
        {
          id: "how-to-pay",
          question: "How can I pay?",
          answer: "At the clinic, in cash or by card. There is no payment online.",
        },
      ],
    },
    {
      id: "first-visit",
      label: "First visit",
      items: [
        {
          id: "first-visit-length",
          question: "How long is a first visit?",
          answer:
            "About 30 minutes: we talk, take a careful look, and explain the plan in plain words.",
        },
        {
          id: "treatment-first-visit",
          question: "Will you start treatment on the first visit?",
          answer: "Only if you want to. Usually we look, explain and plan, and you decide at home.",
        },
        {
          id: "nervous",
          question: "I'm nervous. What can you do?",
          answer:
            "Tell us in your booking note. We plan extra time, agree a stop signal before we start, and you can bring someone with you.",
        },
      ],
    },
    {
      id: "children",
      label: "Children",
      items: [
        {
          id: "children-age",
          question: "From what age can children come?",
          answer:
            "From age 3, or earlier if something worries you. First visits are short and gentle.",
        },
        {
          id: "children-braces",
          question: "Do you do braces for children?",
          answer:
            "Yes. Dr. Bennani sees children, teens and adults for braces and aligners, on Tuesdays and Thursdays.",
        },
      ],
    },
    {
      id: "emergencies",
      label: "Emergencies",
      items: [
        {
          id: "toothache",
          question: "I have a toothache. What should I do?",
          answer:
            "Call the clinic. We keep time free every day for emergencies and tell you when to come. The emergencies page explains what to do until then.",
        },
        {
          id: "night-sunday",
          question: "What if it happens at night or on Sunday?",
          answer:
            "Call the clinic number: the message tells you what to do. For severe swelling, trouble breathing or a serious injury, call 141 or go to the hospital.",
        },
      ],
    },
    {
      id: "privacy",
      label: "Privacy",
      items: [
        {
          id: "your-data",
          question: "What do you do with my data?",
          answer:
            "We use it only to book and care for you, and we never sell it. The privacy page explains everything and lets you ask to see, correct or delete it.",
        },
      ],
    },
  ],
  cta: {
    headline: { before: "Still a ", accent: "question?", after: "" },
    text: "Khadija answers calls and WhatsApp messages during opening hours, in five languages.",
    whatsapp: "WhatsApp us",
    contact: "Contact page",
  },
};

export const contact: PagesContent["contact"] = {
  meta: {
    title: "Contact · Cabinet Dentaire Dr. Idrissi, Tangier",
    description:
      "Call, send a WhatsApp message, write or drop by the clinic in central Tangier. In pain? Call, don't write.",
  },
  headline: { before: "Talk\nto ", accent: "us.", after: "" },
  intro:
    "A question, a worry, a change of plan: write, call or drop by. For appointments, {link} is the fastest way.",
  introLink: "booking online",
  channels: {
    call: { label: "Call", text: "Opening hours · emergencies too" },
    whatsapp: {
      label: "WhatsApp",
      title: "Message Khadija",
      text: "Usually replies within the hour",
    },
    email: { label: "Email", text: "Within one working day" },
    visit: { label: "Visit", text: "First floor", directions: "directions" },
  },
  form: {
    title: "Send us a message",
    required: "Fields marked * are required.",
    fullName: "Full name",
    fullNamePlaceholder: "Nadia El Amrani",
    phone: "Phone",
    phonePlaceholder: "+212 6 00 00 00 00",
    email: "Email",
    emailHint: "Optional. Leave it empty and we'll reply by phone or WhatsApp.",
    emailPlaceholder: "you@email.com",
    topic: "What is it about?",
    topics: {
      question: "A question",
      appointment: "My appointment",
      insurance: "Insurance",
      children: "Children",
      other: "Something else",
    },
    message: "Your message",
    messagePlaceholder: "Write your question here. Please don't include medical details.",
    consent: "I agree that the clinic uses my details to reply to this message.",
    consentLink: "Privacy & cookies",
    submit: "Send message",
    sending: "Sending…",
    replyNote: "We reply within one working day.",
  },
  pain: {
    eyebrow: "In pain right now?",
    title: "Don't write. Call.",
    text: "We keep time every day for emergencies.",
  },
  hoursTitle: "Opening hours",
  map: mapImage(
    "Map of central Tangier with the clinic marked at Immeuble Al Andalous, Boulevard Pasteur, near Place de France",
  ),
};

export const thankYou: PagesContent["thankYou"] = {
  meta: {
    title: "Message sent · Cabinet Dentaire Dr. Idrissi",
    description:
      "Your message reached the clinic. We reply within one working day, by phone or WhatsApp.",
  },
  eyebrow: "Message sent",
  headline: { before: "Thank ", accent: "you.", after: "" },
  text: "Your message reached Khadija at the front desk. She answers within one working day, usually much sooner, by phone or WhatsApp.",
  home: "Back to home",
  book: "Book a visit",
  whileYouWait: "While you wait",
  links: { faq: "Questions people ask", firstVisit: "Your first visit", findUs: "How to find us" },
  pain: "In pain right now? Don't wait for a reply.",
  callUs: "Call us",
};
