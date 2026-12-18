"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { THEME_STORAGE_KEY } from "@/lib/security/storage-keys";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./ThemeToggle.module.scss";

type Theme = "light" | "dark";

export interface ThemeToggleProps {
  labels: { toLight: string; toDark: string };
}

const listeners = new Set<() => void>();

function readTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  listeners.forEach((l) => l());
}

/**
 * Next sends 404 and 500 responses as an empty error shell that the browser renders, so
 * the inline head script never runs there. Replay its theme part once in that case.
 */
function replayHeadScript() {
  const root = document.documentElement;
  if (root.hasAttribute("data-js")) return;
  root.setAttribute("data-js", "");
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    // Storage blocked: keep the light default.
  }
  root.setAttribute("data-theme", stored === "dark" ? "dark" : "light");
  listeners.forEach((l) => l());
}

/** Light by default; the inline head script applies the saved choice before paint. */
export function ThemeToggle({ labels }: ThemeToggleProps) {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light" as Theme);
  useEffect(replayHeadScript, []);
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className={styles.themeToggle}
      onClick={() => setTheme(next)}
      aria-label={next === "dark" ? labels.toDark : labels.toLight}
    >
      <Icon icon={theme === "dark" ? Sun : Moon} size="md" />
    </button>
  );
}
