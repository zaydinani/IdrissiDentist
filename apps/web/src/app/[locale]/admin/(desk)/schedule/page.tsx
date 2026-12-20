import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { requireStaff } from "@/lib/admin/server";
import { PermissionDenied } from "@/components/admin/PermissionDenied/PermissionDenied";
import { ScheduleBoard } from "@/components/admin/ScheduleBoard/ScheduleBoard";

export default async function SchedulePage({ params }: PageProps<"/[locale]/admin/schedule">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const user = await requireStaff(locale);
  if (user.role !== "owner") return <PermissionDenied locale={locale} />;
  return <ScheduleBoard />;
}
