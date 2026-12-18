"use client";

import clsx from "clsx";
import styles from "./OptionCards.module.scss";

export interface OptionCard<T extends string> {
  value: T;
  label: string;
  detail?: string;
  /** "urgent": the blush card that leads to a phone call instead of a booking. */
  tone?: "urgent";
}

export interface OptionCardsProps<T extends string> {
  name: string;
  /** Id of the visible step title that names the group. */
  labelledBy: string;
  options: OptionCard<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
  className?: string;
}

/**
 * Big choice cards over native radio buttons: arrow keys, Tab and screen readers
 * behave like any radio group, with no extra script.
 */
export function OptionCards<T extends string>({
  name,
  labelledBy,
  options,
  value,
  onChange,
  className,
}: OptionCardsProps<T>) {
  return (
    <fieldset className={clsx(styles.optionCards, className)} aria-labelledby={labelledBy}>
      {options.map((o) => {
        const id = `${name}-${o.value}`;
        return (
          <label
            key={o.value}
            htmlFor={id}
            className={clsx(styles.optionCard, o.tone === "urgent" && styles.optionCardIsUrgent)}
          >
            <span className={styles.optionCardText}>
              <span className={styles.optionCardLabel}>{o.label}</span>
              {o.detail ? <span className={styles.optionCardDetail}>{o.detail}</span> : null}
            </span>
            <input
              id={id}
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className={styles.optionCardInput}
            />
          </label>
        );
      })}
    </fieldset>
  );
}
