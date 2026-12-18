import clsx from "clsx";
import { DateBadge } from "@/components/ui/DateBadge/DateBadge";
import { StatusPill, type StatusKind } from "@/components/ui/StatusPill/StatusPill";
import styles from "./AppointmentCard.module.scss";

export interface AppointmentCardProps {
  /** Clinic date "YYYY-MM-DD" and time "HH:MM". */
  date: string;
  time: string;
  /** Intl locale for the date badge. */
  intl: string;
  /** "Check-up · about 30 minutes". */
  what: string;
  /** "with Dr. Salma Idrissi". */
  who: string;
  status?: { kind: StatusKind; label: string };
  /** wide: badge beside the time, a where/reference row and actions (confirmation).
   *  compact: everything stacked in one column (manage). */
  layout?: "wide" | "compact";
  where?: { label: string; lines: string[] };
  reference: { label: string; value: string };
  /** Buttons under the card's details. */
  children?: React.ReactNode;
  className?: string;
}

/** The ink appointment card: clay arch date, big time, treatment and dentist. */
export function AppointmentCard({
  date,
  time,
  intl,
  what,
  who,
  status,
  layout = "wide",
  where,
  reference,
  children,
  className,
}: AppointmentCardProps) {
  const wide = layout === "wide";
  return (
    <div
      className={clsx(styles.appointmentCard, wide && styles.appointmentCardIsWide, className)}
      data-scheme="ink"
    >
      <div className={styles.appointmentCardHead}>
        <DateBadge date={date} locale={intl} className={styles.appointmentCardBadge} />
        <div className={styles.appointmentCardWhen}>
          {status ? <StatusPill status={status.kind} label={status.label} /> : null}
          <p className={styles.appointmentCardTime} dir="ltr">
            {time}
          </p>
          <p className={styles.appointmentCardWhat}>
            {wide ? (
              <>
                {what}
                <br />
                {who}
              </>
            ) : (
              <>
                {what} · {who}
              </>
            )}
          </p>
          {!wide ? (
            <p className={styles.appointmentCardSmall}>
              {where?.lines.join(", ")} · {reference.label} <span dir="ltr">{reference.value}</span>
            </p>
          ) : null}
        </div>
      </div>

      {wide ? (
        <dl className={styles.appointmentCardFacts}>
          {where ? (
            <div className={styles.appointmentCardFact}>
              <dt className={styles.appointmentCardLabel}>{where.label}</dt>
              {where.lines.map((l) => (
                <dd key={l} className={styles.appointmentCardValue}>
                  {l}
                </dd>
              ))}
            </div>
          ) : null}
          <div className={styles.appointmentCardFact}>
            <dt className={styles.appointmentCardLabel}>{reference.label}</dt>
            <dd className={styles.appointmentCardValue} dir="ltr">
              {reference.value}
            </dd>
          </div>
        </dl>
      ) : null}

      {children ? <div className={styles.appointmentCardActions}>{children}</div> : null}
    </div>
  );
}
