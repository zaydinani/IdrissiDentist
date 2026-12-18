"use client";

import { useState } from "react";
import clsx from "clsx";
import styles from "./Textarea.module.scss";

export interface TextareaProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className"
> {
  invalid?: boolean;
  /** Shows a live "n characters left" counter when maxLength is set. */
  counterLabel?: (left: number) => string;
  className?: string;
}

export function Textarea({
  invalid = false,
  counterLabel,
  maxLength,
  className,
  onChange,
  defaultValue,
  ...rest
}: TextareaProps) {
  const [length, setLength] = useState(String(defaultValue ?? "").length);
  const left = maxLength !== undefined ? maxLength - length : undefined;
  return (
    <div className={styles.textareaWrap}>
      <textarea
        className={clsx(styles.textarea, invalid && styles.textareaIsInvalid, className)}
        aria-invalid={invalid || undefined}
        maxLength={maxLength}
        defaultValue={defaultValue}
        onChange={(e) => {
          setLength(e.target.value.length);
          onChange?.(e);
        }}
        {...rest}
      />
      {left !== undefined && counterLabel ? (
        <p
          className={clsx(styles.textareaCounter, left < 30 && styles.textareaCounterIsLow)}
          aria-live="polite"
        >
          {counterLabel(left)}
        </p>
      ) : null}
    </div>
  );
}
