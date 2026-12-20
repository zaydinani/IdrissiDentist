import { setRequestLocale } from "next-intl/server";
import { AuthPanel } from "@/components/admin/AuthPanel/AuthPanel";
import type { Locale } from "@/brand.config";

export default async function AuthLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  return <AuthPanel locale={locale}>{children}</AuthPanel>;
}
