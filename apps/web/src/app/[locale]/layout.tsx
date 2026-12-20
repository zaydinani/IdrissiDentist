import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import clsx from "clsx";
import { env } from "@/env";
import { getContent } from "@/lib/data/content";
import { figtree, fraunces, readexPro } from "@/lib/fonts";
import { brand } from "@/brand.config";
import { assertBrand } from "@/lib/brand/schema";
import { directionOf, routing } from "@/lib/i18n/routing";
import { themeScript } from "@/lib/security/theme-script";
import "@/styles/globals.scss";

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

/** Document shell shared by the public site, (site)/layout.tsx, and the dashboard, admin/layout.tsx. */
export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // Fails the build with a clear message if brand.config.ts breaks a rule.
  assertBrand(brand);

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
      <body id="top">{children}</body>
    </html>
  );
}
