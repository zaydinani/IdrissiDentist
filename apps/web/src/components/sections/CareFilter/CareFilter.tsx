"use client";

import { useState } from "react";
import clsx from "clsx";
import { ChipGroup, type ChipOption } from "@/components/ui/ChipGroup/ChipGroup";
import styles from "./CareFilter.module.scss";

export interface CareFilterProps {
  /** Accessible name of the chip group ("Show treatments for"). */
  label: string;
  /** First option is "all". */
  options: ChipOption<string>[];
  /** "6 treatments", per option value, worked out on the server. */
  counts: Record<string, string>;
  /** Server-rendered rows, each with data-category. */
  children: React.ReactNode;
  className?: string;
}

/**
 * Filters the /care list without re-rendering it: the chosen category goes on the list as
 * data-filter and CSS hides the other rows, so the rows stay server components.
 */
export function CareFilter({ label, options, counts, children, className }: CareFilterProps) {
  const [value, setValue] = useState(options[0]?.value ?? "all");
  return (
    <div className={clsx(styles.careFilter, className)}>
      <div className={styles.careFilterBar}>
        <ChipGroup label={label} options={options} value={value} onChange={setValue} />
        <p className={styles.careFilterCount} aria-live="polite">
          {counts[value]}
        </p>
      </div>
      <ul className={styles.careFilterList} data-filter={value} role="list">
        {children}
      </ul>
    </div>
  );
}
