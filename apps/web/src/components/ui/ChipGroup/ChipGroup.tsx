"use client";

import { useRef } from "react";
import clsx from "clsx";
import styles from "./ChipGroup.module.scss";

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  /** Small count or hint after the label. */
  meta?: string;
}

export interface ChipGroupProps<T extends string> {
  /** Accessible name of the group (visible label elsewhere, or read only). */
  label: string;
  options: ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** radio: one choice for a form or a filter, arrow keys move between chips. */
  tone?: "light" | "dark";
  className?: string;
}

/**
 * One-of-many chips with radio semantics: Tab enters the group on the chosen chip,
 * arrow keys move and select (WAI-ARIA radio group), so it works the same as native radios.
 */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  tone = "light",
  className,
}: ChipGroupProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (from: number, step: number) => {
    const next = (from + step + options.length) % options.length;
    const option = options[next];
    if (!option) return;
    onChange(option.value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={clsx(styles.chipGroup, tone === "dark" && styles.chipGroupDark, className)}
    >
      {options.map((option, i) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className={checked ? styles.chipGroupChipIsChecked : styles.chipGroupChip}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => {
              const rtl = event.currentTarget.matches(":dir(rtl)");
              const forward = rtl ? "ArrowLeft" : "ArrowRight";
              const back = rtl ? "ArrowRight" : "ArrowLeft";
              if (event.key === forward || event.key === "ArrowDown") move(i, 1);
              else if (event.key === back || event.key === "ArrowUp") move(i, -1);
              else return;
              event.preventDefault();
            }}
          >
            {option.label}
            {option.meta ? <span className={styles.chipGroupMeta}>{option.meta}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
