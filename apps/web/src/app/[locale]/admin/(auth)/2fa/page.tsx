import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { CodeForm } from "@/components/admin/CodeForm/CodeForm";
import { getMe } from "@/lib/admin/server";
import type { Locale } from "@/brand.config";

export default async function TwoFactorPage({ params }: PageProps<"/[locale]/admin/2fa">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const me = await getMe().catch(() => ({ user: null, stage: null }));
  if (me.user && me.stage === "full") redirect(`/${locale}/admin`);
  return <CodeForm />;
}
