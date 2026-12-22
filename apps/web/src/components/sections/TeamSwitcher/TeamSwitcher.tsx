"use client";

import { useLayoutEffect, useRef, useState } from "react";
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

interface Swap {
  activeId: string;
  previousId?: string;
  /** 1: the new photo comes up from below (a later name), -1: down from above. */
  direction: 1 | -1;
}

/**
 * One arch photo and a list of the four people; choosing one slides the new photo in over
 * the old one, and the clay marker glides along the list to the chosen name.
 * Without JS the first person shows, and the Team page has everyone.
 */
export function TeamSwitcher({ people, labels }: TeamSwitcherProps) {
  const [swap, setSwap] = useState<Swap>({ activeId: people[0]?.id ?? "", direction: 1 });
  const listRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);

  const active = people.find((p) => p.id === swap.activeId) ?? people[0];
  const previous = people.find((p) => p.id === swap.previousId);

  // The marker is one element moved with transform only: it slides to the chosen row and
  // stretches to its height. Measured again whenever the list changes size.
  useLayoutEffect(() => {
    const list = listRef.current;
    const marker = markerRef.current;
    if (!list || !marker) return;
    const place = () => {
      const row = list.querySelector<HTMLElement>("[aria-pressed='true']");
      if (!row) return;
      const base = marker.offsetHeight || 1;
      marker.style.transform = `translateY(${row.offsetTop}px) scaleY(${row.offsetHeight / base})`;
      list.setAttribute("data-ready", "");
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(list);
    return () => ro.disconnect();
  }, [swap.activeId]);

  if (!active) return null;

  const choose = (id: string) => {
    if (id === swap.activeId) return;
    const from = people.findIndex((p) => p.id === swap.activeId);
    const to = people.findIndex((p) => p.id === id);
    setSwap({ activeId: id, previousId: swap.activeId, direction: to > from ? 1 : -1 });
  };

  return (
    <div className={styles.teamSwitcher}>
      <div className={styles.teamSwitcherPhoto}>
        <Arch ratio="4:5" tone="sage" bottom="lg">
          {previous ? (
            <div
              key={`out-${previous.id}`}
              className={styles.teamSwitcherLayerOut}
              data-direction={swap.direction}
            >
              <Media media={previous.photo} sizes="(min-width: 1024px) 40vw, 90vw" fill />
            </div>
          ) : null}
          <div
            key={`in-${active.id}`}
            className={previous ? styles.teamSwitcherLayerIn : styles.teamSwitcherLayer}
            data-direction={swap.direction}
          >
            <Media media={active.photo} sizes="(min-width: 1024px) 40vw, 90vw" fill />
          </div>
        </Arch>
      </div>
      <div className={styles.teamSwitcherSide}>
        <div ref={listRef} className={styles.teamSwitcherListWrap}>
          <span ref={markerRef} className={styles.teamSwitcherMarker} aria-hidden="true" />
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
                    onClick={() => choose(person.id)}
                  >
                    <span className={styles.teamSwitcherName}>{person.name}</span>
                    <span className={styles.teamSwitcherRole}>{person.role}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div id="team-detail" aria-live="polite">
          <div key={active.id} className={styles.teamSwitcherDetailInner}>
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
    </div>
  );
}
