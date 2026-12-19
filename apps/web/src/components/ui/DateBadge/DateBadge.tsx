import clsx from "clsx";
import { formatClinicDate } from "@/lib/utils/dates";
import styles from "./DateBadge.module.scss";

export interface DateBadgeProps {
  /** Clinic calendar date, "YYYY-MM-DD". */
  date: string;
  /** Intl locale, e.g. "en-GB". */
  locale: string;
  className?: string;
}

/** The clay arch with MON / 21 / DEC. The full date is read out once for screen readers. */
export function DateBadge({ date, locale, className }: DateBadgeProps) {
  const part = (options: Intl.DateTimeFormatOptions) => formatClinicDate(date, locale, options);
  return (
    <span className={clsx(styles.dateBadge, className)} data-arch="" data-reveal="wiggle">
      <span className={styles.dateBadgeHidden}>
        {part({ weekday: "long", day: "numeric", month: "long" })}
      </span>
      <span className={styles.dateBadgeSmall} aria-hidden="true">
        {part({ weekday: "short" })}
      </span>
      <span className={styles.dateBadgeDay} aria-hidden="true">
        {part({ day: "numeric" })}
      </span>
      <span className={styles.dateBadgeSmall} aria-hidden="true">
        {part({ month: "short" })}
      </span>
    </span>
  );
}
