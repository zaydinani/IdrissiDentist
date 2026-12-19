import clsx from "clsx";
import { Check, Circle } from "lucide-react";
import { Icon } from "@/components/ui/Icon/Icon";
import type { PasswordChecks } from "@template-dental/shared/password";
import styles from "./PasswordMeter.module.scss";

export interface PasswordMeterProps {
  strength: number;
  strengthLabel: string;
  /** Accessible name of the meter ("Password strength"). */
  label: string;
  checks: PasswordChecks;
  checkLabels: Record<keyof PasswordChecks, string>;
}

/** Four bars and a live checklist that mirror the API's password rules. */
export function PasswordMeter({
  strength,
  strengthLabel,
  label,
  checks,
  checkLabels,
}: PasswordMeterProps) {
  const ok = checks.length && checks.notCommon && checks.notPersonal;
  return (
    <div className={styles.passwordMeter}>
      <div
        className={styles.passwordMeterBars}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={strength}
        aria-valuetext={strengthLabel}
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={clsx(
              styles.passwordMeterBar,
              i < strength && (ok ? styles.passwordMeterBarIsGood : styles.passwordMeterBarIsOn),
            )}
          />
        ))}
      </div>
      <p
        className={clsx(styles.passwordMeterLabel, ok && styles.passwordMeterLabelIsGood)}
        aria-live="polite"
      >
        {strengthLabel}
      </p>
      <ul className={styles.passwordMeterList}>
        {(["notPersonal", "notCommon", "length"] as const).map((key) => (
          <li
            key={key}
            className={clsx(styles.passwordMeterItem, checks[key] && styles.passwordMeterItemIsMet)}
          >
            <Icon icon={checks[key] ? Check : Circle} size="sm" />
            <span>{checkLabels[key]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
