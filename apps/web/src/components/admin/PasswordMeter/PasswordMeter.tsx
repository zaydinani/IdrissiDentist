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
  /** Nothing typed yet: no bars, no verdict, nothing ticked. */
  empty?: boolean;
}

/** Four bars and a live checklist that mirror the API's password rules. */
export function PasswordMeter({
  strength,
  strengthLabel,
  label,
  checks,
  checkLabels,
  empty = false,
}: PasswordMeterProps) {
  const met = (key: keyof PasswordChecks) => !empty && checks[key];
  const ok = met("length") && met("notCommon") && met("notPersonal");
  const shown = empty ? 0 : strength;
  return (
    <div className={styles.passwordMeter}>
      <div
        className={styles.passwordMeterBars}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={shown}
        aria-valuetext={empty ? undefined : strengthLabel}
      >
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={clsx(
              styles.passwordMeterBar,
              i < shown && (ok ? styles.passwordMeterBarIsGood : styles.passwordMeterBarIsOn),
            )}
          />
        ))}
      </div>
      <p
        className={clsx(styles.passwordMeterLabel, ok && styles.passwordMeterLabelIsGood)}
        aria-live="polite"
      >
        {empty ? null : strengthLabel}
      </p>
      <ul className={styles.passwordMeterList}>
        {(["notPersonal", "notCommon", "length"] as const).map((key) => (
          <li
            key={key}
            className={clsx(styles.passwordMeterItem, met(key) && styles.passwordMeterItemIsMet)}
          >
            <Icon icon={met(key) ? Check : Circle} size="sm" />
            <span>{checkLabels[key]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
