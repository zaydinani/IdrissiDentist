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
  meta: { locale: "fr", needsTranslation: false },
  site: {
    title: "Cabinet Dentaire Dr. Idrissi · Tanger",
    description:
      "Un petit cabinet dentaire au centre de Tanger. Contrôles, soins des enfants, orthodontie et urgences, expliqués avant de commencer. Réservez en ligne.",
  },
  home: {
    title: "Dentiste au centre de Tanger · Dr. Idrissi",
    description:
      "Contrôles, soins des enfants, orthodontie et urgences au centre de Tanger. Options et coût expliqués avant tout soin. Réservez en ligne.",
    hero: {
      eyebrow: "Cabinet dentaire · Tanger · depuis 2019",
      headline: { before: "Une visite sereine, ", accent: "expliquée", after: " dès le départ." },
      intro:
        "Contrôles, soins des enfants, orthodontie et urgences dans un petit cabinet où rien ne commence avant que vous ayez compris.",
      watermark: "calme.",
      nextFreeLabel: "Prochain jour libre",
      sideEyebrow: "Réservez en une minute",
      sideTitle: "Choisissez le jour qui vous convient.",
      trust: "AMO · CNOPS · mutuelles · darija, FR, AR, EN, ES",
      portrait: photoSlot(
        "/images/home/hero-salma-idrissi",
        "Dr Salma Idrissi, souriante, en blouse blanche",
        "4:5",
      ),
    },
    about: {
      eyebrow: "Le cabinet",
      lead: "Un petit cabinet",
      middle: " au cœur de Tanger, où ",
      accent: "rien ne commence",
      afterAccent: " avant que vous ayez compris",
      end: " et que vous soyez d'accord.",
      stats: {
        since: "Au service des familles du centre de Tanger",
        dentists: "Dentistes qui vous connaissent par votre nom",
        languages: "Langues : darija, français, arabe, anglais, espagnol",
        firstVisit: "Pour une première visite, avec le temps de parler",
        minutesUnit: "min",
      },
    },
    care: {
      headingLines: ["Nos", "soins."],
      lead: "Six types de soins, un cabinet calme. Le coût est expliqué en personne, avant de commencer.",
      allLink: "Tous les soins",
      checkUps: {
        label: "N° 01 · Contrôles",
        title: "Contrôles",
        text: "Un examen complet, un détartrage et un plan clair. En général une seule visite.",
        photo: photoSlot(
          "/images/home/check-up",
          "Imane explique son contrôle à une patiente",
          "3:4",
        ),
      },
      fillings: {
        label: "N° 02 · Caries & dévitalisations",
        figure: "1–3",
        text: "visites pour sauver une dent",
      },
      orthodontics: {
        label: "N° 03 · Orthodontie",
        title: "Appareils & aligneurs",
        text: "Le mardi et le jeudi, avec le Dr Bennani",
        photo: photoSlot(
          "/images/home/aligners",
          "Une jeune femme tient un aligneur transparent",
          "1:1",
        ),
      },
      crowns: {
        label: "N° 04 · Couronnes & implants",
        titleLines: ["Reconstruire,", "pas à pas"],
        text: "Planifié ensemble, en général 2 visites",
      },
      children: {
        label: "N° 05 · Enfants",
        titleLines: ["Petits", "sourires"],
        text: "Des premières visites en douceur dès 3 ans",
      },
      emergencies: {
        titleLines: ["Urgen-", "ces"],
        text: "Appelez-nous : nous vous dirons quand venir aujourd'hui",
      },
    },
    firstVisit: {
      headline: { before: "Votre première visite, ", accent: "pas à pas", after: "." },
      intro:
        "Trente minutes sans se presser, en trois temps. Nous expliquons au fur et à mesure, et chaque décision reste la vôtre.",
      ticks: ["0 min", "10", "20", "30 min"],
      timeBarLabel:
        "Une première visite dure environ 30 minutes : 10 pour parler, 10 pour examiner, 10 pour planifier.",
      steps: [
        {
          title: "Parler",
          minutes: "10 min",
          text: "Avant le fauteuil, on s'assoit et on écoute : ce qui fait mal, ce qui vous inquiète, combien de détails vous voulez entendre.",
        },
        {
          title: "Examiner",
          minutes: "10 min",
          text: "Un examen attentif, et une radio seulement si elle est utile. Nous vous montrons ce que nous voyons, à l'écran.",
        },
        {
          title: "Planifier",
          minutes: "10 min",
          text: "Les options, le nombre de visites et le coût, en mots simples. Emportez le plan et décidez quand vous êtes prêt.",
        },
      ],
      cta: "Réserver une première visite",
      nervous:
        "Anxieux ? Dites-le dans la note de réservation. Nous prévoirons plus de temps et un signe simple pour faire une pause.",
    },
    beforeAfter: {
      eyebrow: "Avant & après",
      headline: { before: "Ce que quelques visites ", accent: "peuvent", after: " changer" },
      intro:
        "Faites glisser la poignée pour comparer. Partagé avec l'accord écrit de chaque patient. Les résultats varient d'un patient à l'autre.",
      before: "Avant",
      after: "Après",
      handle: "Comparer avant et après",
      withConsent: "avec accord",
      demoImages: "Images de démonstration, pas des résultats de patients",
    },
    team: {
      headline: { before: "Les personnes qui ", accent: "prendront soin", after: " de vous" },
      cta: "Découvrir l'équipe",
      listLabel: "Choisissez une personne",
      languagesLabel: "Langues",
      daysLabel: "Au cabinet",
      bookWith: "Réserver avec",
      spoken: { darija: "Darija", fr: "Français", ar: "Arabe", en: "Anglais", es: "Espagnol" },
    },
    testimonials: {
      headline: { before: "Avec les mots de ", accent: "nos patients", after: "" },
    },
    plans: {
      headline: { before: "Des plans clairs, ", accent: "sans surprise", after: "" },
      insuranceTitle: "Assurance & paiement",
      insuranceText:
        "Chaque traitement commence par un plan en mots simples, coût compris, avant que rien ne commence.",
      points: [
        "AMO/CNSS, CNOPS et la plupart des mutuelles privées",
        "Nous remplissons avec vous vos feuilles de remboursement",
        "Paiement au cabinet, en espèces ou par carte",
        "Annulation en ligne jusqu'à 24 heures avant",
      ],
      durationsCaption: "Combien de temps ça prend",
      columns: ["Soin", "Visite", "Visites"],
      rows: [
        { label: "Première visite & contrôle", visit: "30 min", visits: "1" },
        { label: "Détartrage", visit: "40 min", visits: "1" },
        { label: "Obturation", visit: "30–60 min", visits: "1" },
        { label: "Dévitalisation", visit: "60 min", visits: "2–3" },
        { label: "Couronne", visit: "60 min", visits: "2" },
        { label: "Aligneurs transparents", visit: "contrôles de 20 min", visits: "12–18 mois" },
      ],
      note: "Pas de tarifs en ligne : chaque bouche est différente, alors nous expliquons le coût en personne avant de commencer.",
    },
    visit: {
      eyebrow: "Nous rendre visite",
      floor: "1er étage",
      today: "Aujourd'hui",
      sundayNote: "Fermé",
      access: "Parking payant à 2 min · les taxis s'arrêtent devant la porte",
      directions: "Itinéraire",
      photo: photoSlot(
        "/images/home/waiting-room",
        "La salle d'attente : un canapé gris sous des dessins de dents encadrés",
        "4:5",
      ),
    },
    booking: {
      eyebrow: "Réserver une visite",
      live: "En direct",
      headline: { before: "Choisissez l'heure qui ", accent: "vous convient", after: "" },
      reasonLabel: "C'est pour quoi ?",
      reasons: [
        { id: "check-ups", label: "Contrôle" },
        { id: "cleaning", label: "Détartrage" },
        { id: "children", label: "Enfants" },
        { id: "orthodontics", label: "Orthodontie" },
        { id: "emergencies", label: "Mal de dents" },
      ],
      nextLabel: "Prochains créneaux libres",
      none: "Aucun créneau en ligne dans les 8 prochaines semaines. Appelez-nous.",
      urgentTitle: "Vous avez mal ? N'attendez pas un créneau.",
      urgentText: "Appelez-nous maintenant. Nous vous dirons quand venir.",
      callPrefix: "Appeler",
      ctaPrefix: "Réserver",
      ctaFallback: "Ouvrir le calendrier",
      note: "Aucun paiement en ligne · annulation en ligne jusqu'à 24 heures avant",
      calendarLink: "Voir tout le calendrier",
    },
    faq: {
      headline: { before: "Bonnes ", accent: "questions", after: "" },
      intro: "Celles que nous entendons le plus à l'accueil.",
      allLink: "Toutes les questions",
      items: [
        {
          id: "insurance",
          question: "Acceptez-vous mon assurance ?",
          answer:
            "Oui. Nous acceptons l'AMO/CNSS, la CNOPS et la plupart des mutuelles privées, et nous remplissons vos feuilles de remboursement avec vous.",
        },
        {
          id: "cost",
          question: "Combien coûtera ma visite ?",
          answer:
            "Cela dépend de vos besoins. Nous expliquons les options et le coût avant tout soin, et vous payez au cabinet.",
        },
        {
          id: "first-visit",
          question: "Combien dure une première visite ?",
          answer:
            "Environ 30 minutes : nous parlons, nous examinons avec attention et nous expliquons le plan en mots simples.",
        },
        {
          id: "children",
          question: "À partir de quel âge les enfants peuvent-ils venir ?",
          answer:
            "Dès 3 ans, ou plus tôt si quelque chose vous inquiète. Les premières visites sont courtes et douces.",
        },
      ],
    },
  },
};

export default content;
