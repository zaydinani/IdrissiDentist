import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { LoginForm } from "@/components/admin/LoginForm/LoginForm";
import { getMe } from "@/lib/admin/server";
import type { Locale } from "@/brand.config";

export default async function LoginPage({ params }: PageProps<"/[locale]/admin/login">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const me = await getMe().catch(() => ({ user: null, stage: null }));
  if (me.user && me.stage === "full") redirect(`/${locale}/admin`);
  return <LoginForm />;
}
