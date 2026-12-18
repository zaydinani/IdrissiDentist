"use client";

import { useSyncExternalStore } from "react";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Phone } from "lucide-react";
import { usePathname } from "@/lib/i18n/navigation";
import { Button } from "@/components/ui/Button/Button";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./StickyPhoneBar.module.scss";

export interface StickyPhoneBarProps {
  phoneHref: string;
}

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}
// "After the hero": once most of the first screen has scrolled away.
const pastHero = () => window.scrollY > window.innerHeight * 0.8;
const onServer = () => false;

/** Phones and tablets only (hidden from lg up). Not on booking pages: they have their own bar. */
export function StickyPhoneBar({ phoneHref }: StickyPhoneBarProps) {
  const visible = useSyncExternalStore(subscribe, pastHero, onServer);
  const pathname = usePathname();
  const t = useTranslations("stickyBar");
  const tc = useTranslations("common");
  if (pathname.startsWith("/book")) return null;

  return (
    <div
      className={clsx(styles.stickyPhoneBar, visible && styles.stickyPhoneBarIsVisible)}
      role="region"
      aria-label={t("label")}
      inert={!visible}
    >
      <Button href={phoneHref} variant="secondary" block icon={<Icon icon={Phone} size="sm" />}>
        {tc("call")}
      </Button>
      <Button href="/book" block>
        {tc("bookVisit")}
      </Button>
    </div>
  );
}
