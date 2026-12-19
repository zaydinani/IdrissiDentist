import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { TodayBoard } from "@/components/admin/TodayBoard/TodayBoard";

export default async function TodayPage({ params }: PageProps<"/[locale]/admin">) {
  setRequestLocale((await params).locale as Locale);
  return <TodayBoard />;
}
