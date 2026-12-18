import type { SiteContent } from "@/lib/data/content-schema";
import en from "../en";
import { book, confirmed, manage } from "./pages/booking";
import { care, treatment } from "./pages/care";
import { contact, faq, thankYou } from "./pages/faq";
import { legal, privacy } from "./pages/legal";
import { clinic, emergencies, firstVisit, team } from "./pages/visit";

/** Copy of the English source until a native translation replaces it. */
const content: SiteContent = {
  ...en,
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
  meta: { locale: "fr", needsTranslation: true },
};

export default content;
