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

// Shown once the hero has scrolled away; tucked away while the reader scrolls down, back as
// soon as they scroll up or pause. One shared tracker feeds useSyncExternalStore.
let shown = false;
let lastY = 0;
function subscribe(onChange: () => void) {
  let idle: number | undefined;
  const update = () => {
    const y = window.scrollY;
    const past = y > window.innerHeight * 0.8;
    const delta = y - lastY;
    lastY = y;
    window.clearTimeout(idle);
    if (!past) shown = false;
    else if (delta > 6) {
      shown = false;
      idle = window.setTimeout(() => {
        shown = window.scrollY > window.innerHeight * 0.8;
        onChange();
      }, 450);
    } else if (delta < -2) shown = true;
    onChange();
  };
  lastY = window.scrollY;
  shown = lastY > window.innerHeight * 0.8;
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  return () => {
    window.clearTimeout(idle);
    window.removeEventListener("scroll", update);
    window.removeEventListener("resize", update);
  };
}
const snapshot = () => shown;
const onServer = () => false;

/** Phones and tablets only (hidden from lg up). Not on booking pages: they have their own bar. */
export function StickyPhoneBar({ phoneHref }: StickyPhoneBarProps) {
  const visible = useSyncExternalStore(subscribe, snapshot, onServer);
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
