import type { PagesContent } from "@/lib/data/content-pages";
import { photoSlot } from "@/lib/data/content-media";

export const care: PagesContent["care"] = {
  meta: {
    title: "Dental care in Tangier · Dr. Idrissi",
    description:
      "Check-ups, fillings, children's care, braces and crowns in central Tangier. We explain the options and the cost before anything starts.",
  },
  headline: { before: "Care", accent: ".", after: "" },
  sideHeadline: {
    before: "Six kinds of care for the whole family, ",
    accent: "explained plainly",
    after: ".",
  },
  sideText:
    "Every treatment starts the same way: we look, we explain the options and the cost, and you decide. Nothing begins until you're ready.",
  filterLabel: "Show treatments for",
  filters: {
    everyday: "Everyday",
    children: "Children",
    straightening: "Straightening",
    rebuilding: "Rebuilding",
    urgent: "Urgent",
  },
  all: "All",
  count: "{count, plural, one {# treatment} other {# treatments}}",
  viewTreatment: "View treatment",
  bookThis: "Book this",
  emergency: {
    name: "Emergencies",
    text: "Toothache, a broken tooth or swelling? Don't wait for an online slot: call, and we fit you in today.",
    whatToDo: "What to do until you get here",
  },
  promise: {
    eyebrow: "Every treatment, the same promise",
    items: [
      {
        title: "We explain first",
        text: "What we see, what it means and what the options are, in your language.",
      },
      {
        title: "The cost, before we start",
        text: "The number of visits and the cost are clear before any treatment begins.",
      },
      {
        title: "You decide",
        text: "Take the plan home, ask questions, and start only when it feels right.",
      },
    ],
  },
  cta: {
    headline: { before: "Not sure what ", accent: "you need?", after: "" },
    text: "Book a check-up. In 30 minutes we look, explain what we see, and suggest what comes next, if anything.",
    book: "Book a check-up",
    ask: "Ask a question",
  },
};

const checkUps: PagesContent["treatment"]["items"]["check-ups"] = {
  meta: {
    title: "Check-ups & cleaning in Tangier · Dr. Idrissi",
    description:
      "A full look at your teeth and gums, a gentle clean and a clear plan in plain words. Usually one visit, every 6 to 12 months.",
  },
  category: "everyday",
  categoryLabel: "Everyday care",
  name: "Check-ups & cleaning",
  headline: { before: "Check-ups\n& ", accent: "cleaning", after: "" },
  intro:
    "A full look at your teeth and gums, a gentle clean, and a clear plan in plain words. The visit most people need most often.",
  summary: "A full look at teeth and gums, a gentle clean, and a clear plan in plain words.",
  facts: ["Usually 1 visit", "30–40 min", "Every 6–12 months"],
  tags: ["Check-up", "Cleaning", "X-rays", "Gum care"],
  photo: photoSlot(
    "/images/care/check-ups",
    "Imane explaining a check-up with a model of the teeth",
    "3:4",
  ),
  whatItIs: {
    lead: {
      before: "A check-up catches small problems ",
      accent: "before they hurt",
      after:
        ". A cleaning removes the tartar your brush can't reach. Together, they keep treatment small and simple.",
    },
    body: "We look at every tooth, your gums and your bite. If we see something, we show you on screen and explain it. If everything is fine, we tell you that too, and when to come back.",
  },
  steps: {
    headline: { before: "What happens, ", accent: "step by step", after: "" },
    total: "About 35 minutes in all",
    items: [
      {
        minutes: 5,
        label: "5 min",
        title: "We talk",
        text: "Anything that hurts, worries you or has changed.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Teeth & gums",
        text: "Every tooth, your gums and your bite, gently.",
      },
      {
        minutes: 5,
        label: "5 min",
        title: "X-ray, if needed",
        text: "Low-dose, only when it helps us see more.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "The clean",
        text: "Tartar removed, then a polish. Raise your hand to pause.",
      },
      {
        minutes: 5,
        label: "5 min",
        title: "Your plan",
        text: "What we saw, what's next, and when to come back.",
      },
    ],
  },
  answers: [
    {
      label: "Does it hurt?",
      title: "Usually not.",
      text: "Cleaning can feel a little scratchy around sensitive gums. Tell us, and we slow down or pause.",
    },
    {
      label: "How often?",
      title: "Every 6 to 12 months.",
      text: "We tell you what fits your mouth, and Khadija sends a reminder when it's time.",
    },
    {
      label: "Insurance?",
      title: "Usually covered.",
      text: "Check-ups are part of most AMO, CNOPS and mutuelle plans. We fill in the forms with you.",
    },
  ],
  durations: [
    { label: "Check-up", visit: "30 min", visits: "1" },
    { label: "Check-up & cleaning", visit: "40 min", visits: "1" },
  ],
  faq: {
    headline: { before: "Questions ", accent: "about check-ups", after: "" },
    items: [
      {
        id: "years-since-check-up",
        question: "It's been years since my last check-up. Is that a problem?",
        answer:
          "Not at all, and we won't judge. We start where you are, explain what we find, and plan the next steps together.",
      },
      {
        id: "x-ray-every-time",
        question: "Do I need an X-ray every time?",
        answer:
          "No. We take one only when it helps us see something we can't see with our eyes, and we tell you why first.",
      },
      {
        id: "children-same-visit",
        question: "Can I bring my children to the same visit?",
        answer:
          "Yes. Book a child's visit right after yours, or tell us in the booking note and we'll plan the time.",
      },
      {
        id: "find-something",
        question: "What if you find something?",
        answer:
          "We show you on screen, explain the options and the cost, and you decide. Nothing is treated on the day unless you want it.",
      },
    ],
  },
  dentistId: "salma-idrissi",
  bookService: "check-ups",
  book: "Book a check-up",
  oftenNext: ["fillings", "children", "orthodontics"],
  band: {
    headline: { before: "Book a ", accent: "check-up", after: "" },
    text: "Pick one of the next free times, or see the whole calendar.",
  },
};

const fillings: PagesContent["treatment"]["items"]["fillings"] = {
  meta: {
    title: "Fillings & root canals in Tangier · Dr. Idrissi",
    description:
      "Stop decay early and keep the tooth. Tooth-coloured fillings and root canals, with numbing first and checks along the way.",
  },
  category: "everyday",
  categoryLabel: "Everyday care",
  name: "Fillings & root canals",
  headline: { before: "Fillings &\n", accent: "root canals", after: "" },
  intro:
    "Stop decay early and save the tooth. We numb the area first and check with you along the way.",
  summary: "Stop decay early and save the tooth, with numbing first and checks along the way.",
  facts: ["1–3 visits", "30–60 min", "Numbing first"],
  tags: ["Tooth-coloured fillings", "Root canal", "Extraction"],
  photo: photoSlot(
    "/images/care/fillings",
    "Imane showing where a filling goes on a model of the teeth",
    "3:4",
  ),
  whatItIs: {
    lead: {
      before: "A filling repairs a small hole. A root canal ",
      accent: "saves a tooth",
      after: " when the inside is infected, so you can keep it.",
    },
    body: "We clean out the decay, then rebuild the tooth with a tooth-coloured material. When the nerve is affected, a root canal cleans and seals the inside over one to three visits.",
  },
  steps: {
    headline: { before: "What happens, ", accent: "step by step", after: "" },
    total: "30 to 60 minutes a visit",
    items: [
      {
        minutes: 5,
        label: "5 min",
        title: "We explain",
        text: "What we saw on the X-ray, and the options.",
      },
      {
        minutes: 5,
        label: "5 min",
        title: "Numbing",
        text: "We wait until the area is fully numb.",
      },
      {
        minutes: 20,
        label: "20 min",
        title: "Clean & fill",
        text: "Decay removed, tooth rebuilt in layers.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Check the bite",
        text: "We adjust until your teeth meet normally.",
      },
    ],
  },
  answers: [
    {
      label: "Does it hurt?",
      title: "You'll feel pressure.",
      text: "The area is numb before we start. Raise your hand at any moment and we stop.",
    },
    {
      label: "How long does it last?",
      title: "Many years.",
      text: "With brushing and regular check-ups, a filling usually lasts a long time.",
    },
    {
      label: "Insurance?",
      title: "Often covered.",
      text: "Fillings and root canals are part of most plans. We explain what's covered before we start.",
    },
  ],
  durations: [
    { label: "Filling", visit: "30–60 min", visits: "1" },
    { label: "Root canal", visit: "60 min", visits: "2–3" },
  ],
  faq: {
    headline: { before: "Questions ", accent: "about fillings", after: "" },
    items: [
      {
        id: "filling-colour",
        question: "Will the filling show?",
        answer: "No. We use a tooth-coloured material matched to your tooth.",
      },
      {
        id: "eat-after-filling",
        question: "When can I eat after a filling?",
        answer: "Once the numbness wears off, usually within two hours. We tell you on the day.",
      },
      {
        id: "root-canal-or-extraction",
        question: "Why save the tooth instead of taking it out?",
        answer:
          "Your own tooth is usually worth keeping. We explain both options, how many visits each takes and the cost, and you decide.",
      },
    ],
  },
  dentistId: "salma-idrissi",
  bookService: "fillings",
  book: "Book a visit",
  oftenNext: ["check-ups", "crowns-implants", "children"],
  band: {
    headline: { before: "Book a ", accent: "visit", after: "" },
    text: "Pick one of the next free times, or see the whole calendar.",
  },
};

const children: PagesContent["treatment"]["items"]["children"] = {
  meta: {
    title: "Children's dentist in Tangier · Dr. Idrissi",
    description:
      "Short, playful first visits from age 3, with a parent in the room, so going to the dentist becomes normal.",
  },
  category: "children",
  categoryLabel: "Children",
  name: "Children's care",
  headline: { before: "Children's\n", accent: "care", after: "" },
  intro:
    "Short, playful first visits from age 3, so going to the dentist becomes normal. A parent stays in the room.",
  summary: "Short, playful first visits from age 3, so going to the dentist becomes normal.",
  facts: ["From age 3", "20–30 min", "Parent in the room"],
  tags: ["First visit", "Check-ups", "Sealants", "Fluoride"],
  photo: photoSlot("/images/care/children", "A girl smiling in the dental chair", "3:4"),
  whatItIs: {
    lead: {
      before: "A first visit is about ",
      accent: "getting comfortable",
      after: ": a ride in the chair, counting teeth, and a look together.",
    },
    body: "We go at your child's pace. If they're not ready for something, we stop and try again next time. Small problems found early stay small.",
  },
  steps: {
    headline: { before: "What happens, ", accent: "step by step", after: "" },
    total: "About 25 minutes in all",
    items: [
      {
        minutes: 5,
        label: "5 min",
        title: "Hello",
        text: "Meet the team, try the chair, press the buttons.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Counting teeth",
        text: "A gentle look with a mirror and a light.",
      },
      {
        minutes: 5,
        label: "5 min",
        title: "Brushing tips",
        text: "A few simple tips for home, for child and parent.",
      },
      {
        minutes: 5,
        label: "5 min",
        title: "Next time",
        text: "When to come back, and what we'll do then.",
      },
    ],
  },
  answers: [
    {
      label: "Does it hurt?",
      title: "No.",
      text: "A first visit is a look and a chat. Nothing is treated without the parent's OK.",
    },
    {
      label: "How often?",
      title: "Every 6 months.",
      text: "Short, regular visits keep it familiar and catch problems early.",
    },
    {
      label: "Insurance?",
      title: "Usually covered.",
      text: "Children's check-ups are part of most plans. We fill in the forms with you.",
    },
  ],
  durations: [
    { label: "First visit", visit: "20 min", visits: "1" },
    { label: "Child's check-up", visit: "30 min", visits: "1" },
  ],
  faq: {
    headline: { before: "Questions ", accent: "from parents", after: "" },
    items: [
      {
        id: "child-first-visit-age",
        question: "When should my child first come?",
        answer: "From age 3, or earlier if something worries you.",
      },
      {
        id: "child-nervous",
        question: "My child is nervous. What can I do?",
        answer:
          "Tell us in the booking note. We plan a little more time, and we never force anything: if it's not today, it's next time.",
      },
      {
        id: "parent-in-room",
        question: "Can I stay in the room?",
        answer: "Yes. A parent stays with the child the whole time.",
      },
    ],
  },
  dentistId: "salma-idrissi",
  bookService: "children",
  book: "Book a child's visit",
  oftenNext: ["check-ups", "orthodontics", "fillings"],
  band: {
    headline: { before: "Book a ", accent: "child's visit", after: "" },
    text: "Pick one of the next free times, or see the whole calendar.",
  },
};

const orthodontics: PagesContent["treatment"]["items"]["orthodontics"] = {
  meta: {
    title: "Braces & aligners in Tangier · Dr. Bennani",
    description:
      "Braces and clear aligners for children, teens and adults, planned visit by visit with Dr. Bennani, on Tuesdays and Thursdays.",
  },
  category: "straightening",
  categoryLabel: "Straightening",
  name: "Orthodontics",
  headline: { before: "Braces &\n", accent: "aligners", after: "" },
  intro:
    "Braces and clear aligners for children, teens and adults, with short regular checks. Dr. Bennani plans each step with you.",
  summary: "Braces and clear aligners for children, teens and adults, with short regular checks.",
  facts: ["12–18 months", "20 min checks", "Tue & Thu"],
  tags: ["Braces", "Clear aligners", "Retainers"],
  photo: photoSlot(
    "/images/care/orthodontics",
    "Dr. Bennani pointing at a scan of the teeth on screen",
    "3:4",
  ),
  whatItIs: {
    lead: {
      before: "Straighter teeth are easier to clean and ",
      accent: "comfortable to bite",
      after: " on. Braces or aligners move them slowly, a little at a time.",
    },
    body: "The first consultation is a look, photos and a plan on screen. You see how long it should take, how often you'll come, and the cost, before anything starts.",
  },
  steps: {
    headline: { before: "The first consultation, ", accent: "step by step", after: "" },
    total: "About 30 minutes",
    items: [
      {
        minutes: 10,
        label: "10 min",
        title: "We listen",
        text: "What bothers you, and what you'd like to change.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Photos & a look",
        text: "Your teeth and bite, and an X-ray if needed.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Your plan",
        text: "Braces or aligners, how long, and the cost.",
      },
    ],
  },
  answers: [
    {
      label: "Does it hurt?",
      title: "A few sore days.",
      text: "Teeth feel tender for a few days after each adjustment. It passes quickly.",
    },
    {
      label: "How often?",
      title: "Every 4–8 weeks.",
      text: "Short checks on Tuesdays or Thursdays, for 12 to 18 months in most cases.",
    },
    {
      label: "Insurance?",
      title: "It depends.",
      text: "Some plans cover braces for children. We check yours and fill in the forms with you.",
    },
  ],
  durations: [
    { label: "First consultation", visit: "30 min", visits: "1" },
    { label: "Regular check", visit: "20 min", visits: "every 4–8 weeks" },
    { label: "Whole treatment", visit: "—", visits: "12–18 months" },
  ],
  faq: {
    headline: { before: "Questions ", accent: "about braces", after: "" },
    items: [
      {
        id: "braces-or-aligners",
        question: "Braces or clear aligners?",
        answer:
          "Both work. Aligners are almost invisible and come out to eat; braces suit more cases. Dr. Bennani explains which fits you.",
      },
      {
        id: "braces-age",
        question: "Am I too old for braces?",
        answer: "No. Many of our orthodontic patients are adults.",
      },
      {
        id: "ortho-days",
        question: "Which days is Dr. Bennani at the clinic?",
        answer: "Tuesdays and Thursdays. Online booking shows only those days for orthodontics.",
      },
    ],
  },
  dentistId: "youssef-bennani",
  bookService: "orthodontics",
  book: "Book a consultation",
  oftenNext: ["check-ups", "children", "crowns-implants"],
  band: {
    headline: { before: "Book a ", accent: "consultation", after: "" },
    text: "Pick one of the next free times with Dr. Bennani, or see the whole calendar.",
  },
};

const crowns: PagesContent["treatment"]["items"]["crowns-implants"] = {
  meta: {
    title: "Crowns, bridges & implants in Tangier · Dr. Idrissi",
    description:
      "Rebuild a damaged tooth or replace a missing one, planned together step by step. Usually two visits for a crown.",
  },
  category: "rebuilding",
  categoryLabel: "Rebuilding",
  name: "Crowns, bridges & implants",
  headline: { before: "Crowns, bridges\n& ", accent: "implants", after: "" },
  intro: "Rebuild a damaged tooth or replace a missing one, planned together step by step.",
  summary: "Rebuild a damaged tooth or replace a missing one, planned together step by step.",
  facts: ["2 visits or more", "60 min", "Planned on screen"],
  tags: ["Crowns", "Bridges", "Implants", "Dentures"],
  photo: photoSlot(
    "/images/care/crowns-implants",
    "The treatment room, chair and screen ready",
    "3:4",
  ),
  whatItIs: {
    lead: {
      before: "A crown covers a weak tooth like a cap. A bridge or an implant ",
      accent: "fills a gap",
      after: " so you can bite and smile without thinking about it.",
    },
    body: "We look at the options with you on screen: what each one involves, how many visits, how long it lasts and the cost. You take the plan home and decide.",
  },
  steps: {
    headline: { before: "A crown, ", accent: "step by step", after: "" },
    total: "Two visits of about 60 minutes",
    items: [
      {
        minutes: 10,
        label: "10 min",
        title: "The plan",
        text: "Options, visits and cost, on screen.",
      },
      {
        minutes: 30,
        label: "30 min",
        title: "Prepare & measure",
        text: "The tooth is shaped and measured; you leave with a temporary crown.",
      },
      {
        minutes: 20,
        label: "20 min",
        title: "Fit the crown",
        text: "Second visit: the crown is checked, fitted and the bite adjusted.",
      },
    ],
  },
  answers: [
    {
      label: "Does it hurt?",
      title: "Numb, then tender.",
      text: "The area is numb while we work. It can feel tender for a day or two after.",
    },
    {
      label: "How long does it last?",
      title: "Many years.",
      text: "With good care, crowns and implants last a long time. We explain what helps.",
    },
    {
      label: "Insurance?",
      title: "Partly covered.",
      text: "Plans differ a lot here. We explain what yours covers before you decide.",
    },
  ],
  durations: [
    { label: "Crown", visit: "60 min", visits: "2" },
    { label: "Bridge", visit: "60 min", visits: "2–3" },
    { label: "Implant", visit: "60 min", visits: "3 or more, over a few months" },
  ],
  faq: {
    headline: { before: "Questions ", accent: "about crowns", after: "" },
    items: [
      {
        id: "crown-colour",
        question: "Will a crown look like my other teeth?",
        answer: "Yes. The colour is matched to your teeth before it's made.",
      },
      {
        id: "implant-time",
        question: "How long does an implant take?",
        answer:
          "A few months in all, because the bone needs time to heal around the implant. We give you the timeline in the plan.",
      },
      {
        id: "crown-temporary",
        question: "Will I have a gap between the two visits?",
        answer: "No. You leave the first visit with a temporary crown.",
      },
    ],
  },
  dentistId: "salma-idrissi",
  bookService: "crowns-implants",
  book: "Book a consultation",
  oftenNext: ["fillings", "check-ups", "orthodontics"],
  band: {
    headline: { before: "Book a ", accent: "consultation", after: "" },
    text: "Pick one of the next free times, or see the whole calendar.",
  },
};

export const treatment: PagesContent["treatment"] = {
  whatItIs: "What it is",
  whoDoesIt: "Who does it",
  meetTeam: "Meet the team",
  oftenNext: { before: "Often ", accent: "next", after: "" },
  allTreatments: "All treatments",
  durationsCaption: "How long things take",
  durationColumns: ["Treatment", "Visit", "Visits"],
  fullCalendar: "Full calendar",
  noTimes: "No free times online in the next 8 weeks. Please call us.",
  items: {
    "check-ups": checkUps,
    fillings,
    children,
    orthodontics,
    "crowns-implants": crowns,
  },
};
