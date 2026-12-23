/**
 * Demo seed for the fictional Cabinet Dentaire Dr. Idrissi. Every person, photo and
 * quote is invented and marked placeholder: true; build:release fails until replaced.
 */
import { photoSlot } from "../content-media";
import type { LocalizedText, Media, ServiceId, Weekday, WeeklyHours } from "../schemas";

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
  photo: SeedMedia;
  placeholder: boolean;
}

/** Seed photos carry their alt text in all three languages; the repositories pick one. */
export type SeedMedia = Omit<Media, "alt"> & { alt: LocalizedText };

const placeholderPhoto = (
  slug: string,
  alt: LocalizedText,
  ratio: Media["ratio"] = "3:4",
): SeedMedia => ({ ...photoSlot(`/images/${slug}`, alt.en, ratio), alt });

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
  {
    monthDay: "01-01",
    reason: { en: "New Year's Day", fr: "Nouvel An", ar: "رأس السنة الميلادية" },
  },
  {
    monthDay: "01-11",
    reason: {
      en: "Independence Manifesto Day",
      fr: "Manifeste de l'Indépendance",
      ar: "ذكرى تقديم وثيقة الاستقلال",
    },
  },
  {
    monthDay: "01-14",
    reason: { en: "Amazigh New Year", fr: "Nouvel An amazigh", ar: "رأس السنة الأمازيغية" },
  },
  { monthDay: "05-01", reason: { en: "Labour Day", fr: "Fête du Travail", ar: "عيد الشغل" } },
  { monthDay: "07-30", reason: { en: "Throne Day", fr: "Fête du Trône", ar: "عيد العرش" } },
  {
    monthDay: "08-14",
    reason: {
      en: "Oued Ed-Dahab Day",
      fr: "Journée de Oued Ed-Dahab",
      ar: "ذكرى استرجاع وادي الذهب",
    },
  },
  {
    monthDay: "08-20",
    reason: {
      en: "Revolution of the King and the People",
      fr: "Révolution du Roi et du Peuple",
      ar: "ذكرى ثورة الملك والشعب",
    },
  },
  { monthDay: "08-21", reason: { en: "Youth Day", fr: "Fête de la Jeunesse", ar: "عيد الشباب" } },
  {
    monthDay: "11-06",
    reason: { en: "Green March", fr: "Marche verte", ar: "ذكرى المسيرة الخضراء" },
  },
  {
    monthDay: "11-18",
    reason: { en: "Independence Day", fr: "Fête de l'Indépendance", ar: "عيد الاستقلال" },
  },
];

export const seedPeople: SeedPerson[] = [
  {
    id: "salma-idrissi",
    name: "Dr. Salma Idrissi",
    role: {
      en: "General dentist · Founder",
      fr: "Dentiste généraliste · Fondatrice",
      ar: "طبيبة أسنان عامة · المؤسِّسة",
    },
    bio: {
      en: "Dr. Idrissi opened the clinic in 2019. She is known for explaining every step before she starts, and for her patience with nervous patients and children.",
      fr: "Le Dr Idrissi a ouvert le cabinet en 2019. Elle est connue pour expliquer chaque étape avant de commencer, et pour sa patience avec les patients anxieux et les enfants.",
      ar: "افتتحت الدكتورة إدريسي العيادة سنة 2019. وهي معروفة بشرح كل خطوة قبل أن تبدأ، وبصبرها مع المرضى القلقين والأطفال.",
    },
    languages: ["darija", "fr", "ar", "es"],
    workDays: [1, 2, 3, 4, 5, 6],
    bookable: true,
    photo: placeholderPhoto("team/salma-idrissi", {
      en: "Dr. Salma Idrissi in a white coat, smiling",
      fr: "Le Dr Salma Idrissi en blouse blanche, souriante",
      ar: "الدكتورة سلمى إدريسي بالوزرة البيضاء، مبتسمة",
    }),
    placeholder: true,
  },
  {
    id: "youssef-bennani",
    name: "Dr. Youssef Bennani",
    role: { en: "Orthodontist", fr: "Orthodontiste", ar: "أخصائي تقويم الأسنان" },
    bio: {
      en: "Dr. Bennani looks after braces and clear aligners for teenagers and adults. He plans each treatment with you, visit by visit.",
      fr: "Le Dr Bennani s'occupe des appareils et des aligneurs transparents pour ados et adultes. Il planifie chaque traitement avec vous, visite par visite.",
      ar: "يتكفل الدكتور بناني بالتقويم الثابت والقوالب الشفافة للمراهقين والكبار. يخطط لكل علاج معك، زيارة بزيارة.",
    },
    languages: ["darija", "fr", "ar", "en"],
    workDays: [2, 4],
    bookable: true,
    photo: placeholderPhoto("team/youssef-bennani", {
      en: "Dr. Youssef Bennani in a white coat",
      fr: "Le Dr Youssef Bennani en blouse blanche",
      ar: "الدكتور يوسف بناني بالوزرة البيضاء",
    }),
    placeholder: true,
  },
  {
    id: "imane",
    name: "Imane",
    role: { en: "Dental assistant", fr: "Assistante dentaire", ar: "مساعدة طبيب الأسنان" },
    bio: {
      en: "Imane prepares the room, stays with you during treatment and explains aftercare.",
      fr: "Imane prépare la salle, reste avec vous pendant le soin et explique les suites.",
      ar: "تحضّر إيمان الغرفة، وتبقى معك أثناء العلاج، وتشرح لك ما تفعله بعده.",
    },
    languages: ["darija", "fr", "ar"],
    workDays: [1, 2, 3, 4, 5, 6],
    bookable: false,
    photo: placeholderPhoto("team/imane", {
      en: "Imane, dental assistant",
      fr: "Imane, assistante dentaire",
      ar: "إيمان، مساعدة طبيب الأسنان",
    }),
    placeholder: true,
  },
  {
    id: "khadija",
    name: "Khadija",
    role: { en: "Reception", fr: "Accueil", ar: "الاستقبال" },
    bio: {
      en: "Khadija welcomes you, plans your visits and helps with insurance forms.",
      fr: "Khadija vous accueille, planifie vos visites et aide pour les formulaires d'assurance.",
      ar: "تستقبلك خديجة، وتنظم زياراتك، وتساعدك في استمارات التأمين.",
    },
    languages: ["darija", "fr", "ar", "es"],
    workDays: [1, 2, 3, 4, 5, 6],
    bookable: false,
    photo: placeholderPhoto("team/khadija", {
      en: "Khadija at the reception desk",
      fr: "Khadija à l'accueil",
      ar: "خديجة في مكتب الاستقبال",
    }),
    placeholder: true,
  },
];

export const seedServices: SeedService[] = [
  {
    id: "check-ups",
    name: { en: "Check-ups & cleaning", fr: "Contrôle & détartrage", ar: "الفحص والتنظيف" },
    summary: {
      en: "A full look, a clean and a clear plan.",
      fr: "Un examen complet, un détartrage et un plan clair.",
      ar: "فحص كامل، وتنظيف، وخطة واضحة.",
    },
    typicalVisits: { en: "Usually one visit", fr: "En général une visite", ar: "عادةً زيارة واحدة" },
    durationMinutes: 30,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: true,
    order: 1,
  },
  {
    id: "cleaning",
    name: { en: "Cleaning", fr: "Détartrage", ar: "التنظيف" },
    summary: {
      en: "Tartar removed and teeth polished, so your brushing can keep up.",
      fr: "Le tartre retiré et les dents polies, pour que votre brossage suive.",
      ar: "إزالة الجير وتلميع الأسنان، ليبقى تنظيفك بالفرشاة فعّالًا.",
    },
    typicalVisits: { en: "Usually one visit", fr: "En général une visite", ar: "عادةً زيارة واحدة" },
    durationMinutes: 40,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: true,
    order: 2,
  },
  {
    id: "fillings",
    name: {
      en: "Fillings & root canals",
      fr: "Caries & dévitalisations",
      ar: "الحشوات وعلاج العصب",
    },
    summary: {
      en: "Repair a tooth and keep it, explained step by step.",
      fr: "Réparer une dent et la garder, expliqué pas à pas.",
      ar: "إصلاح السن والاحتفاظ بها، مع شرح كل خطوة.",
    },
    typicalVisits: { en: "1–3 visits", fr: "1 à 3 visites", ar: "1–3 زيارات" },
    durationMinutes: 60,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: true,
    order: 3,
  },
  {
    id: "orthodontics",
    name: { en: "Braces & aligners", fr: "Appareils & aligneurs", ar: "التقويم والقوالب الشفافة" },
    summary: {
      en: "Straighter teeth for teenagers and adults, planned together.",
      fr: "Des dents alignées pour ados et adultes, planifiées ensemble.",
      ar: "أسنان مستقيمة للمراهقين والكبار، بخطة نضعها معًا.",
    },
    typicalVisits: {
      en: "Check-ups every 4–8 weeks, 12–18 months",
      fr: "Contrôles toutes les 4 à 8 semaines, 12 à 18 mois",
      ar: "مراقبة كل 4–8 أسابيع، لمدة 12–18 شهرًا",
    },
    durationMinutes: 30,
    practitionerIds: ["youssef-bennani"],
    bookableOnline: true,
    order: 4,
  },
  {
    id: "crowns-implants",
    name: {
      en: "Crowns, bridges & implants",
      fr: "Couronnes, bridges & implants",
      ar: "التيجان والجسور والزرعات",
    },
    summary: {
      en: "Rebuild a damaged or missing tooth, step by step.",
      fr: "Reconstruire une dent abîmée ou manquante, pas à pas.",
      ar: "إعادة بناء سن متضررة أو مفقودة، خطوة بخطوة.",
    },
    typicalVisits: {
      en: "Usually 2 visits for a crown",
      fr: "En général 2 visites pour une couronne",
      ar: "عادةً زيارتان للتاج",
    },
    durationMinutes: 60,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: true,
    order: 5,
  },
  {
    id: "children",
    name: { en: "Children's care", fr: "Soins des enfants", ar: "علاج الأطفال" },
    summary: {
      en: "Gentle first visits from age 3, with a parent in the room.",
      fr: "Des premières visites en douceur dès 3 ans, avec un parent dans la salle.",
      ar: "زيارات أولى لطيفة من 3 سنوات، مع أحد الوالدين في الغرفة.",
    },
    typicalVisits: { en: "Usually one visit", fr: "En général une visite", ar: "عادةً زيارة واحدة" },
    durationMinutes: 30,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: true,
    order: 6,
  },
  {
    id: "emergencies",
    name: { en: "Emergencies", fr: "Urgences", ar: "الحالات المستعجلة" },
    summary: {
      en: "Toothache or a broken tooth: call us and we tell you when to come.",
      fr: "Mal de dents ou dent cassée : appelez-nous, nous vous disons quand venir.",
      ar: "ألم في الأسنان أو سن مكسورة: اتصل بنا وسنخبرك متى تأتي.",
    },
    typicalVisits: { en: "Call the clinic", fr: "Appelez le cabinet", ar: "اتصل بالعيادة" },
    durationMinutes: 30,
    practitionerIds: ["salma-idrissi"],
    bookableOnline: false,
    order: 7,
  },
];

export const seedTestimonials = [
  {
    id: "meryem",
    quote: {
      en: "I was scared of the dentist for years. Dr. Idrissi explained every step before she started and checked on me the whole time.",
      fr: "J'ai eu peur du dentiste pendant des années. Le Dr Idrissi m'a expliqué chaque étape avant de commencer et a pris de mes nouvelles tout du long.",
      ar: "كنت أخاف من طبيب الأسنان لسنوات. شرحت لي الدكتورة إدريسي كل خطوة قبل أن تبدأ، وظلّت تطمئن عليّ طوال الوقت.",
    },
    author: "Meryem B.",
    context: undefined,
    placeholder: true,
  },
  {
    id: "anas",
    quote: {
      en: "My son cried on his first visit. Now he asks when he can go back. They are so patient with children.",
      fr: "Mon fils a pleuré à sa première visite. Maintenant, il demande quand il peut y retourner. Ils sont tellement patients avec les enfants.",
      ar: "بكى ابني في زيارته الأولى. والآن يسأل متى يمكنه العودة. إنهم صبورون جدًا مع الأطفال.",
    },
    author: "Anas E.",
    context: { en: "parent", fr: "parent", ar: "أحد الوالدين" },
    placeholder: true,
  },
  {
    id: "fatima",
    quote: {
      en: "I booked from abroad before my summer trip. They planned my visits around my dates, and everything was ready when I arrived.",
      fr: "J'ai réservé depuis l'étranger avant mes vacances d'été. Ils ont organisé mes visites selon mes dates, et tout était prêt à mon arrivée.",
      ar: "حجزت من الخارج قبل سفري في الصيف. نظّموا زياراتي حسب تواريخي، وكان كل شيء جاهزًا عند وصولي.",
    },
    author: "Fatima Z.",
    context: undefined,
    placeholder: true,
  },
];

export const seedBeforeAfter = [
  {
    id: "front-crown",
    treatment: {
      en: "Crowns on worn teeth",
      fr: "Couronnes sur des dents usées",
      ar: "تيجان على أسنان متآكلة",
    },
    visits: { en: "4 visits", fr: "4 visites", ar: "4 زيارات" },
    before: placeholderPhoto(
      "before-after/front-crown-before",
      {
        en: "Demo image, not a patient result: worn, stained teeth with a gap at the front",
        fr: "Image de démonstration, pas un résultat de patient : dents usées et tachées, avec un espace devant",
        ar: "صورة توضيحية، وليست نتيجة لمريض: أسنان متآكلة ومصفرة مع فراغ في الأمام",
      },
      "4:3",
    ),
    after: placeholderPhoto(
      "before-after/front-crown-after",
      {
        en: "Demo image, not a patient result: the same smile with even, white crowns",
        fr: "Image de démonstration, pas un résultat de patient : le même sourire avec des couronnes blanches et régulières",
        ar: "صورة توضيحية، وليست نتيجة لمريض: نفس الابتسامة بتيجان بيضاء ومنتظمة",
      },
      "4:3",
    ),
    placeholder: true,
  },
  {
    id: "veneers",
    treatment: {
      en: "Veneers on stained, uneven teeth",
      fr: "Facettes sur des dents tachées et irrégulières",
      ar: "قشور خزفية على أسنان مصطبغة وغير منتظمة",
    },
    visits: { en: "3 visits", fr: "3 visites", ar: "3 زيارات" },
    before: placeholderPhoto(
      "before-after/veneers-before",
      {
        en: "Demo image, not a patient result: stained, uneven and chipped front teeth",
        fr: "Image de démonstration, pas un résultat de patient : dents de devant tachées, irrégulières et ébréchées",
        ar: "صورة توضيحية، وليست نتيجة لمريض: أسنان أمامية مصطبغة وغير منتظمة ومكسورة الأطراف",
      },
      "4:3",
    ),
    after: placeholderPhoto(
      "before-after/veneers-after",
      {
        en: "Demo image, not a patient result: the same smile with even, white veneers",
        fr: "Image de démonstration, pas un résultat de patient : le même sourire avec des facettes blanches et régulières",
        ar: "صورة توضيحية، وليست نتيجة لمريض: الابتسامة نفسها بقشور خزفية بيضاء ومنتظمة",
      },
      "4:3",
    ),
    placeholder: true,
  },
];
