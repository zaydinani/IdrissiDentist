import { ViewTransition } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { brand } from "@/brand.config";
import { telHref, whatsappHref } from "@/lib/utils/phone";
import { CookieBanner } from "@/components/layout/CookieBanner/CookieBanner";
import { IntroLoader } from "@/components/layout/IntroLoader/IntroLoader";
import { SiteFooter } from "@/components/layout/SiteFooter/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader/SiteHeader";
import { FloatingActions } from "@/components/layout/FloatingActions/FloatingActions";
import { StickyPhoneBar } from "@/components/layout/StickyPhoneBar/StickyPhoneBar";
import { RevealRoot } from "@/components/ui/Reveal/RevealRoot";
import { MotionRoot } from "@/components/layout/MotionRoot/MotionRoot";
import { CustomCursor } from "@/components/layout/CustomCursor/CustomCursor";
import { SkipLink } from "@/components/ui/SkipLink/SkipLink";
import type { Locale } from "@/brand.config";

const CLIENT_NAMESPACES = [
  "common",
  "opening",
  "form",
  "toast",
  "theme",
  "error",
  "nav",
  "language",
  "header",
  "emergency",
  "cookies",
  "intro",
  "stickyBar",
] as const;

/** Public website chrome: header, footer, loader, cookie banner and site-wide motion. */
export default async function SiteLayout({ children, params }: LayoutProps<"/[locale]">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "common" });
  const messages = await getMessages({ locale });
  // Only namespaces used by client components reach the browser; the rest stays on the server.
  const clientMessages = Object.fromEntries(
    CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]]),
  ) as Partial<typeof messages>;

  return (
    <NextIntlClientProvider messages={clientMessages}>
      <SkipLink href="#content">{t("skipToContent")}</SkipLink>
      {brand.features.introLoader ? <IntroLoader /> : null}
      <SiteHeader locale={locale} />
      <main id="content" tabIndex={-1}>
        {/* Soft cross-fade between pages (React view transitions; no effect without support). */}
        <ViewTransition>{children}</ViewTransition>
      </main>
      <SiteFooter locale={locale} />
      <StickyPhoneBar phoneHref={telHref(brand.contact.phone)} />
      <FloatingActions
        phoneHref={telHref(brand.contact.phone)}
        whatsappHref={whatsappHref(brand.contact.whatsapp)}
      />
      <CookieBanner />
      <RevealRoot />
      <MotionRoot />
      <CustomCursor />
    </NextIntlClientProvider>
  );
}
