import type { PagesContent } from "@/lib/data/content-pages";
import { mapImage, photoSlot } from "@/lib/data/content-media";

export const emergencies: PagesContent["emergencies"] = {
  meta: {
    title: "Dental emergency in Tangier · Call Dr. Idrissi",
    description:
      "Toothache, a broken tooth or swelling: call the clinic and we tell you when to come. What to do until you get here.",
  },
  headline: { before: "In pain?\n", accent: "Call us now.", after: "" },
  intro:
    "Don't wait for an online slot. We keep time free every day for emergencies, and we'll tell you on the phone when to come.",
  callLabel: "Call the clinic",
  whatsapp: "Or send a WhatsApp message",
  redFlag: {
    lead: "Go to a hospital emergency department or call 141 (SAMU)",
    text: "if the swelling makes it hard to breathe or swallow, if you have a high fever with facial swelling, after a serious blow to the head or jaw, or if bleeding doesn't stop after 20 minutes of firm pressure.",
  },
  picker: {
    headline: { before: "What ", accent: "happened?", after: "" },
    intro: "Choose what fits best to see what to do until you get here. Then call us.",
    label: "What happened?",
    avoid: "Avoid",
    scenarios: [
      {
        id: "toothache",
        label: "Toothache",
        title: "Strong toothache",
        urgency: "Call today",
        steps: [
          "Rinse your mouth gently with warm water.",
          "Floss around the tooth in case food is stuck.",
          "Hold a cold pack against your cheek, 15 minutes at a time.",
          "For pain relief, follow the leaflet or ask a pharmacist.",
        ],
        avoid: "Putting aspirin or anything hot directly on the tooth or gum.",
      },
      {
        id: "broken-tooth",
        label: "Broken or chipped tooth",
        title: "Broken or chipped tooth",
        urgency: "Call today",
        steps: [
          "Keep any pieces in a clean, wet tissue or a little milk.",
          "Rinse your mouth gently with warm water.",
          "Cover a sharp edge with sugar-free gum or dental wax.",
          "Hold a cold pack against your cheek if it's swollen.",
        ],
        avoid: "Chewing on that side until we've seen it.",
      },
      {
        id: "knocked-out",
        label: "Knocked-out tooth",
        title: "Knocked-out adult tooth",
        urgency: "Call now: every minute counts",
        steps: [
          "Pick the tooth up by the crown, the white part, not the root.",
          "If it's dirty, rinse it for a few seconds in milk or clean water.",
          "Put it back in its socket if you can, and bite gently on a cloth.",
          "If not, keep it in milk or inside your cheek, and come straight away.",
        ],
        avoid:
          "Scrubbing the tooth, letting it dry, or wrapping it in tissue. Don't put a baby tooth back.",
      },
      {
        id: "swelling",
        label: "Swelling",
        title: "Swelling in the face or gum",
        urgency: "Call today",
        steps: [
          "Hold a cold pack against your cheek, 15 minutes at a time.",
          "Rinse gently with warm salt water.",
          "Keep your head raised when you lie down.",
          "Check your temperature. With a high fever, see the red box above.",
        ],
        avoid: "Heat on the swelling, and pressing or piercing it yourself.",
      },
      {
        id: "lost-filling",
        label: "Lost filling or crown",
        title: "Lost filling or crown",
        urgency: "Call in the next days",
        steps: [
          "Keep the crown somewhere safe and bring it with you.",
          "Rinse and keep the area clean.",
          "Cover a sharp edge with sugar-free gum or dental wax.",
          "Chew on the other side until we've seen it.",
        ],
        avoid: "Gluing a crown back with household glue.",
      },
      {
        id: "bleeding",
        label: "Bleeding after treatment",
        title: "Bleeding after treatment",
        urgency: "Call if it doesn't stop",
        steps: [
          "Bite firmly on clean gauze or a rolled cloth for 20 minutes.",
          "Sit up and stay calm; a little blood mixed with saliva looks like a lot.",
          "After that, avoid rinsing hard for the rest of the day.",
          "If it still bleeds after 20 minutes of firm pressure, see the red box above.",
        ],
        avoid: "Spitting, drinking through a straw, smoking or hot drinks for the day.",
      },
    ],
    then: {
      eyebrow: "Then",
      title: "Call us and tell us what happened.",
      text: "Khadija or Dr. Idrissi will tell you when to come, usually the same day.",
    },
    disclaimer:
      "General first-aid information to help until you see us. It is not a diagnosis. For medicines, follow the leaflet or ask a pharmacist.",
  },
  hours: {
    eyebrow: "When we can see you",
    headline: { before: "Same day, ", accent: "in opening hours", after: "" },
    text: "We keep time free every day for emergencies. Call first so we can get ready for you.",
    night: {
      label: "At night or on Sunday",
      text: "Call the clinic number: the message gives you the name and number of the dentist on call that night. For severe swelling, trouble breathing or a serious injury, call 141 or go to the hospital.",
    },
  },
};

export const team: PagesContent["team"] = {
  meta: {
    title: "Our team · Cabinet Dentaire Dr. Idrissi, Tangier",
    description:
      "Dr. Salma Idrissi, Dr. Youssef Bennani, Imane and Khadija: a small team, so you see the same faces every time.",
  },
  headline: { before: "Four people,\n", accent: "one", after: " way of caring." },
  intro:
    "A small team means you see the same faces every time. They remember your name, your worries and how you like things explained.",
  profiles: {
    "salma-idrissi": {
      eyebrow: "General dentist · Founder",
      quote: "I'd rather take five more minutes to explain than have someone leave worried.",
      bio: "Dr. Idrissi opened the clinic in 2019 after 12 years in practice. She looks after check-ups, fillings, root canals, crowns and children's first visits, and is known for her patience with nervous patients.",
      trainedAt: "Faculty of Dental Medicine, Rabat",
      photo: photoSlot(
        "/images/team/salma-idrissi-explaining",
        "Dr. Idrissi in the treatment room",
        "4:5",
      ),
    },
    "youssef-bennani": {
      eyebrow: "Orthodontist · Tuesdays & Thursdays",
      quote:
        "Straightening teeth is a long road. I make sure every check is short and every step makes sense.",
      bio: "Dr. Bennani plans braces and clear aligners for children, teens and adults. He shows each patient their plan on screen and keeps parents in the loop at every visit.",
      trainedAt: "Faculty of Dental Medicine, Casablanca, specialty in orthodontics",
      photo: photoSlot(
        "/images/team/youssef-bennani-plan",
        "Dr. Bennani reading a patient file by the chair",
        "4:5",
      ),
    },
  },
  labels: {
    speaks: "Speaks",
    atClinic: "At the clinic",
    trainedAt: "Trained at",
    bookWith: "Book with",
  },
  desk: {
    headline: { before: "By your side, ", accent: "and at the desk", after: "" },
    intro: "The two people you'll meet before and during every visit.",
    bios: {
      imane:
        "By your side in every treatment. She prepares the room, keeps everything spotless and is the person to tell if you need a pause.",
      khadija:
        "The voice on the phone and on WhatsApp. She manages the calendar, sends reminders and helps with insurance forms.",
    },
  },
  together: {
    eyebrow: "How we work together",
    headline: { before: "One file, one plan,\n", accent: "one conversation", after: "\nwith you." },
    items: [
      {
        title: "The dentists plan together",
        text: "When you need both general care and braces, Dr. Idrissi and Dr. Bennani agree one plan, so you never hear two stories.",
      },
      {
        title: "Reception knows your plan",
        text: "Khadija books your next visits in the right order and reminds you the day before.",
      },
      {
        title: "You can ask anyone",
        text: "A question at the desk, in the chair or on WhatsApp gets a clear answer in your language.",
      },
    ],
  },
  cta: {
    headline: { before: "Book with the dentist ", accent: "you prefer", after: "" },
    text: "Or choose “first available” and we'll match you with the right person.",
    firstAvailable: "First available",
  },
};

export const firstVisit: PagesContent["firstVisit"] = {
  meta: {
    title: "Your first visit · Cabinet Dentaire Dr. Idrissi",
    description:
      "What happens on a first visit, minute by minute: 30 unhurried minutes to talk, look and plan. What to bring, and what you leave with.",
  },
  headline: { before: "Your first visit,\n", accent: "without surprises.", after: "" },
  intro:
    "If it's been a while, or the dentist makes you nervous, you're in good company. Here is exactly what happens, minute by minute, so nothing catches you off guard.",
  book: "Book a first visit",
  call: "Call the clinic",
  badge: { value: "30", label: "Minutes, unhurried" },
  bring: {
    eyebrow: "Before you come",
    headline: { before: "Four things ", accent: "to bring", after: "" },
    text: "Nothing else to prepare. We already have your booking.",
    items: [
      { title: "Your ID card", text: "So we can open your file correctly." },
      {
        title: "Your insurance card",
        text: "AMO/CNSS, CNOPS or your mutuelle. We fill in the forms with you.",
      },
      {
        title: "Old X-rays, if you have them",
        text: "They help us see what changed. Not required.",
      },
      {
        title: "The names of your medicines",
        text: "A photo of the boxes on your phone is enough.",
      },
    ],
  },
  timeline: {
    headline: { before: "Minute ", accent: "by", after: " minute" },
    note: "You can ask us to stop at any moment. Just raise your hand: we agree that signal before we start.",
    items: [
      {
        time: "−5 min",
        title: "You arrive",
        text: "Khadija welcomes you, checks your ID and insurance card, and brings you a glass of water. No long forms.",
      },
      {
        time: "0–10",
        title: "We talk, before the chair",
        text: "Sitting face to face, you tell us what hurts, what worries you and how much detail you want to hear.",
      },
      {
        time: "10–20",
        title: "A careful look",
        text: "A gentle check of teeth and gums. An X-ray only if it's needed, and we show you what we see on screen.",
      },
      {
        time: "20–30",
        title: "Your plan, in plain words",
        text: "The options, how many visits each takes, and the cost. Take it home, think it over, and decide when you're ready. Nothing starts today unless you want it to.",
      },
    ],
  },
  nervous: {
    headline: { before: "Nervous? ", accent: "So are many of us.", after: "" },
    text: "Tell us in your booking note or on the phone. Here's what we do differently.",
    items: [
      { title: "Extra time", text: "We book a longer slot, so nobody rushes you." },
      { title: "A stop signal", text: "Raise your hand and we pause. Every time, no questions." },
      { title: "Bring someone", text: "A friend or family member can sit with you in the room." },
    ],
  },
  children: {
    eyebrow: "For children",
    title: "A first visit that feels like a game",
    text: "From age 3. A short visit, a ride in the chair, counting teeth together. A parent stays in the room the whole time.",
    link: "Children's care",
    photo: photoSlot("/images/first-visit/child", "A girl smiling in the dental chair", "3:4"),
  },
  leaveWith: {
    eyebrow: "After the visit",
    title: "You leave with",
    items: [
      "Your plan, written down",
      "The cost, before any treatment",
      "Your insurance forms, filled in",
      "A reminder before your next visit",
    ],
  },
  cta: {
    headline: { before: "Ready when ", accent: "you are", after: "" },
    text: "Booking takes about a minute. Cancel online up to 24 hours before.",
    book: "Book a first visit",
    whatsapp: "WhatsApp us a question",
  },
};

export const clinic: PagesContent["clinic"] = {
  meta: {
    title: "The clinic · Dentist in central Tangier",
    description:
      "A quiet clinic in central Tangier: two treatment rooms, a sterilisation room, opening hours, and how to get here by taxi, bus or car.",
  },
  headline: { before: "A quiet place\nin the ", accent: "middle of town.", after: "" },
  findUs: "Find us",
  floor: "first floor",
  photos: [
    photoSlot("/images/clinic/waiting-room", "The waiting area's grey sofa", "3:4"),
    photoSlot("/images/clinic/treatment-room", "Treatment room with the blue chair", "4:3"),
    photoSlot("/images/clinic/reception", "Khadija at the reception desk with a patient", "4:3"),
    photoSlot("/images/clinic/entrance", "A carved wooden door in Tangier", "3:4"),
  ],
  inside: {
    eyebrow: "Inside the clinic",
    items: [
      {
        value: "2",
        title: "Treatment rooms",
        text: "Quiet, with a window and a ceiling screen to look at.",
      },
      {
        value: "1",
        title: "Sterilisation room",
        text: "Every instrument cleaned and sealed between patients.",
      },
      {
        value: "0",
        title: "Rush",
        text: "Appointments are spaced so the waiting room stays calm.",
      },
      {
        value: "5",
        title: "Languages at the desk",
        text: "Darija, French, Arabic, English and Spanish.",
        accent: true,
      },
    ],
  },
  gettingHere: {
    headline: { before: "Getting ", accent: "here", after: "" },
    rows: [
      {
        label: "By taxi",
        text: "Ask for Immeuble Al Andalous on Boulevard Pasteur, near Place de France. Petit taxis stop right at the door.",
      },
      { label: "By bus", text: "Lines 2 and 13, stop Place de France, 3 minutes on foot." },
      {
        label: "By car",
        text: "Paid parking at Place de France, 2 minutes away. Street parking is rare at midday.",
      },
      {
        label: "Access",
        text: "First floor, with a lift. Call us before you come and we'll help.",
      },
    ],
    openMap: "Open in Maps",
    sendAddress: "Send me the address on WhatsApp",
    sendAddressMessage: "Hello, could you send me the clinic's address? ({address})",
    map: mapImage(
      "Map of central Tangier with the clinic marked at Immeuble Al Andalous, Boulevard Pasteur, near Place de France",
    ),
  },
  hours: {
    eyebrow: "Opening hours",
    headline: { before: "Open ", accent: "six days", after: "\na week" },
    text: "Outside these hours, call for emergencies: the message tells you what to do.",
    closedDay: "Closed · emergencies by phone",
    closureLabel: "Upcoming closure",
    closureText: "Closed on {date} for {reason}.",
    closureNote: "Updated from the dashboard.",
    noClosure: "No closures planned in the coming weeks.",
  },
  cta: {
    headline: { before: "See you ", accent: "soon", after: "" },
    text: "",
  },
};
