"use client";

import { useState } from "react";
import type { Media as MediaData } from "@/lib/data/schemas";
import { Arch } from "@/components/ui/Arch/Arch";
import { Button } from "@/components/ui/Button/Button";
import { Media } from "@/components/ui/Media/Media";
import styles from "./TeamSwitcher.module.scss";

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  /** Already written out in the page language. */
  languages: string;
  days: string;
  photo: MediaData;
  /** "Book with Dr. Idrissi" link when the person takes appointments. */
  book?: { label: string; href: string };
}

export interface TeamSwitcherProps {
  people: TeamMember[];
  labels: { list: string; languages: string; days: string };
}

/**
 * One arch photo and a list of the four people; choosing one swaps photo and details.
 * Without JS the first person shows, and the Team page has everyone.
 */
export function TeamSwitcher({ people, labels }: TeamSwitcherProps) {
  const [activeId, setActiveId] = useState(people[0]?.id);
  const active = people.find((p) => p.id === activeId) ?? people[0];
  if (!active) return null;

  return (
    <div className={styles.teamSwitcher}>
      <div className={styles.teamSwitcherPhoto}>
        <Arch ratio="4:5" tone="sage" bottom="lg">
          <Media
            key={active.id}
            media={active.photo}
            sizes="(min-width: 1024px) 40vw, 90vw"
            fill
            className={styles.teamSwitcherImage}
          />
        </Arch>
      </div>
      <div className={styles.teamSwitcherSide}>
        <ul className={styles.teamSwitcherList} aria-label={labels.list}>
          {people.map((person) => {
            const isActive = person.id === active.id;
            return (
              <li key={person.id}>
                <button
                  type="button"
                  className={isActive ? styles.teamSwitcherItemIsActive : styles.teamSwitcherItem}
                  aria-pressed={isActive}
                  aria-controls="team-detail"
                  onClick={() => setActiveId(person.id)}
                >
                  <span className={styles.teamSwitcherName}>{person.name}</span>
                  <span className={styles.teamSwitcherRole}>{person.role}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div id="team-detail" className={styles.teamSwitcherDetail} aria-live="polite">
          <p className={styles.teamSwitcherBio}>{active.bio}</p>
          <dl className={styles.teamSwitcherFacts}>
            <div className={styles.teamSwitcherFact}>
              <dt className={styles.teamSwitcherFactLabel}>{labels.languages}</dt>
              <dd className={styles.teamSwitcherFactValue}>{active.languages}</dd>
            </div>
            <div className={styles.teamSwitcherFact}>
              <dt className={styles.teamSwitcherFactLabel}>{labels.days}</dt>
              <dd className={styles.teamSwitcherFactValue}>{active.days}</dd>
            </div>
          </dl>
          {active.book ? <Button href={active.book.href}>{active.book.label}</Button> : null}
        </div>
      </div>
    </div>
  );
}
