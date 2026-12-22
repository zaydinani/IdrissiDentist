import type { PagesContent } from "@/lib/data/content-pages";

export const legal: PagesContent["legal"] = {
  meta: {
    title: "Mentions légales & conditions · Cabinet Dentaire Dr. Idrissi",
    description:
      "Mentions légales, conditions d'utilisation, conditions de réservation et accessibilité du site du Cabinet Dentaire Dr. Idrissi, Tanger.",
  },
  headline: { before: "Mentions légales\n& ", accent: "conditions", after: "" },
  updated: "Dernière mise à jour : 1er décembre 2026",
  notice: {
    label: "Texte modèle.",
    text: "Chaque information du cabinet sur cette page doit être vérifiée, et la page entière relue par un juriste au Maroc avant la mise en ligne.",
  },
  tocLabel: "Sur cette page",
  privacyLink: "Confidentialité & cookies",
  notice01: {
    title: "Mentions légales",
    rows: [
      { label: "Cabinet", text: "Cabinet Dentaire Dr. Salma Idrissi" },
      {
        label: "Adresse",
        text: "Immeuble Al Andalous, 48 boulevard Pasteur, 1er étage, 90000 Tanger, Maroc",
      },
      {
        label: "Inscription professionnelle",
        text: "Ordre National des Médecins Dentistes, n° 2147",
      },
      {
        label: "Identifiants de l'entreprise",
        text: "ICE 002847315000062 · IF 40215837 · Patente 50417286",
      },
      { label: "Directrice de la publication", text: "Dr Salma Idrissi" },
      { label: "Contact", text: "+212 5 39 94 27 18 · contact@cabinet-idrissi.ma" },
      {
        label: "Hébergement",
        text: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
      },
    ],
    note: "Ce site donne des informations générales sur le cabinet et permet aux patients de prendre rendez-vous. Conformément au code de déontologie des médecins dentistes, il ne contient ni publicité ni tarifs.",
  },
  terms: {
    title: "Conditions d'utilisation",
    intro: "En utilisant ce site, vous acceptez ces conditions.",
    items: [
      "Les informations de ce site sont générales. Elles ne constituent pas un diagnostic et ne remplacent pas une consultation.",
      "Les textes, photos et le logo appartiennent au Cabinet Dentaire Dr. Salma Idrissi. Merci de ne pas les copier sans autorisation.",
      "Nous veillons à ce que le site soit exact et disponible, sans pouvoir garantir qu'il soit toujours sans erreur.",
      "Les liens vers d'autres sites sont donnés pour votre commodité. Nous ne sommes pas responsables de leur contenu.",
      "Ces conditions relèvent du droit marocain. Les tribunaux de Tanger sont compétents.",
    ],
  },
  booking: {
    title: "Conditions de réservation",
    cards: [
      {
        value: "24 h",
        text: "Annulation ou modification en ligne jusqu'à 24 heures avant. Ensuite, merci d'appeler.",
      },
      { value: "8 semaines", text: "Vous pouvez réserver jusqu'à 8 semaines à l'avance." },
      {
        value: "Aucun paiement en ligne",
        text: "Vous payez au cabinet, une fois le coût expliqué.",
      },
      {
        value: "15 min",
        text: "Au-delà de 15 minutes de retard, nous devrons peut-être déplacer votre visite.",
      },
    ],
    note: "Rendez-vous manqués sans prévenir : après deux absences, nous pourrons vous demander de réserver par téléphone. Les urgences se gèrent par téléphone, pas par la réservation en ligne.",
  },
  accessibility: {
    title: "Accessibilité",
    text: "Nous voulons que chacun puisse utiliser ce site. Il est conçu pour suivre les règles WCAG 2.1 AA : contrastes lisibles, navigation au clavier, textes alternatifs pour les images et arabe de droite à gauche.",
    note: "Au cabinet : 1er étage, avec ascenseur. Si quelque chose sur le site ou au cabinet vous est difficile à utiliser, dites-le-nous à contact@cabinet-idrissi.ma ou au +212 5 39 94 27 18 et nous vous aiderons.",
  },
};

export const privacy: PagesContent["privacy"] = {
  meta: {
    title: "Confidentialité & cookies · Cabinet Dentaire Dr. Idrissi",
    description:
      "Les données que le cabinet collecte, pourquoi, combien de temps et qui les voit. Vos droits selon la loi 09-08, les cookies et un formulaire de demande.",
  },
  headline: { before: "Vos données,\n", accent: "bien gardées.", after: "" },
  side: "Nous collectons seulement ce qu'il faut pour vous réserver et vous soigner. Nous ne les vendons jamais. Dernière mise à jour : 1er décembre 2026.",
  notice: {
    label: "Texte modèle.",
    text: "Vérifiez chaque information, déclarez le traitement à la CNDP (loi 09-08) et faites relire la page avant la mise en ligne.",
  },
  cards: [
    {
      title: "Ce que nous collectons",
      text: "Nom, téléphone, e-mail si vous le donnez, le motif de votre visite et la note que vous écrivez. Au cabinet : votre dossier dentaire.",
    },
    {
      title: "Pourquoi",
      text: "Pour réserver vos visites et vous les rappeler, vous soigner en sécurité et respecter nos obligations légales de cabinet de santé.",
    },
    {
      title: "Combien de temps",
      text: "Données de réservation : 24 mois après votre dernière visite. Dossiers dentaires : aussi longtemps que la loi marocaine l'exige pour les dossiers médicaux.",
    },
    {
      title: "Qui les voit",
      text: "Seulement notre équipe, ainsi que notre hébergeur (Vercel) et notre fournisseur d'e-mails (Resend), qui agissent selon nos instructions.",
    },
    {
      title: "Vos droits",
      text: "Consulter, corriger ou supprimer vos données, ou vous opposer à leur utilisation. Utilisez le formulaire ci-dessous. Vous pouvez aussi contacter la CNDP.",
    },
    {
      title: "Sécurité",
      text: "Connexions chiffrées, accès limité selon le rôle et sauvegardes régulières. Déclaration CNDP n° D-GC-318/2025.",
    },
  ],
  cookies: {
    title: "Cookies",
    change: "Modifier les cookies",
    columns: ["Type", "Rôle", "Durée", "État"],
    rows: [
      {
        id: "essential",
        type: "Essentiels",
        purpose: "Font fonctionner les étapes de réservation et le choix de la langue.",
        duration: "Session",
      },
      {
        id: "preferences",
        type: "Préférences",
        purpose: "Retiennent votre choix de cookies et le thème clair ou sombre.",
        duration: "6 mois",
      },
      {
        id: "statistics",
        type: "Statistiques",
        purpose:
          "Comptent les visites de façon anonyme pour améliorer le site (Plausible Analytics).",
        duration: "13 mois",
      },
    ],
    note: "Les statistiques sont désactivées sauf si vous les activez. Jamais de cookies publicitaires.",
    alwaysOn: "Toujours actifs",
  },
  request: {
    eyebrow: "Demande sur vos données",
    headline: { before: "Une question sur\n", accent: "vos données.", after: "" },
    text: "Nous répondons sous 30 jours. Nous pourrons vous demander de confirmer votre identité au cabinet avant de transmettre un dossier dentaire.",
    kindLabel: "Que souhaitez-vous faire ?",
    kinds: {
      access: "Consulter mes données",
      correction: "Les corriger",
      deletion: "Les supprimer",
      objection: "M'opposer à leur utilisation",
    },
    fullName: "Nom complet",
    phone: "Téléphone utilisé pour réserver",
    email: "E-mail",
    emailHint: "Facultatif.",
    details: "Précisions",
    detailsHint: "Facultatif",
    detailsPlaceholder: "Dites-nous ce qui peut nous aider",
    consent: "J'accepte que le cabinet utilise ces informations pour répondre à ma demande.",
    submit: "Envoyer ma demande",
    sending: "Envoi…",
    successTitle: "Demande reçue",
    successText:
      "Votre référence est {reference}. Nous répondons sous 30 jours, par téléphone ou e-mail.",
  },
};
