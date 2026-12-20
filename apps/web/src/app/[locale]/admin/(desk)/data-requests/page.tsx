import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { requireStaff } from "@/lib/admin/server";
import { PermissionDenied } from "@/components/admin/PermissionDenied/PermissionDenied";
import { DataRequestsBoard } from "@/components/admin/DataRequestsBoard/DataRequestsBoard";

export default async function DataRequestsPage({
  params,
}: PageProps<"/[locale]/admin/data-requests">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const user = await requireStaff(locale);
  if (user.role !== "owner") return <PermissionDenied locale={locale} />;
  return <DataRequestsBoard />;
}
