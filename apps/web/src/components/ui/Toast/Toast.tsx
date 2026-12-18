"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { Icon } from "../Icon/Icon";
import styles from "./Toast.module.scss";

export type ToastTone = "success" | "error";

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastApi {
  show: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const DISMISS_MS = 6000;

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>.");
  return ctx;
}

export interface ToastProviderProps {
  children: React.ReactNode;
  closeLabel: string;
}

/** Polite live region for success/error messages; errors are announced assertively. */
export function ToastProvider({ children, closeLabel }: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback(
    (id: number) => setItems((all) => all.filter((t) => t.id !== id)),
    [],
  );

  const show = useCallback(
    (message: string, tone: ToastTone = "success") => {
      const id = nextId.current++;
      setItems((all) => [...all.slice(-2), { id, tone, message }]);
      window.setTimeout(() => dismiss(id), DISMISS_MS);
    },
    [dismiss],
  );

  const api = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={styles.toastRegion} aria-live="polite" aria-relevant="additions">
        {items.map((t) => (
          <div
            key={t.id}
            className={clsx(
              styles.toast,
              t.tone === "error" ? styles.toastError : styles.toastSuccess,
            )}
            role={t.tone === "error" ? "alert" : "status"}
          >
            <Icon icon={t.tone === "error" ? CircleAlert : CircleCheck} size="md" />
            <p className={styles.toastMessage}>{t.message}</p>
            <button
              type="button"
              className={styles.toastClose}
              onClick={() => dismiss(t.id)}
              aria-label={closeLabel}
            >
              <Icon icon={X} size="sm" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
