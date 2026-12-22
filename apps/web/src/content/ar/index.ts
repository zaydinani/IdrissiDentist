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
  meta: { locale: "ar", needsTranslation: false },
  site: {
    title: "عيادة الدكتورة إدريسي لطب الأسنان · طنجة",
    description:
      "عيادة أسنان صغيرة في وسط طنجة. فحوصات، علاج الأطفال، تقويم الأسنان والحالات المستعجلة، مع شرح كل شيء قبل البدء. احجز عبر الإنترنت.",
  },
  home: {
    title: "طبيبة أسنان في وسط طنجة · د. إدريسي",
    description:
      "فحوصات، علاج الأطفال، تقويم الأسنان والحالات المستعجلة في وسط طنجة. نشرح الخيارات والتكلفة قبل أي علاج. احجز موعدك عبر الإنترنت.",
    hero: {
      eyebrow: "عيادة أسنان · طنجة · منذ 2019",
      headline: { before: "زيارة هادئة، ", accent: "مشروحة", after: " من البداية." },
      intro:
        "فحوصات، علاج الأطفال، تقويم الأسنان والحالات المستعجلة في عيادة صغيرة لا يبدأ فيها أي شيء قبل أن تفهمه.",
      watermark: "هدوء.",
      nextFreeLabel: "أقرب يوم متاح",
      sideEyebrow: "احجز في دقيقة",
      sideTitle: "اختر اليوم الذي يناسبك.",
      trust: "AMO · CNOPS · التعاضديات · الدارجة، الفرنسية، العربية، الإنجليزية، الإسبانية",
      portrait: photoSlot(
        "/images/home/hero-salma-idrissi",
        "الدكتورة سلمى إدريسي مبتسمة وذراعاها متشابكتان",
        "4:5",
      ),
    },
    about: {
      eyebrow: "عن العيادة",
      lead: "عيادة صغيرة",
      middle: " في قلب طنجة، حيث ",
      accent: "لا يبدأ أي شيء",
      afterAccent: " قبل أن تفهمه",
      end: " وتشعر بالارتياح له.",
      stats: {
        since: "نعتني بالعائلات في وسط طنجة",
        dentists: "أطباء أسنان يعرفونك باسمك",
        languages: "اللغات: الدارجة، الفرنسية، العربية، الإنجليزية، الإسبانية",
        firstVisit: "لزيارة أولى، مع وقت كافٍ للحديث",
        minutesUnit: "دقيقة",
      },
    },
    care: {
      headingLines: ["ما", "نقدّمه."],
      lead: "ستة أنواع من العلاج في عيادة هادئة. نشرح التكلفة شخصيًا قبل أن نبدأ.",
      allLink: "كل العلاجات",
      checkUps: {
        label: "رقم 01 · الفحوصات",
        title: "الفحوصات",
        text: "فحص كامل، تنظيف وخطة واضحة. عادةً زيارة واحدة.",
        photo: photoSlot("/images/home/check-up", "إيمان تشرح لمريضة مراحل فحصها", "3:4"),
      },
      fillings: {
        label: "رقم 02 · الحشوات وعلاج العصب",
        figure: "1–3",
        text: "زيارات لإنقاذ سن",
      },
      orthodontics: {
        label: "رقم 03 · التقويم",
        title: "التقويم والقوالب الشفافة",
        text: "الثلاثاء والخميس، مع الدكتور بناني",
        photo: photoSlot("/images/home/aligners", "شابة تحمل قالب تقويم شفافًا", "1:1"),
      },
      crowns: {
        label: "رقم 04 · التيجان والزرعات",
        titleLines: ["إعادة البناء،", "خطوة بخطوة"],
        text: "نخطط لها معًا، عادةً زيارتان",
      },
      children: {
        label: "رقم 05 · الأطفال",
        titleLines: ["ابتسامات", "صغيرة"],
        text: "زيارات أولى لطيفة ابتداءً من 3 سنوات",
      },
      emergencies: {
        titleLines: ["حالات", "مستعجلة"],
        text: "اتصل بنا: سنخبرك متى يمكنك الحضور اليوم",
      },
    },
    firstVisit: {
      headline: { before: "زيارتك الأولى، ", accent: "خطوة بخطوة", after: "." },
      intro: "ثلاثون دقيقة دون استعجال، في ثلاث مراحل. نشرح لك كل خطوة، ويبقى القرار دائمًا لك.",
      ticks: ["0 د", "10", "20", "30 د"],
      timeBarLabel: "تستغرق الزيارة الأولى حوالي 30 دقيقة: 10 للحديث، 10 للفحص، 10 للتخطيط.",
      steps: [
        {
          title: "نتحدث",
          minutes: "10 دقائق",
          text: "قبل الكرسي، نجلس ونستمع: ما الذي يؤلمك، وما الذي يقلقك، وكم من التفاصيل تريد أن تسمع.",
        },
        {
          title: "نفحص",
          minutes: "10 دقائق",
          text: "فحص دقيق، وصورة أشعة فقط عند الحاجة. نريك ما نراه على الشاشة.",
        },
        {
          title: "نخطط",
          minutes: "10 دقائق",
          text: "الخيارات، وعدد الزيارات، والتكلفة، بكلمات بسيطة. خذ الخطة معك وقرّر عندما تكون مستعدًا.",
        },
      ],
      cta: "احجز زيارة أولى",
      nervous:
        "تشعر بالتوتر؟ اذكر ذلك في ملاحظة الحجز. سنخصص وقتًا أطول ونتفق على إشارة بسيطة للتوقف.",
    },
    beforeAfter: {
      eyebrow: "قبل وبعد",
      headline: { before: "ما يمكن أن ", accent: "تغيّره", after: " بضع زيارات" },
      intro: "اسحب المقبض للمقارنة. تُعرض بموافقة مكتوبة من كل مريض. تختلف النتائج من مريض إلى آخر.",
      before: "قبل",
      after: "بعد",
      handle: "قارن بين قبل وبعد",
      withConsent: "بموافقة",
      demoImages: "صور توضيحية، وليست نتائج مرضى",
    },
    team: {
      headline: { before: "الأشخاص الذين ", accent: "سيعتنون", after: " بك" },
      cta: "تعرّف على الفريق",
      listLabel: "اختر شخصًا لتقرأ عنه",
      languagesLabel: "اللغات",
      daysLabel: "في العيادة",
      bookWith: "احجز مع",
      spoken: {
        darija: "الدارجة",
        fr: "الفرنسية",
        ar: "العربية",
        en: "الإنجليزية",
        es: "الإسبانية",
      },
    },
    testimonials: {
      headline: { before: "بكلمات ", accent: "مرضانا", after: "" },
    },
    plans: {
      headline: { before: "خطط واضحة، ", accent: "بلا مفاجآت", after: "" },
      insuranceTitle: "التأمين والأداء",
      insuranceText: "يبدأ كل علاج بخطة بكلمات بسيطة، تشمل التكلفة، قبل أن يبدأ أي شيء.",
      points: [
        "AMO/CNSS وCNOPS ومعظم التعاضديات الخاصة",
        "نملأ معك استمارات الاسترجاع",
        "الأداء في العيادة، نقدًا أو بالبطاقة",
        "الإلغاء عبر الإنترنت حتى 24 ساعة قبل الموعد",
      ],
      durationsCaption: "كم يستغرق كل علاج",
      columns: ["العلاج", "مدة الزيارة", "عدد الزيارات"],
      rows: [
        { label: "الزيارة الأولى والفحص", visit: "30 دقيقة", visits: "1" },
        { label: "التنظيف", visit: "40 دقيقة", visits: "1" },
        { label: "الحشوة", visit: "30–60 دقيقة", visits: "1" },
        { label: "علاج العصب", visit: "60 دقيقة", visits: "2–3" },
        { label: "التاج", visit: "60 دقيقة", visits: "2" },
        { label: "القوالب الشفافة", visit: "مراقبة 20 دقيقة", visits: "12–18 شهرًا" },
      ],
      note: "لا توجد لائحة أسعار على الإنترنت: كل فم مختلف، لذلك نشرح التكلفة شخصيًا قبل أن نبدأ.",
    },
    visit: {
      eyebrow: "زورونا",
      floor: "الطابق الأول",
      today: "اليوم",
      sundayNote: "مغلق",
      access: "موقف سيارات بالأداء على بعد دقيقتين · سيارات الأجرة تتوقف أمام الباب",
      directions: "الاتجاهات",
      photo: photoSlot(
        "/images/home/waiting-room",
        "قاعة الانتظار: أريكة رمادية تحت رسومات أسنان مؤطرة",
        "4:5",
      ),
    },
    booking: {
      eyebrow: "احجز زيارة",
      live: "مباشر",
      headline: { before: "اختر الوقت الذي ", accent: "يناسبك", after: "" },
      reasonLabel: "ما سبب الزيارة؟",
      reasons: [
        { id: "check-ups", label: "فحص" },
        { id: "cleaning", label: "تنظيف" },
        { id: "children", label: "الأطفال" },
        { id: "orthodontics", label: "التقويم" },
        { id: "emergencies", label: "ألم في الأسنان" },
      ],
      nextLabel: "أقرب الأوقات المتاحة",
      none: "لا توجد أوقات متاحة عبر الإنترنت في الأسابيع الثمانية القادمة. يرجى الاتصال بنا.",
      urgentTitle: "تتألم؟ لا تنتظر موعدًا.",
      urgentText: "اتصل بنا الآن. سنخبرك متى يمكنك الحضور.",
      callPrefix: "اتصل",
      ctaPrefix: "احجز",
      ctaFallback: "افتح التقويم",
      note: "لا أداء عبر الإنترنت · الإلغاء عبر الإنترنت حتى 24 ساعة قبل الموعد",
      calendarLink: "عرض التقويم كاملًا",
    },
    faq: {
      headline: { before: "أسئلة ", accent: "مهمة", after: "" },
      intro: "الأسئلة التي نسمعها أكثر في الاستقبال.",
      allLink: "كل الأسئلة",
      items: [
        {
          id: "insurance",
          question: "هل تقبلون تأميني؟",
          answer:
            "نعم. نقبل AMO/CNSS وCNOPS ومعظم التعاضديات الخاصة، ونملأ معك استمارات الاسترجاع.",
        },
        {
          id: "cost",
          question: "كم ستكلف زيارتي؟",
          answer:
            "يعتمد ذلك على ما تحتاجه. نشرح الخيارات والتكلفة قبل أي علاج، والأداء يكون في العيادة.",
        },
        {
          id: "first-visit",
          question: "كم تستغرق الزيارة الأولى؟",
          answer: "حوالي 30 دقيقة: نتحدث، نفحص بعناية، ونشرح الخطة بكلمات بسيطة.",
        },
        {
          id: "children",
          question: "من أي عمر يمكن للأطفال الحضور؟",
          answer:
            "ابتداءً من 3 سنوات، أو قبل ذلك إذا كان هناك ما يقلقك. الزيارات الأولى قصيرة ولطيفة.",
        },
      ],
    },
  },
};

export default content;
