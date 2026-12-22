import type { PagesContent } from "@/lib/data/content-pages";
import { mapImage } from "@/lib/data/content-media";

export const faq: PagesContent["faq"] = {
  meta: {
    title: "Questions & réponses · Dentiste à Tanger",
    description:
      "Réservation, coût et assurance, première visite, enfants, urgences et vos données : les questions les plus posées à l'accueil, avec des réponses claires.",
  },
  headline: { before: "Bonnes\n", accent: "questions.", after: "" },
  intro:
    "Les questions que nous entendons le plus à l'accueil, avec des réponses claires. Vous ne trouvez pas la vôtre ? Posez-la sur WhatsApp.",
  searchLabel: "Rechercher dans les questions",
  searchPlaceholder: "Rechercher : assurance, enfants, douleur…",
  all: "Toutes",
  categoriesLabel: "Thèmes",
  empty: "Aucune question ne correspond à « {query} ».",
  emptyAction: "Demandez-nous sur WhatsApp",
  groups: [
    {
      id: "booking",
      label: "Réservation",
      items: [
        {
          id: "how-to-book",
          question: "Comment réserver une visite ?",
          answer:
            "En ligne, en une minute environ : choisissez le motif, un dentiste ou « le premier disponible », un jour libre dans le calendrier et une heure. Vous pouvez aussi appeler ou nous écrire sur WhatsApp.",
        },
        {
          id: "cancel-or-move",
          question: "Puis-je annuler ou déplacer mon rendez-vous ?",
          answer:
            "Oui, en ligne jusqu'à 24 heures avant, avec le lien de votre message de confirmation. Après, merci d'appeler le cabinet.",
        },
        {
          id: "email-needed",
          question: "Faut-il une adresse e-mail pour réserver ?",
          answer: "Non. Votre nom et votre numéro de téléphone suffisent. L'e-mail est facultatif.",
        },
        {
          id: "how-far-ahead",
          question: "Combien de temps à l'avance puis-je réserver ?",
          answer:
            "Jusqu'à 8 semaines à l'avance. Pour le jour même, appelez-nous : nous gardons du temps libre pour les urgences.",
        },
      ],
    },
    {
      id: "cost",
      label: "Coût, assurance & paiement",
      items: [
        {
          id: "insurance",
          question: "Acceptez-vous mon assurance ?",
          answer:
            "Nous travaillons avec l'AMO/CNSS, la CNOPS et la plupart des mutuelles privées, et nous remplissons vos feuilles de remboursement avec vous.",
        },
        {
          id: "treatment-cost",
          question: "Combien coûtera mon traitement ?",
          answer:
            "Cela dépend de vos besoins. Nous expliquons les options et le coût en personne, avant tout soin, pour que vous puissiez décider. Nous ne publions pas de tarifs : chaque bouche est différente.",
        },
        {
          id: "how-to-pay",
          question: "Comment puis-je payer ?",
          answer: "Au cabinet, en espèces ou par carte. Il n'y a pas de paiement en ligne.",
        },
      ],
    },
    {
      id: "first-visit",
      label: "Première visite",
      items: [
        {
          id: "first-visit-length",
          question: "Combien dure une première visite ?",
          answer:
            "Environ 30 minutes : nous parlons, nous examinons avec attention et nous expliquons le plan en mots simples.",
        },
        {
          id: "treatment-first-visit",
          question: "Commencerez-vous un traitement dès la première visite ?",
          answer:
            "Seulement si vous le souhaitez. En général, nous examinons, expliquons et planifions, et vous décidez chez vous.",
        },
        {
          id: "nervous",
          question: "J'ai peur. Que pouvez-vous faire ?",
          answer:
            "Dites-le dans votre note de réservation. Nous prévoyons plus de temps, convenons d'un signe pour arrêter avant de commencer, et vous pouvez venir accompagné.",
        },
      ],
    },
    {
      id: "children",
      label: "Enfants",
      items: [
        {
          id: "children-age",
          question: "À partir de quel âge les enfants peuvent-ils venir ?",
          answer:
            "Dès 3 ans, ou plus tôt si quelque chose vous inquiète. Les premières visites sont courtes et douces.",
        },
        {
          id: "children-braces",
          question: "Faites-vous de l'orthodontie pour les enfants ?",
          answer:
            "Oui. Le Dr Bennani reçoit enfants, ados et adultes pour les appareils et les aligneurs, le mardi et le jeudi.",
        },
      ],
    },
    {
      id: "emergencies",
      label: "Urgences",
      items: [
        {
          id: "toothache",
          question: "J'ai mal aux dents. Que dois-je faire ?",
          answer:
            "Appelez le cabinet. Nous gardons du temps chaque jour pour les urgences et vous disons quand venir. La page Urgences explique quoi faire en attendant.",
        },
        {
          id: "night-sunday",
          question: "Et si ça arrive la nuit ou le dimanche ?",
          answer:
            "Appelez le numéro du cabinet : le message vous dit quoi faire. En cas de gonflement important, de difficulté à respirer ou de blessure grave, appelez le 141 ou allez à l'hôpital.",
        },
      ],
    },
    {
      id: "privacy",
      label: "Confidentialité",
      items: [
        {
          id: "your-data",
          question: "Que faites-vous de mes données ?",
          answer:
            "Nous les utilisons uniquement pour vous réserver et vous soigner, et nous ne les vendons jamais. La page Confidentialité explique tout et vous permet de demander à les consulter, les corriger ou les supprimer.",
        },
      ],
    },
  ],
  cta: {
    headline: { before: "Encore une ", accent: "question ?", after: "" },
    text: "Khadija répond aux appels et aux messages WhatsApp pendant les heures d'ouverture, en cinq langues.",
    whatsapp: "Écrire sur WhatsApp",
    contact: "Page contact",
  },
};

export const contact: PagesContent["contact"] = {
  meta: {
    title: "Contact · Cabinet Dentaire Dr. Idrissi, Tanger",
    description:
      "Appelez, envoyez un message WhatsApp, écrivez ou passez au cabinet, au centre de Tanger. Vous avez mal ? Appelez, n'écrivez pas.",
  },
  headline: { before: "Parlons-\n", accent: "nous.", after: "" },
  intro:
    "Une question, une inquiétude, un changement de programme : écrivez, appelez ou passez. Pour un rendez-vous, {link} est le plus rapide.",
  introLink: "la réservation en ligne",
  channels: {
    call: { label: "Appeler", text: "Heures d'ouverture · urgences aussi" },
    whatsapp: {
      label: "WhatsApp",
      title: "Écrire à Khadija",
      text: "Répond en général dans l'heure",
    },
    email: { label: "E-mail", text: "Sous un jour ouvré" },
    visit: { label: "Venir", text: "1er étage", directions: "itinéraire" },
  },
  form: {
    title: "Envoyez-nous un message",
    required: "Les champs marqués * sont obligatoires.",
    fullName: "Nom complet",
    fullNamePlaceholder: "Nadia El Amrani",
    phone: "Téléphone",
    phonePlaceholder: "+212 6 00 00 00 00",
    email: "E-mail",
    emailHint: "Facultatif. Laissez vide et nous répondrons par téléphone ou WhatsApp.",
    emailPlaceholder: "vous@email.com",
    topic: "C'est à quel sujet ?",
    topics: {
      question: "Une question",
      appointment: "Mon rendez-vous",
      insurance: "Assurance",
      children: "Enfants",
      other: "Autre chose",
    },
    message: "Votre message",
    messagePlaceholder:
      "Écrivez votre question ici. Merci de ne pas inclure d'informations médicales.",
    consent: "J'accepte que le cabinet utilise mes coordonnées pour répondre à ce message.",
    consentLink: "Confidentialité & cookies",
    submit: "Envoyer le message",
    sending: "Envoi…",
    replyNote: "Nous répondons sous un jour ouvré.",
  },
  pain: {
    eyebrow: "Vous avez mal en ce moment ?",
    title: "N'écrivez pas. Appelez.",
    text: "Nous gardons du temps chaque jour pour les urgences.",
  },
  hoursTitle: "Heures d'ouverture",
  map: mapImage(
    "Plan du centre de Tanger avec le cabinet indiqué à l'immeuble Al Andalous, boulevard Pasteur, près de la place de France",
  ),
};

export const thankYou: PagesContent["thankYou"] = {
  meta: {
    title: "Message envoyé · Cabinet Dentaire Dr. Idrissi",
    description:
      "Votre message est arrivé au cabinet. Nous répondons sous un jour ouvré, par téléphone ou WhatsApp.",
  },
  eyebrow: "Message envoyé",
  headline: { before: "", accent: "Merci.", after: "" },
  text: "Votre message est arrivé chez Khadija, à l'accueil. Elle répond sous un jour ouvré, souvent bien plus tôt, par téléphone ou WhatsApp.",
  home: "Retour à l'accueil",
  book: "Réserver une visite",
  whileYouWait: "En attendant",
  links: {
    faq: "Les questions fréquentes",
    firstVisit: "Votre première visite",
    findUs: "Comment nous trouver",
  },
  pain: "Vous avez mal en ce moment ? N'attendez pas la réponse.",
  callUs: "Appelez-nous",
};
