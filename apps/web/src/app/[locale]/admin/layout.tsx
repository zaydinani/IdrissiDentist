import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { RevealRoot } from "@/components/ui/Reveal/RevealRoot";
import { ToastProvider } from "@/components/ui/Toast/Toast";
import type { Locale } from "@/brand.config";

const CLIENT_NAMESPACES = ["admin", "language", "opening", "common"] as const;

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]/admin">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "admin.meta" });
  return { title: t("title"), robots: { index: false, follow: false } };
}

/** Staff dashboard: its own messages and toasts; no public header, footer or tracking. */
export default async function AdminLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const messages = await getMessages({ locale });
  const t = await getTranslations({ locale, namespace: "admin.actions" });
  const clientMessages = Object.fromEntries(
    CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]]),
  ) as Partial<typeof messages>;
  return (
    <NextIntlClientProvider messages={clientMessages}>
      <ToastProvider closeLabel={t("close")}>{children}</ToastProvider>
      {/* Draws the smile lines in (sign-in art, empty states) once they are on screen. */}
      <RevealRoot />
    </NextIntlClientProvider>
  );
}
