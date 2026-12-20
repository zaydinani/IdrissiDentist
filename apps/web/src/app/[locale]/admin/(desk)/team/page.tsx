import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { requireStaff } from "@/lib/admin/server";
import { PermissionDenied } from "@/components/admin/PermissionDenied/PermissionDenied";
import { TeamBoard } from "@/components/admin/TeamBoard/TeamBoard";

export default async function TeamPage({ params }: PageProps<"/[locale]/admin/team">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const user = await requireStaff(locale);
  if (user.role !== "owner") return <PermissionDenied locale={locale} />;
  return <TeamBoard />;
}
