"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { ArrowUp, MessageCircle, Phone, X } from "lucide-react";
import { usePathname } from "@/lib/i18n/navigation";
import { motionReduced } from "@/lib/motion/prefers";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./FloatingActions.module.scss";

export interface FloatingActionsProps {
  phoneHref: string;
  whatsappHref: string;
}

// "Back to top" shows once the reader is well into the page. One shared scroll tracker.
let pastFold = false;
function subscribe(onChange: () => void) {
  const update = () => {
    const next = window.scrollY > window.innerHeight * 0.6;
    if (next !== pastFold) {
      pastFold = next;
      onChange();
    }
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  return () => {
    window.removeEventListener("scroll", update);
    window.removeEventListener("resize", update);
  };
}
const snapshot = () => pastFold;
const onServer = () => false;

/**
 * Two small buttons fixed at the bottom corner of every public page: a clay contact arch that
 * opens Call and WhatsApp (on hover with a mouse, on tap otherwise), and "back to top".
 * Not on booking pages, which keep their own bottom bar.
 */
export function FloatingActions({ phoneHref, whatsappHref }: FloatingActionsProps) {
  const t = useTranslations("common");
  const pathname = usePathname();
  const showTop = useSyncExternalStore(subscribe, snapshot, onServer);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  // A mouse opens the menu on hover; its click right after must not close it again.
  const hovered = useRef(false);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  if (pathname.startsWith("/book")) return null;

  const hoverOpen = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(closeTimer.current);
    hovered.current = true;
    setOpen(true);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hovered.current = false;
    closeTimer.current = window.setTimeout(() => setOpen(false), 250);
  };

  const toTop = (e: React.MouseEvent) => {
    if (motionReduced()) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className={styles.floatingActions}>
      <a
        href="#top"
        className={clsx(styles.floatingTop, showTop && styles.floatingTopIsVisible)}
        onClick={toTop}
        tabIndex={showTop ? undefined : -1}
        aria-hidden={showTop ? undefined : true}
        data-arch=""
      >
        <Icon icon={ArrowUp} size="md" className={styles.floatingTopIcon} />
        <span className={styles.floatingLabelHidden}>{t("backToTop")}</span>
      </a>

      <div
        ref={rootRef}
        className={clsx(styles.floatingContact, open && styles.floatingContactIsOpen)}
        onPointerEnter={hoverOpen}
        onPointerLeave={hoverClose}
      >
        <ul id={menuId} className={styles.floatingMenu} inert={!open}>
          <li className={styles.floatingMenuItem}>
            <a
              href={whatsappHref}
              className={styles.floatingOptionWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon icon={MessageCircle} size="sm" />
              <span>{t("whatsapp")}</span>
            </a>
          </li>
          <li className={styles.floatingMenuItem}>
            <a href={phoneHref} className={styles.floatingOptionCall}>
              <Icon icon={Phone} size="sm" />
              <span>{t("callClinic")}</span>
            </a>
          </li>
        </ul>
        <button
          type="button"
          className={styles.floatingContactButton}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => (hovered.current ? setOpen(true) : setOpen((v) => !v))}
          data-arch=""
        >
          <span className={styles.floatingContactIcons} aria-hidden="true">
            <Icon icon={MessageCircle} size="md" className={styles.floatingIconChat} />
            <Icon icon={X} size="md" className={styles.floatingIconClose} />
          </span>
          <span className={styles.floatingLabelHidden}>{t("contactUs")}</span>
        </button>
      </div>
    </div>
  );
}
