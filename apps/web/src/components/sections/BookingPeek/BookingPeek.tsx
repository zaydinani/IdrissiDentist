"use client";

import { useState } from "react";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import type { HomeContent } from "@/lib/data/content-schema";
import type { ServiceId } from "@/lib/data/schemas";
import { Link } from "@/lib/i18n/navigation";
import { Button } from "@/components/ui/Button/Button";
import { Chip } from "@/components/ui/Chip/Chip";
import { Heading } from "@/components/ui/Heading/Heading";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./BookingPeek.module.scss";

export interface PeekSlot {
  key: string;
  weekday: string;
  day: string;
  time: string;
  detail: string;
  /** Booking flow with service, day and time already picked. */
  href: string;
  /** "Tue 16 at 09:00", used in the main button. */
  summary: string;
}

export interface BookingPeekProps {
  content: HomeContent["booking"];
  /** Next free times per reason, from the real calendar. Emergencies have none: they call. */
  slots: Partial<Record<ServiceId, PeekSlot[]>>;
  phone: { href: string; label: string };
  whatsappHref: string;
}

/** A live peek into the calendar: pick a reason, see the next three free times, jump into booking. */
export function BookingPeek({ content, slots, phone, whatsappHref }: BookingPeekProps) {
  const first = content.reasons[0]?.id ?? "check-ups";
  const [reason, setReason] = useState<ServiceId>(first);
  const reasonSlots = slots[reason] ?? [];
  const [picked, setPicked] = useState<string | undefined>(undefined);
  const chosen = reasonSlots.find((s) => s.key === picked) ?? reasonSlots[0];
  const urgent = reason === "emergencies";

  return (
    <div className={styles.bookingPeek} data-scheme="sage">
      <div className={styles.bookingPeekTop}>
        <span className={styles.bookingPeekEyebrow}>{content.eyebrow}</span>
        <span className={styles.bookingPeekLive}>
          <span className={styles.bookingPeekDot} aria-hidden="true" />
          {content.live}
        </span>
      </div>
      <Heading id="booking-title" level={2} size="h2" headline={content.headline} />

      <fieldset className={styles.bookingPeekReasons}>
        <legend className={styles.bookingPeekLabel}>{content.reasonLabel}</legend>
        <div className={styles.bookingPeekChips}>
          {content.reasons.map((r) => (
            <Chip
              key={r.id}
              selected={r.id === reason}
              aria-pressed={r.id === reason}
              onClick={() => {
                setReason(r.id);
                setPicked(undefined);
              }}
            >
              {r.label}
            </Chip>
          ))}
        </div>
      </fieldset>

      <div aria-live="polite" className={styles.bookingPeekResult}>
        {urgent ? (
          <div className={styles.bookingPeekUrgent} data-scheme="clay">
            <p className={styles.bookingPeekUrgentTitle}>{content.urgentTitle}</p>
            <p className={styles.bookingPeekUrgentText}>{content.urgentText}</p>
            <div className={styles.bookingPeekActions}>
              <Button href={phone.href} variant="secondary" icon={<Icon icon={Phone} size="sm" />}>
                {content.callPrefix} {phone.label}
              </Button>
              <Button
                href={whatsappHref}
                variant="secondary"
                icon={<Icon icon={MessageCircle} size="sm" />}
              >
                WhatsApp
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className={styles.bookingPeekLabel}>{content.nextLabel}</p>
            {reasonSlots.length > 0 ? (
              <ul className={styles.bookingPeekSlots}>
                {reasonSlots.map((slot) => {
                  const isPicked = slot.key === chosen?.key;
                  return (
                    <li key={slot.key}>
                      <button
                        type="button"
                        className={
                          isPicked ? styles.bookingPeekSlotIsPicked : styles.bookingPeekSlot
                        }
                        aria-pressed={isPicked}
                        onClick={() => setPicked(slot.key)}
                      >
                        <span className={styles.bookingPeekWeekday}>{slot.weekday}</span>
                        <span className={styles.bookingPeekDay}>{slot.day}</span>
                        <span className={styles.bookingPeekTime} dir="ltr">
                          {slot.time}
                        </span>
                        <span className={styles.bookingPeekDetail}>{slot.detail}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className={styles.bookingPeekNone}>{content.none}</p>
            )}
            <Link href={chosen?.href ?? "/book"} className={styles.bookingPeekCta}>
              <span>{chosen ? `${content.ctaPrefix} ${chosen.summary}` : content.ctaFallback}</span>
              <span className={styles.bookingPeekCtaArrow} aria-hidden="true">
                <Icon icon={ArrowRight} size="sm" flipInRtl />
              </span>
            </Link>
          </>
        )}
      </div>

      <p className={styles.bookingPeekNote}>
        {content.note} ·{" "}
        <Link href="/book" className={styles.bookingPeekLink}>
          {content.calendarLink}
        </Link>
      </p>
    </div>
  );
}
