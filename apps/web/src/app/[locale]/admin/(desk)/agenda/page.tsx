import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { AgendaBoard } from "@/components/admin/AgendaBoard/AgendaBoard";

export default async function AgendaPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/agenda">) {
  setRequestLocale((await params).locale as Locale);
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const date = one(q.date);
  return (
    <AgendaBoard
      initial={{
        view: one(q.view) === "day" ? "day" : one(q.view) === "week" ? "week" : null,
        date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
        who: one(q.who) ?? "both",
      }}
    />
  );
}
