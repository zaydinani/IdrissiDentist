"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { Search } from "lucide-react";
import { Icon } from "@/components/ui/Icon/Icon";
import { TextLink } from "@/components/ui/TextLink/TextLink";
import { FaqList, type FaqListItem } from "../FaqList/FaqList";
import styles from "./FaqBrowser.module.scss";

export interface FaqGroup {
  id: string;
  label: string;
  items: { id: string; question: string; answer: string }[];
}

export interface FaqBrowserProps {
  groups: FaqGroup[];
  labels: {
    all: string;
    /** Accessible name of the topic list. */
    topics: string;
    search: string;
    placeholder: string;
    /** "No question matches “{query}”." */
    empty: string;
    emptyAction: string;
  };
  /** WhatsApp link offered when nothing matches. */
  ask: string;
  /** The page H1 block, placed beside the search field in the hero row. */
  heading: React.ReactNode;
  /** Short line above the search field. */
  intro: string;
  className?: string;
}

type GroupedItem = FaqListItem & { group: string };

/** Lower-case, accents removed, so "réservation" finds "reservation". */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * The FAQ page: search and topics on one side, grouped answers on the other.
 * A deep link (/faq#id) clears any filter so the linked question is always shown.
 */
export function FaqBrowser({ groups, labels, ask, heading, intro, className }: FaqBrowserProps) {
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);

  useEffect(() => {
    const reset = () => {
      if (window.location.hash.length > 1) {
        setGroup("all");
        setQuery("");
      }
    };
    window.addEventListener("hashchange", reset);
    return () => window.removeEventListener("hashchange", reset);
  }, []);

  const all: GroupedItem[] = useMemo(
    () => groups.flatMap((g) => g.items.map((i) => ({ ...i, category: g.label, group: g.id }))),
    [groups],
  );

  const items = useMemo(() => {
    const q = fold(deferred.trim());
    return all.filter(
      (i) =>
        (group === "all" || i.group === group) &&
        (!q || fold(`${i.question} ${i.answer} ${i.category ?? ""}`).includes(q)),
    );
  }, [all, group, deferred]);

  const topics = [
    { id: "all", label: labels.all, count: all.length },
    ...groups.map((g) => ({ id: g.id, label: g.label, count: g.items.length })),
  ];

  return (
    <div className={clsx(styles.faqBrowser, className)}>
      <div className={styles.faqBrowserHeading}>{heading}</div>
      <div className={styles.faqBrowserSearch} data-reveal="settle">
        <p className={styles.faqBrowserIntro}>{intro}</p>
        <label className={styles.faqBrowserField}>
          <span className={styles.faqBrowserHidden}>{labels.search}</span>
          <Icon icon={Search} size="sm" className={styles.faqBrowserIcon} />
          <input
            type="search"
            className={styles.faqBrowserInput}
            placeholder={labels.placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            enterKeyHint="search"
          />
        </label>
      </div>

      <nav className={styles.faqBrowserTopics} aria-label={labels.topics}>
        <ul role="list" className={styles.faqBrowserTopicList}>
          {topics.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                className={clsx(
                  styles.faqBrowserTopic,
                  group === t.id && styles.faqBrowserTopicIsActive,
                )}
                aria-pressed={group === t.id}
                onClick={() => setGroup(t.id)}
              >
                <span>{t.label}</span>
                <span className={styles.faqBrowserCount}>{t.count}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.faqBrowserResults}>
        {items.length > 0 ? (
          <FaqList items={items} defaultOpen={items[0]?.id} serif headingLevel={2} />
        ) : null}
        {/* Live only for the empty state: announcing every match list would be noise. */}
        <div aria-live="polite">
          {items.length === 0 ? (
            <div className={styles.faqBrowserEmpty}>
              <p>{labels.empty.replace("{query}", query.trim())}</p>
              <TextLink href={ask}>{labels.emptyAction}</TextLink>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
