import { setRequestLocale } from "next-intl/server";
import { FirstLogin } from "@/components/admin/FirstLogin/FirstLogin";
import { apiBase, getMe } from "@/lib/admin/server";
import type { Locale } from "@/brand.config";

interface Invite {
  name: string;
  email: string;
  invitedBy: string | null;
}

export default async function FirstLoginPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/first-login">) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : null;
  // Step 2 (2FA setup) after a password change or an owner's 2FA reset.
  const me = await getMe().catch(() => ({ user: null, stage: null }));
  if (me.user && me.stage === "setup") {
    return <FirstLogin stage="setup" name={me.user.name} token={null} invitedBy={null} />;
  }
  if (!token) return <FirstLogin stage="missing" name="" token={null} invitedBy={null} />;
  let invite: Invite | null = null;
  try {
    const res = await fetch(`${apiBase}/auth/invite/${encodeURIComponent(token)}`, {
      cache: "no-store",
    });
    invite = res.ok ? ((await res.json()) as Invite) : null;
  } catch {
    invite = null;
  }
  if (!invite) return <FirstLogin stage="gone" name="" token={null} invitedBy={null} />;
  return (
    <FirstLogin
      stage="password"
      name={invite.name}
      token={token}
      invitedBy={invite.invitedBy}
      email={invite.email}
    />
  );
}
