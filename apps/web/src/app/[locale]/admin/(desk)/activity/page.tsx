import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { activityCategorySchema } from "@template-dental/shared/schemas/admin";
import { requireStaff } from "@/lib/admin/server";
import { one } from "@/lib/admin/params";
import { PermissionDenied } from "@/components/admin/PermissionDenied/PermissionDenied";
import { ActivityBoard } from "@/components/admin/ActivityBoard/ActivityBoard";

export default async function ActivityPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/activity">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const user = await requireStaff(locale);
  if (user.role !== "owner") return <PermissionDenied locale={locale} />;
  const category = activityCategorySchema.safeParse(one(await searchParams, "category"));
  return <ActivityBoard initialCategory={category.success ? category.data : null} />;
}
