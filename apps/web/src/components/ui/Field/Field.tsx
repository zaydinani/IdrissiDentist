import clsx from "clsx";
import styles from "./Field.module.scss";

export interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  /** Translated "optional" marker shown next to optional labels. */
  optionalLabel?: string;
  className?: string;
  /** Receives the ids to wire aria-describedby on the control. */
  children: (ids: { describedBy: string | undefined; invalid: boolean }) => React.ReactNode;
}

/** Label + control + hint + error, with the accessibility wiring done once. */
export function Field({
  id,
  label,
  hint,
  error,
  required,
  optionalLabel,
  className,
  children,
}: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={clsx(styles.field, error && styles.fieldHasError, className)}>
      <label className={styles.fieldLabel} htmlFor={id}>
        {label}
        {/* The control carries `required`; the star is only the visual cue. */}
        {required ? <span aria-hidden="true"> *</span> : null}
        {!required && optionalLabel ? (
          <span className={styles.fieldOptional}> ({optionalLabel})</span>
        ) : null}
      </label>
      {hint ? (
        <p className={styles.fieldHint} id={hintId}>
          {hint}
        </p>
      ) : null}
      {children({ describedBy, invalid: Boolean(error) })}
      {error ? (
        <p className={styles.fieldError} id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
