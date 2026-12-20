import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { toClinicDate } from "@/lib/utils/dates";
import { weekStart } from "@/lib/admin/agenda";
import { defaultRangeEnd, isoDate, one } from "@/lib/admin/params";
import { serverGet } from "@/lib/admin/server";
import {
  AppointmentsTable,
  type ListFilters,
} from "@/components/admin/AppointmentsTable/AppointmentsTable";

const STATUSES = ["pending", "confirmed", "active", "completed", "cancelled", "no_show"] as const;

export default async function AppointmentsPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/appointments">) {
  setRequestLocale((await params).locale as Locale);
  const q = await searchParams;
  const today = toClinicDate(new Date());
  const status = one(q, "status");
  // Without dates in the URL the list opens on this week to the end of the month.
  const explicit = "from" in q || "to" in q;
  const initial: ListFilters = {
    q: one(q, "q")?.slice(0, 80) ?? "",
    from: explicit ? (isoDate(one(q, "from")) ?? "") : weekStart(today),
    to: explicit ? (isoDate(one(q, "to")) ?? "") : defaultRangeEnd(today),
    dentist: one(q, "dentist") ?? "both",
    status: STATUSES.find((s) => s === status) ?? "",
    page: Math.max(1, Number(one(q, "page")) || 1),
  };
  const { data } = await serverGet<{ practitioners: { id: string; shortName: string }[] }>(
    "/admin/booking-options",
  );
  return <AppointmentsTable initial={initial} dentists={data?.practitioners ?? []} />;
}
