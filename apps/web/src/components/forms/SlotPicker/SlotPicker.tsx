"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import type { Slot } from "@/lib/data/schemas";
import { Button } from "@/components/ui/Button/Button";
import { Skeleton } from "@/components/ui/Skeleton/Skeleton";
import styles from "./SlotPicker.module.scss";

export interface SlotPickerLabels {
  morning: string;
  afternoon: string;
  taken: string;
  none: string;
  saturdayNote: string;
  loadError: string;
  retry: string;
}

export interface SlotPickerProps {
  treatment: string;
  dentist: string;
  date: string;
  /** Saturday shows the "mornings only" note. */
  isSaturday: boolean;
  value: string | undefined;
  onChange: (time: string) => void;
  labels: SlotPickerLabels;
  /** Id of the step title that names the groups. */
  labelledBy: string;
}

/**
 * Times for one day, morning and afternoon. Taken times stay in place, crossed out and
 * disabled, so the day's shape doesn't jump around between visits.
 */
export function SlotPicker({
  treatment,
  dentist,
  date,
  isSaturday,
  value,
  onChange,
  labels,
  labelledBy,
}: SlotPickerProps) {
  const key = `${treatment}|${dentist}|${date}`;
  const [results, setResults] = useState<Record<string, Slot[] | "error">>({});
  const result = results[key];

  useEffect(() => {
    if (result !== undefined) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ treatment, dentist, date });
    fetch(`/api/slots?${query}`, { signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<{ slots: Slot[] }>) : Promise.reject()))
      .then(({ slots }) => setResults((prev) => ({ ...prev, [key]: slots })))
      .catch(() => {
        if (!controller.signal.aborted) setResults((prev) => ({ ...prev, [key]: "error" }));
      });
    return () => controller.abort();
  }, [key, result, treatment, dentist, date]);

  if (result === undefined) {
    return (
      <div className={styles.slotPicker} aria-busy="true">
        <Skeleton shape="pill" count={6} className={styles.slotPickerSkeleton} />
      </div>
    );
  }

  if (result === "error") {
    return (
      <div className={styles.slotPickerError} role="alert">
        <p>{labels.loadError}</p>
        <Button
          variant="secondary"
          onClick={() =>
            setResults((prev) => {
              const next = { ...prev };
              delete next[key];
              return next;
            })
          }
        >
          {labels.retry}
        </Button>
      </div>
    );
  }

  const free = result.filter((s) => !s.taken);
  if (free.length === 0) {
    return (
      <p className={styles.slotPickerEmpty} role="status">
        {labels.none}
      </p>
    );
  }

  const groups = (["morning", "afternoon"] as const)
    .map((period) => ({ period, slots: result.filter((s) => s.period === period) }))
    .filter((g) => g.slots.length > 0);

  return (
    <div className={styles.slotPicker}>
      {groups.map((g) => (
        <fieldset
          key={g.period}
          className={styles.slotPickerGroup}
          aria-labelledby={`${labelledBy} ${labelledBy}-${g.period}`}
        >
          <p id={`${labelledBy}-${g.period}`} className={styles.slotPickerPeriod}>
            {labels[g.period]}
          </p>
          <div className={styles.slotPickerTimes}>
            {g.slots.map((s) => {
              const id = `slot-${s.time.replace(":", "")}`;
              return (
                <label
                  key={s.time}
                  htmlFor={id}
                  className={clsx(styles.slotPickerTime, s.taken && styles.slotPickerTimeIsTaken)}
                >
                  <input
                    id={id}
                    type="radio"
                    name="time"
                    value={s.time}
                    checked={value === s.time}
                    disabled={s.taken}
                    onChange={() => onChange(s.time)}
                    className={styles.slotPickerInput}
                  />
                  <span dir="ltr">{s.time}</span>
                  {s.taken ? (
                    <span className={styles.slotPickerHidden}>, {labels.taken}</span>
                  ) : null}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      {isSaturday ? <p className={styles.slotPickerNote}>{labels.saturdayNote}</p> : null}
    </div>
  );
}
