import { setRequestLocale } from "next-intl/server";
import { AdminShell } from "@/components/admin/AdminShell/AdminShell";
import { requireStaff } from "@/lib/admin/server";
import type { Locale } from "@/brand.config";

/** Every desk screen needs a full session (password + 2FA); the API checks roles again. */
export default async function DeskLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const user = await requireStaff(locale);
  return <AdminShell user={user}>{children}</AdminShell>;
}
