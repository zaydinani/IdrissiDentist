"use client";

import { useRef } from "react";
import clsx from "clsx";
import styles from "./CodeInput.module.scss";

export interface CodeInputProps {
  value: string;
  onChange: (value: string) => void;
  /** Accessible name of the group ("6-digit code"). */
  label: string;
  digitLabel: (n: number) => string;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  idPrefix: string;
}

const LENGTH = 6;

/**
 * Six one-digit boxes for an authenticator code. Typing moves forward, Backspace moves back,
 * and pasting a whole code fills every box. The phone keyboard shows digits only.
 */
export function CodeInput({
  value,
  onChange,
  label,
  digitLabel,
  invalid,
  disabled,
  autoFocus,
  idPrefix,
}: CodeInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: LENGTH }, (_, i) => value[i] ?? "");

  function setAt(index: number, digit: string) {
    const next = digits.slice();
    next[index] = digit;
    onChange(next.join("").slice(0, LENGTH));
  }

  function onInput(index: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (clean.length > 1) {
      // Pasted or autofilled: spread from this box.
      const merged = (digits.slice(0, index).join("") + clean).slice(0, LENGTH);
      onChange(merged);
      refs.current[Math.min(merged.length, LENGTH - 1)]?.focus();
      return;
    }
    setAt(index, clean);
    if (clean && index < LENGTH - 1) refs.current[index + 1]?.focus();
  }

  function onKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      setAt(index - 1, "");
      refs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      // Digits read left to right even in Arabic, so arrows follow the boxes, not the text direction.
      event.preventDefault();
      const step = event.key === "ArrowLeft" ? -1 : 1;
      refs.current[Math.max(0, Math.min(LENGTH - 1, index + step))]?.focus();
    }
  }

  return (
    <div className={styles.codeInput} role="group" aria-label={label} dir="ltr">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          id={`${idPrefix}-${i}`}
          className={clsx(
            styles.codeInputBox,
            digit && styles.codeInputBoxIsFilled,
            invalid && styles.codeInputBoxIsInvalid,
          )}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={i === 0 ? LENGTH : 1}
          value={digit}
          aria-label={digitLabel(i + 1)}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          // The first box takes focus so a returning user can type at once.
          autoFocus={autoFocus && i === 0}
          onChange={(e) => onInput(i, e.target.value)}
          onKeyDown={(e) => onKeyDown(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}
