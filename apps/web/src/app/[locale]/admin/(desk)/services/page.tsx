import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { requireStaff } from "@/lib/admin/server";
import { PermissionDenied } from "@/components/admin/PermissionDenied/PermissionDenied";
import { ServicesBoard } from "@/components/admin/ServicesBoard/ServicesBoard";

export default async function ServicesPage({ params }: PageProps<"/[locale]/admin/services">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const user = await requireStaff(locale);
  if (user.role !== "owner") return <PermissionDenied locale={locale} />;
  return <ServicesBoard />;
}
