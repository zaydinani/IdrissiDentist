import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { AppointmentDetail } from "@/components/admin/AppointmentDetail/AppointmentDetail";

export default async function AppointmentDetailPage({
  params,
}: PageProps<"/[locale]/admin/appointments/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale as Locale);
  return <AppointmentDetail id={id} />;
}
