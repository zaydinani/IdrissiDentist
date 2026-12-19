"use client";

import { useEffect, useId, useRef } from "react";
import clsx from "clsx";
import { X } from "lucide-react";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./Dialog.module.scss";

export interface DialogProps {
  title: string;
  lead?: React.ReactNode;
  closeLabel: string;
  onClose: () => void;
  /** side: a panel on the inline-end edge (phone booking). center: a small confirm box. */
  variant?: "side" | "center";
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/**
 * Modal built on the native <dialog>: the browser traps focus, Esc closes it and focus goes
 * back to the button that opened it.
 */
export function Dialog({
  title,
  lead,
  closeLabel,
  onClose,
  variant = "center",
  children,
  footer,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={clsx(
        styles.dialog,
        variant === "side" ? styles.dialogSide : styles.dialogCenter,
        className,
      )}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // A click on the backdrop (the dialog element itself, outside the panel) closes it.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.dialogPanel}>
        <header className={styles.dialogHead}>
          <div className={styles.dialogHeadText}>
            <h2 id={titleId} className={styles.dialogTitle}>
              {title}
            </h2>
            {lead ? <p className={styles.dialogLead}>{lead}</p> : null}
          </div>
          <button
            type="button"
            className={styles.dialogClose}
            onClick={onClose}
            aria-label={closeLabel}
          >
            <Icon icon={X} size="md" />
          </button>
        </header>
        <div className={styles.dialogBody}>{children}</div>
        {footer ? <footer className={styles.dialogFoot}>{footer}</footer> : null}
      </div>
    </dialog>
  );
}
