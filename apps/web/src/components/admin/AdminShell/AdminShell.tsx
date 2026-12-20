"use client";

import { useCallback, useMemo, useState } from "react";
import clsx from "clsx";
import {
  Activity,
  CalendarDays,
  ClipboardList,
  Clock,
  List,
  MessageCircle,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { StaffUser } from "@template-dental/shared/schemas/admin";
import type { WeeklyHours } from "@/lib/data/schemas";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { api, useAdminData, hardNavigate } from "@/lib/admin/client";
import { Wordmark } from "@/components/ui/Wordmark/Wordmark";
import { Icon } from "@/components/ui/Icon/Icon";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch/LanguageSwitch";
import { AdminTopBar } from "../AdminTopBar/AdminTopBar";
import { SidebarUser } from "../SidebarUser/SidebarUser";
import { PhoneBookingDialog } from "../PhoneBookingDialog/PhoneBookingDialog";
import { ShellContext, can, type BookingPrefill } from "./shell-context";
import styles from "./AdminShell.module.scss";

interface Badges {
  messages: number;
  dataRequests: number;
  hours: WeeklyHours;
  closures: { date: string; reason: string }[];
}

interface NavItem {
  href: string;
  key:
    | "today"
    | "agenda"
    | "appointments"
    | "messages"
    | "dataRequests"
    | "schedule"
    | "services"
    | "team"
    | "settings"
    | "activity";
  icon: typeof Sun;
  badge?: number;
}

export interface AdminShellProps {
  user: StaffUser;
  children: React.ReactNode;
}

/** Dark sidebar + top bar around every desk screen. Below 1024px the sidebar is a drawer. */
export function AdminShell({ user, children }: AdminShellProps) {
  const t = useTranslations("admin.shell");
  const locale = useLocale();
  const pathname = usePathname();
  // The drawer remembers the page it was opened on, so it closes by itself after navigation.
  const [drawerAt, setDrawerAt] = useState<string | null>(null);
  const drawer = drawerAt === pathname;
  const setDrawer = (open: boolean) => setDrawerAt(open ? pathname : null);
  const [booking, setBooking] = useState<BookingPrefill | null>(null);
  const [version, setVersion] = useState(0);
  const badges = useAdminData<Badges>("/admin/badges", { pollMs: 60_000 });
  const { reload } = badges;

  const changed = useCallback(() => {
    setVersion((v) => v + 1);
    void reload();
  }, [reload]);
  const openBooking = useCallback((prefill: BookingPrefill = {}) => setBooking(prefill), []);
  const shell = useMemo(
    () => ({ user, openBooking, version, changed }),
    [user, openBooking, version, changed],
  );

  const main: NavItem[] = [
    { href: "/admin", key: "today", icon: Sun },
    { href: "/admin/agenda", key: "agenda", icon: CalendarDays },
    { href: "/admin/appointments", key: "appointments", icon: List },
    ...(can.messages(user)
      ? [
          {
            href: "/admin/messages",
            key: "messages",
            icon: MessageCircle,
            badge: badges.data?.messages ?? 0,
          } as NavItem,
        ]
      : []),
    ...(can.dataRequests(user)
      ? [
          {
            href: "/admin/data-requests",
            key: "dataRequests",
            icon: ShieldCheck,
            badge: badges.data?.dataRequests ?? 0,
          } as NavItem,
        ]
      : []),
  ];
  const clinic: NavItem[] = can.clinic(user)
    ? [
        { href: "/admin/schedule", key: "schedule", icon: Clock },
        { href: "/admin/services", key: "services", icon: ClipboardList },
        { href: "/admin/team", key: "team", icon: Users },
        { href: "/admin/settings", key: "settings", icon: SlidersHorizontal },
        { href: "/admin/activity", key: "activity", icon: Activity },
      ]
    : [];

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const renderItem = (item: NavItem) => {
    const active = isActive(item.href);
    return (
      <li key={item.key}>
        <Link
          href={item.href}
          className={clsx(styles.adminShellLink, active && styles.adminShellLinkIsActive)}
          aria-current={active ? "page" : undefined}
        >
          <Icon icon={item.icon} size="md" />
          <span className={styles.adminShellLinkLabel}>{t(item.key)}</span>
          {item.badge ? (
            <span className={styles.adminShellBadge}>
              <span aria-hidden="true">{item.badge}</span>
              <span className={styles.adminShellHidden}>{t("badge", { count: item.badge })}</span>
            </span>
          ) : null}
        </Link>
      </li>
    );
  };

  async function signOut() {
    await api("/auth/logout", { method: "POST" });
    hardNavigate(`/${locale}/admin/login`);
  }

  return (
    <ShellContext.Provider value={shell}>
      <a className={styles.adminShellSkip} href="#content">
        {t("skip")}
      </a>
      <div className={styles.adminShell}>
        <aside
          className={clsx(styles.adminShellSidebar, drawer && styles.adminShellSidebarIsOpen)}
          data-scheme="ink"
          id="admin-sidebar"
        >
          <div className={styles.adminShellBrand}>
            <Link href="/admin" className={styles.adminShellHome}>
              <Wordmark size="md" compact />
              <span className={styles.adminShellRole}>{t(`roles.${user.role}`)}</span>
            </Link>
            <button
              type="button"
              className={styles.adminShellClose}
              onClick={() => setDrawer(false)}
              aria-label={t("closeMenu")}
            >
              <Icon icon={X} size="md" />
            </button>
          </div>
          <nav aria-label={t("nav")} className={styles.adminShellNav}>
            <ul className={styles.adminShellList}>{main.map(renderItem)}</ul>
            {clinic.length ? (
              <>
                <p className={styles.adminShellGroup}>{t("clinic")}</p>
                <ul className={styles.adminShellList}>{clinic.map(renderItem)}</ul>
              </>
            ) : null}
          </nav>
          <div className={styles.adminShellFoot}>
            <LanguageSwitch />
            <SidebarUser
              user={user}
              roleLabel={user.title ?? t(`roles.${user.role}`)}
              signOutLabel={t("signOut")}
              onSignOut={() => void signOut()}
            />
          </div>
        </aside>
        {drawer ? (
          <button
            type="button"
            className={styles.adminShellScrim}
            onClick={() => setDrawer(false)}
            aria-label={t("closeMenu")}
            tabIndex={-1}
          />
        ) : null}
        <div className={styles.adminShellBody}>
          <AdminTopBar
            drawerOpen={drawer}
            onMenu={() => setDrawer(true)}
            onBook={() => openBooking()}
            hours={badges.data?.hours ?? null}
            closures={badges.data?.closures ?? []}
          />
          <main id="content" tabIndex={-1} className={styles.adminShellMain}>
            {children}
          </main>
        </div>
      </div>
      {booking ? (
        <PhoneBookingDialog prefill={booking} onClose={() => setBooking(null)} onBooked={changed} />
      ) : null}
    </ShellContext.Provider>
  );
}
