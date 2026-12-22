import type { PagesContent } from "@/lib/data/content-pages";

export const book: PagesContent["book"] = {
  meta: {
    title: "Réserver une visite · Cabinet Dentaire Dr. Idrissi",
    description:
      "Réservez une visite chez le dentiste au centre de Tanger en une minute : le soin, un dentiste, un jour libre et une heure. Aucun paiement en ligne.",
  },
  headline: { before: "Réserver une ", accent: "visite", after: "" },
  side: "Environ une minute · aucun paiement en ligne",
  steps: ["Soin", "Dentiste", "Jour", "Heure", "Coordonnées", "Confirmer"],
  stepsLabel: "Étapes de la réservation",
  stepOf: "Étape {current} sur {total}",
  continue: "Continuer",
  back: "Retour",
  edit: "Modifier",
  treatment: {
    title: "Pour quoi est la visite ?",
    options: [
      {
        id: "check-ups",
        label: "Contrôle / je ne sais pas",
        detail: "30 min · un bon point de départ",
      },
      { id: "cleaning", label: "Détartrage", detail: "40 min" },
      { id: "fillings", label: "Carie ou dévitalisation", detail: "30–60 min" },
      { id: "children", label: "Visite d'un enfant", detail: "20–30 min · dès 3 ans" },
      {
        id: "orthodontics",
        label: "Consultation d'orthodontie",
        detail: "30 min · appareils, aligneurs",
      },
      { id: "crowns-implants", label: "Consultation couronne ou implant", detail: "30 min" },
      { id: "emergencies", label: "Mal de dents ou urgence", detail: "Appelez-nous, le jour même" },
    ],
    emergencyTitle: "Vous avez mal ? N'attendez pas un créneau en ligne.",
    emergencyText:
      "Appelez-nous maintenant : nous vous dirons quand venir, en général le jour même.",
  },
  dentist: {
    title: "Qui souhaitez-vous voir ?",
    firstAvailable: "Le premier disponible",
    firstAvailableDetail: "Le créneau le plus proche avec le bon dentiste",
    worksOn: "Au cabinet {days}",
    orthoNote: "L'orthodontie se fait avec le Dr Bennani, le mardi et le jeudi.",
  },
  day: {
    title: "Choisissez un jour",
    previous: "Mois précédent",
    next: "Mois suivant",
    legend: {
      free: "Libre",
      full: "Complet",
      closed: "Fermé",
      today: "Aujourd'hui : appelez-nous",
    },
    todayNote: "Aujourd'hui ne se réserve pas en ligne. Pour aujourd'hui, appelez-nous.",
    windowNote: "Vous pouvez réserver jusqu'à 8 semaines à l'avance.",
    loadError: "Le calendrier n'a pas pu se charger.",
    retry: "Réessayer",
  },
  time: {
    title: "Choisissez une heure",
    morning: "Matin",
    afternoon: "Après-midi",
    taken: "Pris",
    none: "Plus de créneau libre ce jour-là. Choisissez un autre jour.",
    saturdayNote: "Le samedi, uniquement le matin.",
    loadError: "Les horaires de ce jour n'ont pas pu se charger.",
  },
  details: {
    title: "Vos coordonnées",
    fullName: "Nom complet",
    phone: "Téléphone",
    phoneHint: "Nous confirmons et vous rappelons le rendez-vous à ce numéro.",
    email: "E-mail",
    emailHint: "Facultatif.",
    forChild: "Je réserve pour un enfant",
    childName: "Prénom de l'enfant",
    note: "Note pour le cabinet",
    noteHint: "Facultatif. Merci de ne pas partager d'informations médicales ici.",
    noteCounter: "{count} / {max}",
    reminder: "Langue du rappel",
    consent: "J'accepte que le cabinet utilise mes coordonnées pour gérer ce rendez-vous.",
    consentLink: "Confidentialité & cookies",
  },
  review: {
    title: "Vérifier et confirmer",
    rows: {
      treatment: "Soin",
      dentist: "Dentiste",
      when: "Quand",
      name: "Nom",
      phone: "Téléphone",
      note: "Note",
    },
    confirm: "Confirmer la réservation",
    confirming: "Réservation…",
    slotTaken: "Quelqu'un vient de prendre ce créneau. Choisissez-en un autre.",
    chooseAnother: "Choisir une autre heure",
    failed: "Votre réservation n'a pas pu être enregistrée. Réessayez ou appelez-nous.",
  },
  summary: {
    title: "Votre visite",
    treatment: "Soin",
    dentist: "Dentiste",
    day: "Jour",
    time: "Heure",
    empty: "—",
  },
  reassurance: [
    "Annulation en ligne jusqu'à 24 heures avant",
    "Aucun paiement en ligne, vous payez au cabinet",
    "Rappel par e-mail ou WhatsApp",
  ],
};

export const confirmed: PagesContent["confirmed"] = {
  meta: {
    title: "Réservation reçue · Cabinet Dentaire Dr. Idrissi",
    description:
      "Votre demande de réservation est arrivée au cabinet. Nous confirmerons par téléphone ou WhatsApp.",
  },
  eyebrow: "Réservation reçue",
  before: "À ",
  after: ".",
  text: "Nous confirmerons par téléphone ou WhatsApp et vous le rappellerons la veille.",
  where: "Où",
  reference: "Référence de réservation",
  addToCalendar: "Ajouter au calendrier",
  directions: "Itinéraire",
  change: "Modifier ou annuler",
  bring: {
    title: "À apporter",
    items: [
      "Votre carte d'identité",
      "Votre carte d'assurance",
      "Vos anciennes radios, si vous en avez",
      "Le nom de vos médicaments",
    ],
  },
  arrive: "Merci d'arriver 5 minutes en avance. Annulation en ligne jusqu'à 24 heures avant.",
  firstVisitLink: "Comment se passe une première visite",
  missing: {
    title: "Nous ne trouvons pas cette réservation",
    text: "Le lien est peut-être incomplet. Si vous venez de réserver, vérifiez le message que nous vous avons envoyé, ou appelez-nous.",
    book: "Réserver une visite",
  },
};

export const manage: PagesContent["manage"] = {
  meta: {
    title: "Votre rendez-vous · Cabinet Dentaire Dr. Idrissi",
    description: "Déplacez ou annulez votre visite en ligne jusqu'à 24 heures avant.",
  },
  eyebrow: "Votre rendez-vous",
  hello: "Bonjour ",
  helloAfter: ".",
  reference: "Réf.",
  footnote:
    "Cette page s'ouvre depuis le lien de votre message de confirmation. Le lien ne fonctionne plus après votre visite.",
  upcoming: {
    title: "Besoin de changer quelque chose ?",
    text: "Vous pouvez déplacer ou annuler votre visite ici jusqu'à 24 heures avant.",
    reschedule: "Choisir une autre heure",
    cancel: "Annuler ma visite",
  },
  reschedulePanel: {
    title: "Choisissez une nouvelle heure",
    text: "Les prochains créneaux libres pour le même soin :",
    fullCalendar: "Voir tout le calendrier",
    confirm: "Déplacer ma visite",
    none: "Aucun créneau en ligne dans les 8 prochaines semaines. Appelez-nous.",
  },
  cancelPanel: {
    title: "Annuler cette visite ?",
    reason: "Motif",
    reasonHint: "Facultatif. Cela nous aide à nous organiser.",
    confirm: "Oui, annuler ma visite",
    keep: "Garder ma visite",
  },
  rescheduled: {
    title: "Votre visite a été déplacée.",
    text: "Nous vous la rappellerons la veille.",
  },
  cancelled: {
    title: "Votre visite est annulée.",
    text: "Merci de nous avoir prévenus. Le créneau est maintenant libre pour quelqu'un d'autre.",
    book: "Réserver une autre visite",
  },
  locked: {
    title: "Moins de 24 heures avant la visite",
    text: "Les changements se font maintenant par téléphone, pour que le créneau profite à quelqu'un d'autre. Appelez-nous ou envoyez-nous un message WhatsApp.",
  },
  past: {
    title: "Cette visite est passée.",
    text: "Nous espérons qu'elle s'est bien passée. Réservez la prochaine quand vous voulez.",
    book: "Réserver une visite",
  },
  invalid: {
    title: "Ce lien ne fonctionne plus",
    text: "Il est peut-être incomplet, ou la visite est passée. Appelez-nous, nous vous aiderons.",
    home: "Retour à l'accueil",
  },
  failed: "Cela n'a pas fonctionné. Réessayez ou appelez-nous.",
  with: "avec",
  minutes: "environ {minutes} minutes",
};
