import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { requireStaff } from "@/lib/admin/server";
import { one } from "@/lib/admin/params";
import { PermissionDenied } from "@/components/admin/PermissionDenied/PermissionDenied";
import { MessagesBoard } from "@/components/admin/MessagesBoard/MessagesBoard";

export default async function MessagesPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/messages">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const user = await requireStaff(locale);
  if (user.role === "practitioner") return <PermissionDenied locale={locale} />;
  const tab = one(await searchParams, "tab");
  return <MessagesBoard initialTab={tab === "done" || tab === "all" ? tab : "todo"} />;
}
