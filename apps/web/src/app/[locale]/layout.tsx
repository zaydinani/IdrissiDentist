import type { Metadata, Viewport } from "next";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import clsx from "clsx";
import { env } from "@/env";
import { getContent } from "@/lib/data/content";
import { figtree, fraunces, readexPro } from "@/lib/fonts";
import { brand } from "@/brand.config";
import { assertBrand } from "@/lib/brand/schema";
import { telHref } from "@/lib/utils/phone";
import { CookieBanner } from "@/components/layout/CookieBanner/CookieBanner";
import { IntroLoader } from "@/components/layout/IntroLoader/IntroLoader";
import { SiteFooter } from "@/components/layout/SiteFooter/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader/SiteHeader";
import { StickyPhoneBar } from "@/components/layout/StickyPhoneBar/StickyPhoneBar";
import { directionOf, routing } from "@/lib/i18n/routing";
import { themeScript } from "@/lib/security/theme-script";
import { RevealRoot } from "@/components/ui/Reveal/RevealRoot";
import { MotionRoot } from "@/components/layout/MotionRoot/MotionRoot";
import { CustomCursor } from "@/components/layout/CustomCursor/CustomCursor";
import { SkipLink } from "@/components/ui/SkipLink/SkipLink";
import "@/styles/globals.scss";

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

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const content = getContent(locale);
  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: { default: content.site.title, template: `%s · ${content.site.title.split(" · ")[0]}` },
    description: content.site.description,
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBF6EF" },
    { media: "(prefers-color-scheme: dark)", color: "#1C1916" },
  ],
};

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // Fails the build with a clear message if brand.config.ts breaks a rule.
  assertBrand(brand);
  const t = await getTranslations({ locale, namespace: "common" });
  const messages = await getMessages({ locale });
  // Only namespaces used by client components reach the browser; the rest stays on the server.
  const clientMessages = Object.fromEntries(
    CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]]),
  ) as Partial<typeof messages>;

  return (
    <html
      lang={locale}
      dir={directionOf(locale)}
      data-theme="light"
      className={clsx(fraunces.variable, figtree.variable, locale === "ar" && readexPro.variable)}
      // The theme script sets data-theme/data-js before hydration.
      suppressHydrationWarning
    >
      <head>
        {/* Constant string from our own code, hashed into the CSP; no user input. */}
        {/* eslint-disable-next-line react/no-danger */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body id="top">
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
          <CookieBanner />
          <RevealRoot />
          <MotionRoot />
          <CustomCursor />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
