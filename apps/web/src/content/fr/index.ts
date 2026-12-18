import type { SiteContent } from "@/lib/data/content-schema";
import en from "../en";

/** Copy of the English source until a native translation replaces it. */
const content: SiteContent = {
  ...en,
  meta: { locale: "fr", needsTranslation: true },
};

export default content;
