"use client";

import { useId, useRef, useState } from "react";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { Menu, Phone, X } from "lucide-react";
import { Button } from "@/components/ui/Button/Button";
import { Icon } from "@/components/ui/Icon/Icon";
import { LanguageSwitch } from "../LanguageSwitch/LanguageSwitch";
import { NavLinks } from "../NavLinks/NavLinks";
import styles from "./PhoneMenu.module.scss";

export interface PhoneMenuProps {
  phoneHref: string;
  className?: string;
}

/**
 * Phone navigation in a native modal <dialog>: the browser traps focus, makes the page
 * inert, closes on Escape and returns focus to the Menu button. Book + Call stay pinned.
 */
export function PhoneMenu({ phoneHref, className }: PhoneMenuProps) {
  const t = useTranslations("header");
  const tc = useTranslations("common");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();

  const show = () => {
    dialogRef.current?.showModal();
    setOpen(true);
  };
  const close = () => dialogRef.current?.close();

  return (
    <div className={className}>
      <button
        type="button"
        className={styles.phoneMenuToggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
      >
        <Icon icon={Menu} size="md" />
        <span className={styles.phoneMenuToggleText}>{tc("menu")}</span>
      </button>
      <dialog
        ref={dialogRef}
        className={styles.phoneMenuPanel}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // A click on the backdrop lands on the dialog element itself.
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className={styles.phoneMenuInner}>
          <div className={styles.phoneMenuHead}>
            <h2 id={titleId} className={styles.phoneMenuTitle}>
              {t("menuTitle")}
            </h2>
            <button
              type="button"
              className={styles.phoneMenuClose}
              onClick={close}
              aria-label={t("closeMenu")}
            >
              <Icon icon={X} size="md" />
            </button>
          </div>
          <NavLinks layout="stacked" onNavigate={close} />
          <LanguageSwitch className={styles.phoneMenuLanguages} />
          <div className={clsx(styles.phoneMenuPinned)}>
            <Button
              href={phoneHref}
              variant="secondary"
              size="lg"
              block
              icon={<Icon icon={Phone} size="sm" />}
            >
              {tc("callClinic")}
            </Button>
            <Button href="/book" size="lg" block onClick={close}>
              {tc("bookVisit")}
            </Button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
