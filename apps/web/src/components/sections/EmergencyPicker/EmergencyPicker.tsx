"use client";

import { useState } from "react";
import clsx from "clsx";
import { ChipGroup } from "@/components/ui/ChipGroup/ChipGroup";
import { NumberedList } from "@/components/ui/NumberedList/NumberedList";
import styles from "./EmergencyPicker.module.scss";

export interface EmergencyScenario {
  id: string;
  label: string;
  title: string;
  /** "Call today", "Call now: every minute counts" */
  urgency: string;
  steps: string[];
  avoid: string;
}

export interface EmergencyPickerProps {
  /** Accessible name of the chips ("What happened?"). */
  label: string;
  /** "Avoid" */
  avoidLabel: string;
  scenarios: EmergencyScenario[];
  /** Beside the steps: who to call (server-rendered). */
  aside: React.ReactNode;
  className?: string;
}

/**
 * "What happened?": one chip per situation, first-aid steps for the chosen one.
 * The steps sit in a live region, so a screen reader hears the new title on change.
 */
export function EmergencyPicker({
  label,
  avoidLabel,
  scenarios,
  aside,
  className,
}: EmergencyPickerProps) {
  const [id, setId] = useState(scenarios[0]?.id ?? "");
  const current = scenarios.find((s) => s.id === id) ?? scenarios[0];
  return (
    <div className={clsx(styles.emergencyPicker, className)}>
      <ChipGroup
        label={label}
        options={scenarios.map((s) => ({ value: s.id, label: s.label }))}
        value={id}
        onChange={setId}
      />
      <div className={styles.emergencyPickerGrid}>
        {current ? (
          <article className={styles.emergencyPickerPanel} aria-live="polite" aria-atomic="true">
            <header className={styles.emergencyPickerHead}>
              <h3 className={styles.emergencyPickerTitle}>{current.title}</h3>
              <span className={styles.emergencyPickerUrgency}>{current.urgency}</span>
            </header>
            <NumberedList
              items={current.steps.map((text) => ({ text }))}
              variant="steps"
              numbering="plain"
            />
            <div className={styles.emergencyPickerAvoid}>
              <p className={styles.emergencyPickerAvoidLabel}>{avoidLabel}</p>
              <p>{current.avoid}</p>
            </div>
          </article>
        ) : null}
        <div className={styles.emergencyPickerAside}>{aside}</div>
      </div>
    </div>
  );
}
