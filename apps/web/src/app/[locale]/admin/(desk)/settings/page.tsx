import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { requireStaff } from "@/lib/admin/server";
import { PermissionDenied } from "@/components/admin/PermissionDenied/PermissionDenied";
import { SettingsBoard } from "@/components/admin/SettingsBoard/SettingsBoard";

export default async function SettingsPage({ params }: PageProps<"/[locale]/admin/settings">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const user = await requireStaff(locale);
  if (user.role !== "owner") return <PermissionDenied locale={locale} />;
  return <SettingsBoard />;
}
