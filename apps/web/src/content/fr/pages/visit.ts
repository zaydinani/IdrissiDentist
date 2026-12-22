import type { PagesContent } from "@/lib/data/content-pages";
import { mapImage, photoSlot } from "@/lib/data/content-media";

export const emergencies: PagesContent["emergencies"] = {
  meta: {
    title: "Urgence dentaire à Tanger · Appelez le Dr Idrissi",
    description:
      "Mal de dents, dent cassée ou gonflement : appelez le cabinet, nous vous disons quand venir. Que faire en attendant.",
  },
  headline: { before: "Vous avez mal ?\n", accent: "Appelez-nous.", after: "" },
  intro:
    "N'attendez pas un créneau en ligne. Nous gardons du temps libre chaque jour pour les urgences, et nous vous disons au téléphone quand venir.",
  callLabel: "Appeler le cabinet",
  whatsapp: "Ou envoyer un message WhatsApp",
  redFlag: {
    lead: "Allez aux urgences d'un hôpital ou appelez le 141 (SAMU)",
    text: "si le gonflement gêne la respiration ou la déglutition, en cas de forte fièvre avec gonflement du visage, après un choc violent à la tête ou à la mâchoire, ou si un saignement ne s'arrête pas après 20 minutes de pression ferme.",
  },
  picker: {
    headline: { before: "Que s'est-il ", accent: "passé ?", after: "" },
    intro:
      "Choisissez ce qui correspond le mieux pour savoir quoi faire en attendant. Ensuite, appelez-nous.",
    label: "Que s'est-il passé ?",
    avoid: "À éviter",
    scenarios: [
      {
        id: "toothache",
        label: "Mal de dents",
        title: "Forte douleur dentaire",
        urgency: "Appelez aujourd'hui",
        steps: [
          "Rincez-vous doucement la bouche à l'eau tiède.",
          "Passez le fil dentaire autour de la dent au cas où un aliment serait coincé.",
          "Appliquez du froid sur la joue, 15 minutes à la fois.",
          "Contre la douleur, suivez la notice ou demandez à un pharmacien.",
        ],
        avoid:
          "Mettre de l'aspirine ou quelque chose de chaud directement sur la dent ou la gencive.",
      },
      {
        id: "broken-tooth",
        label: "Dent cassée ou ébréchée",
        title: "Dent cassée ou ébréchée",
        urgency: "Appelez aujourd'hui",
        steps: [
          "Gardez les morceaux dans un mouchoir propre et humide ou un peu de lait.",
          "Rincez-vous doucement la bouche à l'eau tiède.",
          "Couvrez un bord coupant avec un chewing-gum sans sucre ou de la cire dentaire.",
          "Appliquez du froid sur la joue si elle est gonflée.",
        ],
        avoid: "Mâcher de ce côté avant que nous l'ayons vue.",
      },
      {
        id: "knocked-out",
        label: "Dent expulsée",
        title: "Dent définitive expulsée",
        urgency: "Appelez tout de suite : chaque minute compte",
        steps: [
          "Prenez la dent par la couronne, la partie blanche, pas par la racine.",
          "Si elle est sale, rincez-la quelques secondes dans du lait ou de l'eau propre.",
          "Remettez-la dans son alvéole si vous pouvez, et mordez doucement sur un tissu.",
          "Sinon, gardez-la dans du lait ou dans la joue, et venez immédiatement.",
        ],
        avoid:
          "Frotter la dent, la laisser sécher ou l'envelopper dans un mouchoir. Ne remettez pas une dent de lait.",
      },
      {
        id: "swelling",
        label: "Gonflement",
        title: "Gonflement du visage ou de la gencive",
        urgency: "Appelez aujourd'hui",
        steps: [
          "Appliquez du froid sur la joue, 15 minutes à la fois.",
          "Rincez doucement à l'eau tiède salée.",
          "Gardez la tête surélevée quand vous êtes allongé.",
          "Prenez votre température. En cas de forte fièvre, voir l'encadré rouge plus haut.",
        ],
        avoid: "La chaleur sur le gonflement, ou l'appuyer et le percer vous-même.",
      },
      {
        id: "lost-filling",
        label: "Obturation ou couronne tombée",
        title: "Obturation ou couronne tombée",
        urgency: "Appelez dans les jours qui viennent",
        steps: [
          "Gardez la couronne en lieu sûr et apportez-la.",
          "Rincez et gardez la zone propre.",
          "Couvrez un bord coupant avec un chewing-gum sans sucre ou de la cire dentaire.",
          "Mâchez de l'autre côté jusqu'à ce que nous l'ayons vue.",
        ],
        avoid: "Recoller une couronne avec de la colle ménagère.",
      },
      {
        id: "bleeding",
        label: "Saignement après un soin",
        title: "Saignement après un soin",
        urgency: "Appelez si ça ne s'arrête pas",
        steps: [
          "Mordez fermement sur une compresse propre ou un tissu roulé pendant 20 minutes.",
          "Asseyez-vous et restez calme ; un peu de sang mêlé à la salive paraît beaucoup.",
          "Ensuite, évitez de rincer fort pour le reste de la journée.",
          "Si ça saigne encore après 20 minutes de pression ferme, voir l'encadré rouge plus haut.",
        ],
        avoid: "Cracher, boire à la paille, fumer ou boire chaud pour la journée.",
      },
    ],
    then: {
      eyebrow: "Ensuite",
      title: "Appelez-nous et dites-nous ce qui s'est passé.",
      text: "Khadija ou le Dr Idrissi vous diront quand venir, en général le jour même.",
    },
    disclaimer:
      "Informations générales de premiers secours en attendant de nous voir. Ce n'est pas un diagnostic. Pour les médicaments, suivez la notice ou demandez à un pharmacien.",
  },
  hours: {
    eyebrow: "Quand nous pouvons vous recevoir",
    headline: { before: "Le jour même, ", accent: "aux heures d'ouverture", after: "" },
    text: "Nous gardons du temps libre chaque jour pour les urgences. Appelez d'abord pour que nous puissions nous préparer.",
    night: {
      label: "La nuit ou le dimanche",
      text: "Appelez le numéro du cabinet : le message vous donne le nom et le numéro du dentiste de garde ce soir-là. En cas de gonflement important, de difficulté à respirer ou de blessure grave, appelez le 141 ou allez à l'hôpital.",
    },
  },
};

export const team: PagesContent["team"] = {
  meta: {
    title: "Notre équipe · Cabinet Dentaire Dr. Idrissi, Tanger",
    description:
      "Dr Salma Idrissi, Dr Youssef Bennani, Imane et Khadija : une petite équipe, pour voir les mêmes visages à chaque fois.",
  },
  headline: { before: "Quatre personnes,\n", accent: "une", after: " même façon de soigner." },
  intro:
    "Une petite équipe, c'est voir les mêmes visages à chaque fois. Ils se souviennent de votre nom, de vos inquiétudes et de la façon dont vous aimez qu'on vous explique.",
  profiles: {
    "salma-idrissi": {
      eyebrow: "Dentiste généraliste · Fondatrice",
      quote:
        "Je préfère prendre cinq minutes de plus pour expliquer que de voir quelqu'un repartir inquiet.",
      bio: "Le Dr Idrissi a ouvert le cabinet en 2019 après 12 ans d'exercice. Elle s'occupe des contrôles, des caries, des dévitalisations, des couronnes et des premières visites des enfants, et elle est connue pour sa patience avec les patients anxieux.",
      trainedAt: "Faculté de médecine dentaire de Rabat",
      photo: photoSlot(
        "/images/team/salma-idrissi-explaining",
        "Le Dr Idrissi dans la salle de soins",
        "4:5",
      ),
    },
    "youssef-bennani": {
      eyebrow: "Orthodontiste · Mardi & jeudi",
      quote:
        "Aligner des dents, c'est un long chemin. Je veille à ce que chaque contrôle soit court et que chaque étape ait du sens.",
      bio: "Le Dr Bennani planifie appareils et aligneurs transparents pour enfants, ados et adultes. Il montre à chaque patient son plan à l'écran et tient les parents informés à chaque visite.",
      trainedAt: "Faculté de médecine dentaire de Casablanca, spécialité orthodontie",
      photo: photoSlot(
        "/images/team/youssef-bennani-plan",
        "Le Dr Bennani lit le dossier d'un patient près du fauteuil",
        "4:5",
      ),
    },
  },
  labels: {
    speaks: "Langues",
    atClinic: "Au cabinet",
    trainedAt: "Formation",
    bookWith: "Réserver avec",
  },
  desk: {
    headline: { before: "À vos côtés, ", accent: "et à l'accueil", after: "" },
    intro: "Les deux personnes que vous rencontrerez avant et pendant chaque visite.",
    bios: {
      imane:
        "À vos côtés pendant chaque soin. Elle prépare la salle, veille à ce que tout soit impeccable, et c'est à elle qu'il faut dire si vous avez besoin d'une pause.",
      khadija:
        "La voix au téléphone et sur WhatsApp. Elle gère le calendrier, envoie les rappels et aide pour les formulaires d'assurance.",
    },
  },
  together: {
    eyebrow: "Comment nous travaillons ensemble",
    headline: {
      before: "Un dossier, un plan,\n",
      accent: "une seule conversation",
      after: "\navec vous.",
    },
    items: [
      {
        title: "Les dentistes planifient ensemble",
        text: "Quand vous avez besoin de soins généraux et d'orthodontie, le Dr Idrissi et le Dr Bennani s'accordent sur un seul plan, pour que vous n'entendiez jamais deux versions.",
      },
      {
        title: "L'accueil connaît votre plan",
        text: "Khadija réserve vos prochaines visites dans le bon ordre et vous les rappelle la veille.",
      },
      {
        title: "Vous pouvez demander à chacun",
        text: "Une question à l'accueil, au fauteuil ou sur WhatsApp reçoit une réponse claire, dans votre langue.",
      },
    ],
  },
  cta: {
    headline: { before: "Réservez avec le dentiste ", accent: "de votre choix", after: "" },
    text: "Ou choisissez « le premier disponible » et nous vous orienterons vers la bonne personne.",
    firstAvailable: "Le premier disponible",
  },
};

export const firstVisit: PagesContent["firstVisit"] = {
  meta: {
    title: "Votre première visite · Cabinet Dentaire Dr. Idrissi",
    description:
      "Ce qui se passe lors d'une première visite, minute par minute : 30 minutes pour parler, examiner et planifier. Quoi apporter, et ce que vous emportez.",
  },
  headline: { before: "Votre première visite,\n", accent: "sans surprise.", after: "" },
  intro:
    "Si cela fait longtemps, ou si le dentiste vous rend anxieux, vous n'êtes pas seul. Voici exactement ce qui se passe, minute par minute, pour que rien ne vous prenne au dépourvu.",
  book: "Réserver une première visite",
  call: "Appeler le cabinet",
  badge: { value: "30", label: "Minutes, sans se presser" },
  bring: {
    eyebrow: "Avant de venir",
    headline: { before: "Quatre choses ", accent: "à apporter", after: "" },
    text: "Rien d'autre à préparer. Nous avons déjà votre réservation.",
    items: [
      { title: "Votre carte d'identité", text: "Pour ouvrir votre dossier correctement." },
      {
        title: "Votre carte d'assurance",
        text: "AMO/CNSS, CNOPS ou votre mutuelle. Nous remplissons les formulaires avec vous.",
      },
      {
        title: "Vos anciennes radios, si vous en avez",
        text: "Elles nous aident à voir ce qui a changé. Pas obligatoire.",
      },
      {
        title: "Le nom de vos médicaments",
        text: "Une photo des boîtes sur votre téléphone suffit.",
      },
    ],
  },
  timeline: {
    headline: { before: "Minute ", accent: "par", after: " minute" },
    note: "Vous pouvez nous demander d'arrêter à tout moment. Levez simplement la main : nous convenons de ce signe avant de commencer.",
    items: [
      {
        time: "−5 min",
        title: "Vous arrivez",
        text: "Khadija vous accueille, vérifie votre carte d'identité et d'assurance, et vous apporte un verre d'eau. Pas de longs formulaires.",
      },
      {
        time: "0–10",
        title: "On parle, avant le fauteuil",
        text: "Assis face à face, vous nous dites ce qui fait mal, ce qui vous inquiète et combien de détails vous voulez entendre.",
      },
      {
        time: "10–20",
        title: "Un examen attentif",
        text: "Un examen tout en douceur des dents et des gencives. Une radio seulement si elle est utile, et nous vous montrons ce que nous voyons à l'écran.",
      },
      {
        time: "20–30",
        title: "Votre plan, en mots simples",
        text: "Les options, le nombre de visites de chacune et le coût. Emportez-le, réfléchissez, et décidez quand vous êtes prêt. Rien ne commence aujourd'hui sauf si vous le souhaitez.",
      },
    ],
  },
  nervous: {
    headline: { before: "Anxieux ? ", accent: "Beaucoup le sont.", after: "" },
    text: "Dites-le dans votre note de réservation ou au téléphone. Voici ce que nous faisons autrement.",
    items: [
      {
        title: "Plus de temps",
        text: "Nous réservons un créneau plus long, pour que personne ne vous presse.",
      },
      {
        title: "Un signe pour arrêter",
        text: "Levez la main et nous faisons une pause. À chaque fois, sans question.",
      },
      {
        title: "Venez accompagné",
        text: "Un ami ou un proche peut s'asseoir avec vous dans la salle.",
      },
    ],
  },
  children: {
    eyebrow: "Pour les enfants",
    title: "Une première visite qui ressemble à un jeu",
    text: "Dès 3 ans. Une visite courte, un tour de fauteuil, on compte les dents ensemble. Un parent reste dans la salle pendant toute la visite.",
    link: "Soins des enfants",
    photo: photoSlot(
      "/images/first-visit/child",
      "Une petite fille sourit dans le fauteuil",
      "3:4",
    ),
  },
  leaveWith: {
    eyebrow: "Après la visite",
    title: "Vous repartez avec",
    items: [
      "Votre plan, par écrit",
      "Le coût, avant tout soin",
      "Vos formulaires d'assurance remplis",
      "Un rappel avant votre prochaine visite",
    ],
  },
  cta: {
    headline: { before: "Prêts quand ", accent: "vous l'êtes", after: "" },
    text: "La réservation prend environ une minute. Annulation en ligne jusqu'à 24 heures avant.",
    book: "Réserver une première visite",
    whatsapp: "Poser une question sur WhatsApp",
  },
};

export const clinic: PagesContent["clinic"] = {
  meta: {
    title: "Le cabinet · Dentiste au centre de Tanger",
    description:
      "Un cabinet calme au centre de Tanger : deux salles de soins, une salle de stérilisation, les horaires, et comment venir en taxi, en bus ou en voiture.",
  },
  headline: { before: "Un lieu calme\nau ", accent: "cœur de la ville.", after: "" },
  findUs: "Nous trouver",
  floor: "1er étage",
  photos: [
    photoSlot("/images/clinic/waiting-room", "Le canapé gris de la salle d'attente", "3:4"),
    photoSlot("/images/clinic/treatment-room", "La salle de soins avec le fauteuil bleu", "4:3"),
    photoSlot("/images/clinic/reception", "Khadija à l'accueil avec un patient", "4:3"),
    photoSlot("/images/clinic/entrance", "Une porte en bois sculpté à Tanger", "3:4"),
  ],
  inside: {
    eyebrow: "Dans le cabinet",
    items: [
      {
        value: "2",
        title: "Salles de soins",
        text: "Calmes, avec une fenêtre et un écran au plafond à regarder.",
      },
      {
        value: "1",
        title: "Salle de stérilisation",
        text: "Chaque instrument nettoyé et emballé entre deux patients.",
      },
      {
        value: "0",
        title: "Précipitation",
        text: "Les rendez-vous sont espacés pour que la salle d'attente reste calme.",
      },
      {
        value: "5",
        title: "Langues à l'accueil",
        text: "Darija, français, arabe, anglais et espagnol.",
        accent: true,
      },
    ],
  },
  gettingHere: {
    headline: { before: "Venir ", accent: "au cabinet", after: "" },
    rows: [
      {
        label: "En taxi",
        text: "Demandez l'immeuble Al Andalous, boulevard Pasteur, près de la place de France. Les petits taxis s'arrêtent devant la porte.",
      },
      {
        label: "En bus",
        text: "Lignes 2 et 13, arrêt Place de France, à 3 minutes à pied.",
      },
      {
        label: "En voiture",
        text: "Parking payant place de France, à 2 minutes. Se garer dans la rue est rare à midi.",
      },
      {
        label: "Accès",
        text: "1er étage, avec ascenseur. Appelez-nous avant de venir et nous vous aiderons.",
      },
    ],
    openMap: "Ouvrir dans Maps",
    sendAddress: "Recevoir l'adresse sur WhatsApp",
    sendAddressMessage: "Bonjour, pouvez-vous m'envoyer l'adresse du cabinet ? ({address})",
    map: mapImage(
      "Plan du centre de Tanger avec le cabinet indiqué à l'immeuble Al Andalous, boulevard Pasteur, près de la place de France",
    ),
  },
  hours: {
    eyebrow: "Horaires",
    headline: { before: "Ouvert ", accent: "six jours", after: "\nsur sept" },
    text: "En dehors de ces horaires, appelez pour les urgences : le message vous dit quoi faire.",
    closedDay: "Fermé · urgences par téléphone",
    closureLabel: "Prochaine fermeture",
    closureText: "Fermé le {date} pour {reason}.",
    closureNote: "Mis à jour depuis le tableau de bord.",
    noClosure: "Aucune fermeture prévue dans les semaines à venir.",
  },
  cta: {
    headline: { before: "À ", accent: "bientôt", after: "" },
    text: "",
  },
};
