import type { PagesContent } from "@/lib/data/content-pages";
import { photoSlot } from "@/lib/data/content-media";

export const care: PagesContent["care"] = {
  meta: {
    title: "Soins dentaires à Tanger · Dr. Idrissi",
    description:
      "Contrôles, caries, soins des enfants, orthodontie et couronnes au centre de Tanger. Options et coût expliqués avant de commencer.",
  },
  headline: { before: "Soins", accent: ".", after: "" },
  sideHeadline: {
    before: "Six types de soins pour toute la famille, ",
    accent: "expliqués simplement",
    after: ".",
  },
  sideText:
    "Chaque traitement commence de la même façon : nous examinons, nous expliquons les options et le coût, et vous décidez. Rien ne commence avant que vous soyez prêt.",
  filterLabel: "Afficher les soins pour",
  filters: {
    everyday: "Courants",
    children: "Enfants",
    straightening: "Alignement",
    rebuilding: "Reconstruction",
    urgent: "Urgent",
  },
  all: "Tous",
  count: "{count, plural, one {# soin} other {# soins}}",
  viewTreatment: "Voir le soin",
  bookThis: "Réserver",
  emergency: {
    name: "Urgences",
    text: "Mal de dents, dent cassée ou gonflement ? N'attendez pas un créneau en ligne : appelez, nous vous recevons aujourd'hui.",
    whatToDo: "Que faire en attendant",
  },
  promise: {
    eyebrow: "Chaque soin, la même promesse",
    items: [
      {
        title: "Nous expliquons d'abord",
        text: "Ce que nous voyons, ce que cela signifie et les options possibles, dans votre langue.",
      },
      {
        title: "Le coût, avant de commencer",
        text: "Le nombre de visites et le coût sont clairs avant tout traitement.",
      },
      {
        title: "Vous décidez",
        text: "Emportez le plan, posez vos questions, et commencez seulement quand vous êtes prêt.",
      },
    ],
  },
  cta: {
    headline: { before: "Vous ne savez pas ", accent: "de quoi vous avez besoin ?", after: "" },
    text: "Réservez un contrôle. En 30 minutes, nous examinons, expliquons ce que nous voyons et proposons la suite, s'il y en a une.",
    book: "Réserver un contrôle",
    ask: "Poser une question",
  },
};

const checkUps: PagesContent["treatment"]["items"]["check-ups"] = {
  meta: {
    title: "Contrôle & détartrage à Tanger · Dr. Idrissi",
    description:
      "Un examen complet des dents et des gencives, un détartrage en douceur et un plan clair. En général une visite, tous les 6 à 12 mois.",
  },
  category: "everyday",
  categoryLabel: "Soins courants",
  name: "Contrôle & détartrage",
  headline: { before: "Contrôle\n& ", accent: "détartrage", after: "" },
  intro:
    "Un examen complet des dents et des gencives, un détartrage en douceur et un plan clair en mots simples. La visite dont on a le plus souvent besoin.",
  summary:
    "Un examen complet des dents et des gencives, un détartrage en douceur et un plan clair.",
  facts: ["En général 1 visite", "30–40 min", "Tous les 6–12 mois"],
  tags: ["Contrôle", "Détartrage", "Radios", "Soin des gencives"],
  photo: photoSlot(
    "/images/care/check-ups",
    "Imane explique un contrôle avec une maquette de dents",
    "3:4",
  ),
  whatItIs: {
    lead: {
      before: "Un contrôle repère les petits problèmes ",
      accent: "avant qu'ils fassent mal",
      after:
        ". Le détartrage enlève le tartre que la brosse n'atteint pas. Ensemble, ils gardent les soins petits et simples.",
    },
    body: "Nous examinons chaque dent, vos gencives et votre occlusion. Si nous voyons quelque chose, nous vous le montrons à l'écran et l'expliquons. Si tout va bien, nous vous le disons aussi, et quand revenir.",
  },
  steps: {
    headline: { before: "Comment ça se passe, ", accent: "pas à pas", after: "" },
    total: "Environ 35 minutes en tout",
    items: [
      {
        minutes: 5,
        label: "5 min",
        title: "On parle",
        text: "Ce qui fait mal, ce qui vous inquiète ou ce qui a changé.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Dents & gencives",
        text: "Chaque dent, vos gencives et votre occlusion, en douceur.",
      },
      {
        minutes: 5,
        label: "5 min",
        title: "Radio, si besoin",
        text: "Faible dose, seulement si elle nous aide à mieux voir.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Le détartrage",
        text: "Le tartre est retiré, puis un polissage. Levez la main pour faire une pause.",
      },
      {
        minutes: 5,
        label: "5 min",
        title: "Votre plan",
        text: "Ce que nous avons vu, la suite, et quand revenir.",
      },
    ],
  },
  answers: [
    {
      label: "Est-ce que ça fait mal ?",
      title: "En général, non.",
      text: "Le détartrage peut gratter un peu sur des gencives sensibles. Dites-le-nous, et nous ralentissons ou faisons une pause.",
    },
    {
      label: "À quelle fréquence ?",
      title: "Tous les 6 à 12 mois.",
      text: "Nous vous disons ce qui convient à votre bouche, et Khadija vous envoie un rappel le moment venu.",
    },
    {
      label: "Assurance ?",
      title: "En général couvert.",
      text: "Les contrôles font partie de la plupart des couvertures AMO, CNOPS et mutuelles. Nous remplissons les formulaires avec vous.",
    },
  ],
  durations: [
    { label: "Contrôle", visit: "30 min", visits: "1" },
    { label: "Contrôle & détartrage", visit: "40 min", visits: "1" },
  ],
  faq: {
    headline: { before: "Questions ", accent: "sur les contrôles", after: "" },
    items: [
      {
        id: "years-since-check-up",
        question: "Mon dernier contrôle date de plusieurs années. Est-ce un problème ?",
        answer:
          "Pas du tout, et nous ne jugeons pas. Nous partons de là où vous en êtes, expliquons ce que nous trouvons et planifions la suite ensemble.",
      },
      {
        id: "x-ray-every-time",
        question: "Faut-il une radio à chaque fois ?",
        answer:
          "Non. Nous en faisons une seulement si elle nous aide à voir ce que l'œil ne voit pas, et nous vous expliquons pourquoi avant.",
      },
      {
        id: "children-same-visit",
        question: "Puis-je amener mes enfants à la même visite ?",
        answer:
          "Oui. Réservez une visite enfant juste après la vôtre, ou dites-le dans la note de réservation et nous prévoirons le temps.",
      },
      {
        id: "find-something",
        question: "Et si vous trouvez quelque chose ?",
        answer:
          "Nous vous le montrons à l'écran, expliquons les options et le coût, et vous décidez. Rien n'est soigné le jour même sauf si vous le souhaitez.",
      },
    ],
  },
  dentistId: "salma-idrissi",
  bookService: "check-ups",
  book: "Réserver un contrôle",
  oftenNext: ["fillings", "children", "orthodontics"],
  band: {
    headline: { before: "Réserver un ", accent: "contrôle", after: "" },
    text: "Choisissez l'un des prochains créneaux libres, ou voyez tout le calendrier.",
  },
};

const fillings: PagesContent["treatment"]["items"]["fillings"] = {
  meta: {
    title: "Caries & dévitalisations à Tanger · Dr. Idrissi",
    description:
      "Stopper la carie tôt et garder la dent. Obturations couleur dent et dévitalisations, avec anesthésie d'abord et des vérifications en cours.",
  },
  category: "everyday",
  categoryLabel: "Soins courants",
  name: "Caries & dévitalisations",
  headline: { before: "Caries &\n", accent: "dévitalisations", after: "" },
  intro:
    "Stopper la carie tôt et sauver la dent. Nous anesthésions la zone d'abord et vérifions avec vous en cours de route.",
  summary:
    "Stopper la carie tôt et sauver la dent, avec anesthésie d'abord et des vérifications en cours.",
  facts: ["1–3 visites", "30–60 min", "Anesthésie d'abord"],
  tags: ["Obturations couleur dent", "Dévitalisation", "Extraction"],
  photo: photoSlot(
    "/images/care/fillings",
    "Imane montre où se place une obturation sur une maquette de dents",
    "3:4",
  ),
  whatItIs: {
    lead: {
      before: "Une obturation répare un petit trou. Une dévitalisation ",
      accent: "sauve une dent",
      after: " quand l'intérieur est infecté, pour que vous puissiez la garder.",
    },
    body: "Nous retirons la carie, puis reconstruisons la dent avec un matériau couleur dent. Quand le nerf est touché, une dévitalisation nettoie et scelle l'intérieur en une à trois visites.",
  },
  steps: {
    headline: { before: "Comment ça se passe, ", accent: "pas à pas", after: "" },
    total: "30 à 60 minutes par visite",
    items: [
      {
        minutes: 5,
        label: "5 min",
        title: "On explique",
        text: "Ce que nous avons vu sur la radio, et les options.",
      },
      {
        minutes: 5,
        label: "5 min",
        title: "Anesthésie",
        text: "Nous attendons que la zone soit complètement endormie.",
      },
      {
        minutes: 20,
        label: "20 min",
        title: "Nettoyer & obturer",
        text: "La carie est retirée, la dent reconstruite en couches.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Vérifier l'occlusion",
        text: "Nous ajustons jusqu'à ce que vos dents se touchent normalement.",
      },
    ],
  },
  answers: [
    {
      label: "Est-ce que ça fait mal ?",
      title: "Vous sentirez une pression.",
      text: "La zone est endormie avant de commencer. Levez la main à tout moment et nous arrêtons.",
    },
    {
      label: "Combien de temps ça tient ?",
      title: "Des années.",
      text: "Avec le brossage et des contrôles réguliers, une obturation dure en général longtemps.",
    },
    {
      label: "Assurance ?",
      title: "Souvent couvert.",
      text: "Les obturations et dévitalisations font partie de la plupart des couvertures. Nous expliquons ce qui est pris en charge avant de commencer.",
    },
  ],
  durations: [
    { label: "Obturation", visit: "30–60 min", visits: "1" },
    { label: "Dévitalisation", visit: "60 min", visits: "2–3" },
  ],
  faq: {
    headline: { before: "Questions ", accent: "sur les caries", after: "" },
    items: [
      {
        id: "filling-colour",
        question: "L'obturation va-t-elle se voir ?",
        answer: "Non. Nous utilisons un matériau couleur dent, assorti à la vôtre.",
      },
      {
        id: "eat-after-filling",
        question: "Quand puis-je manger après une obturation ?",
        answer:
          "Quand l'anesthésie s'est dissipée, en général dans les deux heures. Nous vous le disons le jour même.",
      },
      {
        id: "root-canal-or-extraction",
        question: "Pourquoi sauver la dent plutôt que l'enlever ?",
        answer:
          "Garder sa propre dent vaut en général la peine. Nous expliquons les deux options, le nombre de visites et le coût de chacune, et vous décidez.",
      },
    ],
  },
  dentistId: "salma-idrissi",
  bookService: "fillings",
  book: "Réserver une visite",
  oftenNext: ["check-ups", "crowns-implants", "children"],
  band: {
    headline: { before: "Réserver une ", accent: "visite", after: "" },
    text: "Choisissez l'un des prochains créneaux libres, ou voyez tout le calendrier.",
  },
};

const children: PagesContent["treatment"]["items"]["children"] = {
  meta: {
    title: "Dentiste pour enfants à Tanger · Dr. Idrissi",
    description:
      "Des premières visites courtes et ludiques dès 3 ans, avec un parent dans la salle, pour que le dentiste devienne normal.",
  },
  category: "children",
  categoryLabel: "Enfants",
  name: "Soins des enfants",
  headline: { before: "Soins des\n", accent: "enfants", after: "" },
  intro:
    "Des premières visites courtes et ludiques dès 3 ans, pour que le dentiste devienne normal. Un parent reste dans la salle.",
  summary:
    "Des premières visites courtes et ludiques dès 3 ans, pour que le dentiste devienne normal.",
  facts: ["Dès 3 ans", "20–30 min", "Un parent dans la salle"],
  tags: ["Première visite", "Contrôles", "Scellements", "Fluor"],
  photo: photoSlot("/images/care/children", "Une petite fille sourit dans le fauteuil", "3:4"),
  whatItIs: {
    lead: {
      before: "Une première visite, c'est surtout ",
      accent: "se sentir à l'aise",
      after: " : un tour de fauteuil, compter les dents et regarder ensemble.",
    },
    body: "Nous suivons le rythme de votre enfant. S'il n'est pas prêt pour quelque chose, nous arrêtons et réessayons la prochaine fois. Les petits problèmes repérés tôt restent petits.",
  },
  steps: {
    headline: { before: "Comment ça se passe, ", accent: "pas à pas", after: "" },
    total: "Environ 25 minutes en tout",
    items: [
      {
        minutes: 5,
        label: "5 min",
        title: "Bonjour",
        text: "Rencontrer l'équipe, essayer le fauteuil, appuyer sur les boutons.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Compter les dents",
        text: "Un examen tout doux avec un miroir et une lumière.",
      },
      {
        minutes: 5,
        label: "5 min",
        title: "Conseils de brossage",
        text: "Quelques conseils simples pour la maison, pour l'enfant et le parent.",
      },
      {
        minutes: 5,
        label: "5 min",
        title: "La prochaine fois",
        text: "Quand revenir, et ce que nous ferons alors.",
      },
    ],
  },
  answers: [
    {
      label: "Est-ce que ça fait mal ?",
      title: "Non.",
      text: "Une première visite, c'est un examen et une discussion. Rien n'est soigné sans l'accord du parent.",
    },
    {
      label: "À quelle fréquence ?",
      title: "Tous les 6 mois.",
      text: "Des visites courtes et régulières rendent le cabinet familier et repèrent les problèmes tôt.",
    },
    {
      label: "Assurance ?",
      title: "En général couvert.",
      text: "Les contrôles des enfants font partie de la plupart des couvertures. Nous remplissons les formulaires avec vous.",
    },
  ],
  durations: [
    { label: "Première visite", visit: "20 min", visits: "1" },
    { label: "Contrôle enfant", visit: "30 min", visits: "1" },
  ],
  faq: {
    headline: { before: "Questions ", accent: "des parents", after: "" },
    items: [
      {
        id: "child-first-visit-age",
        question: "Quand mon enfant doit-il venir pour la première fois ?",
        answer: "Dès 3 ans, ou plus tôt si quelque chose vous inquiète.",
      },
      {
        id: "child-nervous",
        question: "Mon enfant a peur. Que puis-je faire ?",
        answer:
          "Dites-le dans la note de réservation. Nous prévoyons un peu plus de temps et ne forçons jamais rien : si ce n'est pas aujourd'hui, ce sera la prochaine fois.",
      },
      {
        id: "parent-in-room",
        question: "Puis-je rester dans la salle ?",
        answer: "Oui. Un parent reste avec l'enfant pendant toute la visite.",
      },
    ],
  },
  dentistId: "salma-idrissi",
  bookService: "children",
  book: "Réserver une visite enfant",
  oftenNext: ["check-ups", "orthodontics", "fillings"],
  band: {
    headline: { before: "Réserver une ", accent: "visite enfant", after: "" },
    text: "Choisissez l'un des prochains créneaux libres, ou voyez tout le calendrier.",
  },
};

const orthodontics: PagesContent["treatment"]["items"]["orthodontics"] = {
  meta: {
    title: "Appareils & aligneurs à Tanger · Dr. Bennani",
    description:
      "Appareils et aligneurs transparents pour enfants, ados et adultes, planifiés visite par visite avec le Dr Bennani, le mardi et le jeudi.",
  },
  category: "straightening",
  categoryLabel: "Alignement",
  name: "Orthodontie",
  headline: { before: "Appareils &\n", accent: "aligneurs", after: "" },
  intro:
    "Appareils et aligneurs transparents pour enfants, ados et adultes, avec des contrôles courts et réguliers. Le Dr Bennani planifie chaque étape avec vous.",
  summary:
    "Appareils et aligneurs transparents pour enfants, ados et adultes, avec des contrôles courts et réguliers.",
  facts: ["12–18 mois", "Contrôles de 20 min", "Mar & jeu"],
  tags: ["Appareils", "Aligneurs transparents", "Contentions"],
  photo: photoSlot(
    "/images/care/orthodontics",
    "Le Dr Bennani montre un scan des dents à l'écran",
    "3:4",
  ),
  whatItIs: {
    lead: {
      before: "Des dents alignées sont plus faciles à nettoyer et ",
      accent: "plus confortables",
      after: " pour mordre. Les appareils ou les aligneurs les déplacent lentement, petit à petit.",
    },
    body: "La première consultation, c'est un examen, des photos et un plan à l'écran. Vous voyez la durée prévue, la fréquence des visites et le coût, avant que rien ne commence.",
  },
  steps: {
    headline: { before: "La première consultation, ", accent: "pas à pas", after: "" },
    total: "Environ 30 minutes",
    items: [
      {
        minutes: 10,
        label: "10 min",
        title: "On écoute",
        text: "Ce qui vous gêne, et ce que vous aimeriez changer.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Photos & examen",
        text: "Vos dents et votre occlusion, et une radio si besoin.",
      },
      {
        minutes: 10,
        label: "10 min",
        title: "Votre plan",
        text: "Appareil ou aligneurs, la durée et le coût.",
      },
    ],
  },
  answers: [
    {
      label: "Est-ce que ça fait mal ?",
      title: "Quelques jours sensibles.",
      text: "Les dents sont sensibles quelques jours après chaque réglage. Ça passe vite.",
    },
    {
      label: "À quelle fréquence ?",
      title: "Toutes les 4 à 8 semaines.",
      text: "Des contrôles courts le mardi ou le jeudi, pendant 12 à 18 mois dans la plupart des cas.",
    },
    {
      label: "Assurance ?",
      title: "Ça dépend.",
      text: "Certaines couvertures prennent en charge l'orthodontie des enfants. Nous vérifions la vôtre et remplissons les formulaires avec vous.",
    },
  ],
  durations: [
    { label: "Première consultation", visit: "30 min", visits: "1" },
    { label: "Contrôle régulier", visit: "20 min", visits: "toutes les 4–8 semaines" },
    { label: "Traitement complet", visit: "—", visits: "12–18 mois" },
  ],
  faq: {
    headline: { before: "Questions ", accent: "sur l'orthodontie", after: "" },
    items: [
      {
        id: "braces-or-aligners",
        question: "Appareil ou aligneurs transparents ?",
        answer:
          "Les deux fonctionnent. Les aligneurs sont presque invisibles et s'enlèvent pour manger ; l'appareil convient à plus de cas. Le Dr Bennani vous explique ce qui vous correspond.",
      },
      {
        id: "braces-age",
        question: "Suis-je trop âgé pour un appareil ?",
        answer: "Non. Beaucoup de nos patients en orthodontie sont des adultes.",
      },
      {
        id: "ortho-days",
        question: "Quels jours le Dr Bennani est-il au cabinet ?",
        answer:
          "Le mardi et le jeudi. La réservation en ligne n'affiche que ces jours pour l'orthodontie.",
      },
    ],
  },
  dentistId: "youssef-bennani",
  bookService: "orthodontics",
  book: "Réserver une consultation",
  oftenNext: ["check-ups", "children", "crowns-implants"],
  band: {
    headline: { before: "Réserver une ", accent: "consultation", after: "" },
    text: "Choisissez l'un des prochains créneaux libres avec le Dr Bennani, ou voyez tout le calendrier.",
  },
};

const crowns: PagesContent["treatment"]["items"]["crowns-implants"] = {
  meta: {
    title: "Couronnes, bridges & implants à Tanger · Dr. Idrissi",
    description:
      "Reconstruire une dent abîmée ou remplacer une dent manquante, planifié ensemble pas à pas. En général deux visites pour une couronne.",
  },
  category: "rebuilding",
  categoryLabel: "Reconstruction",
  name: "Couronnes, bridges & implants",
  headline: { before: "Couronnes, bridges\n& ", accent: "implants", after: "" },
  intro:
    "Reconstruire une dent abîmée ou remplacer une dent manquante, planifié ensemble pas à pas.",
  summary:
    "Reconstruire une dent abîmée ou remplacer une dent manquante, planifié ensemble pas à pas.",
  facts: ["2 visites ou plus", "60 min", "Planifié à l'écran"],
  tags: ["Couronnes", "Bridges", "Implants", "Prothèses"],
  photo: photoSlot(
    "/images/care/crowns-implants",
    "La salle de soins, le fauteuil et l'écran prêts",
    "3:4",
  ),
  whatItIs: {
    lead: {
      before: "Une couronne recouvre une dent fragile comme un capuchon. Un bridge ou un implant ",
      accent: "comble un espace",
      after: " pour mordre et sourire sans y penser.",
    },
    body: "Nous regardons les options avec vous à l'écran : ce que chacune implique, le nombre de visites, la durée de vie et le coût. Vous emportez le plan et vous décidez.",
  },
  steps: {
    headline: { before: "Une couronne, ", accent: "pas à pas", after: "" },
    total: "Deux visites d'environ 60 minutes",
    items: [
      {
        minutes: 10,
        label: "10 min",
        title: "Le plan",
        text: "Options, visites et coût, à l'écran.",
      },
      {
        minutes: 30,
        label: "30 min",
        title: "Préparer & mesurer",
        text: "La dent est préparée et mesurée ; vous repartez avec une couronne provisoire.",
      },
      {
        minutes: 20,
        label: "20 min",
        title: "Poser la couronne",
        text: "Deuxième visite : la couronne est vérifiée, posée et l'occlusion ajustée.",
      },
    ],
  },
  answers: [
    {
      label: "Est-ce que ça fait mal ?",
      title: "Endormi, puis sensible.",
      text: "La zone est endormie pendant le soin. Elle peut être sensible un jour ou deux après.",
    },
    {
      label: "Combien de temps ça tient ?",
      title: "Des années.",
      text: "Bien entretenus, couronnes et implants durent longtemps. Nous vous expliquons ce qui aide.",
    },
    {
      label: "Assurance ?",
      title: "En partie couvert.",
      text: "Les couvertures varient beaucoup ici. Nous expliquons ce que la vôtre prend en charge avant que vous décidiez.",
    },
  ],
  durations: [
    { label: "Couronne", visit: "60 min", visits: "2" },
    { label: "Bridge", visit: "60 min", visits: "2–3" },
    { label: "Implant", visit: "60 min", visits: "3 ou plus, sur quelques mois" },
  ],
  faq: {
    headline: { before: "Questions ", accent: "sur les couronnes", after: "" },
    items: [
      {
        id: "crown-colour",
        question: "Une couronne ressemblera-t-elle à mes autres dents ?",
        answer: "Oui. La teinte est choisie selon vos dents avant sa fabrication.",
      },
      {
        id: "implant-time",
        question: "Combien de temps prend un implant ?",
        answer:
          "Quelques mois en tout, car l'os a besoin de temps pour cicatriser autour de l'implant. Le calendrier figure dans votre plan.",
      },
      {
        id: "crown-temporary",
        question: "Aurai-je un trou entre les deux visites ?",
        answer: "Non. Vous repartez de la première visite avec une couronne provisoire.",
      },
    ],
  },
  dentistId: "salma-idrissi",
  bookService: "crowns-implants",
  book: "Réserver une consultation",
  oftenNext: ["fillings", "check-ups", "orthodontics"],
  band: {
    headline: { before: "Réserver une ", accent: "consultation", after: "" },
    text: "Choisissez l'un des prochains créneaux libres, ou voyez tout le calendrier.",
  },
};

export const treatment: PagesContent["treatment"] = {
  whatItIs: "Qu'est-ce que c'est",
  whoDoesIt: "Qui s'en occupe",
  meetTeam: "Découvrir l'équipe",
  oftenNext: { before: "Souvent ", accent: "ensuite", after: "" },
  allTreatments: "Tous les soins",
  durationsCaption: "Combien de temps ça prend",
  durationColumns: ["Soin", "Visite", "Visites"],
  fullCalendar: "Tout le calendrier",
  noTimes: "Aucun créneau en ligne dans les 8 prochaines semaines. Appelez-nous.",
  items: {
    "check-ups": checkUps,
    fillings,
    children,
    orthodontics,
    "crowns-implants": crowns,
  },
};
