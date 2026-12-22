"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Plus } from "lucide-react";
import { motionReduced } from "@/lib/motion/prefers";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./FaqList.module.scss";

export interface FaqListItem {
  id: string;
  question: string;
  answer: string;
  /** Small clay label above the question (the group, on the FAQ page). */
  category?: string;
}

export interface FaqListProps {
  items: FaqListItem[];
  /** Prefix for element ids, so two lists on a page never clash. */
  idPrefix?: string;
  /** Open this item first (the first one in the design). */
  defaultOpen?: string;
  /** Questions in the display serif (the FAQ page). */
  serif?: boolean;
  /** Heading level of each question: 2 where the list sits right under the page H1. */
  headingLevel?: 2 | 3;
  className?: string;
}

// Matches ease(out) in the tokens.
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

const hashId = () => decodeURIComponent(window.location.hash.slice(1));

/**
 * Questions as disclosure buttons (aria-expanded + labelled region). Several can be open.
 * A link to /faq#question-id opens that question and scrolls to it.
 */
export function FaqList({
  items,
  idPrefix = "",
  defaultOpen,
  serif = false,
  headingLevel = 3,
  className,
}: FaqListProps) {
  const QuestionHeading = headingLevel === 2 ? "h2" : "h3";
  const [open, setOpen] = useState<ReadonlySet<string>>(
    () => new Set(defaultOpen ? [defaultOpen] : []),
  );

  // Read the latest items through a ref: filtering (FAQ search) must not re-run the
  // hash effect, or every keystroke would scroll back to the linked question.
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    const openFromHash = () => {
      const id = hashId();
      const item = itemsRef.current.find((i) => `${idPrefix}${i.id}` === id);
      if (!item) return;
      setOpen((prev) => new Set(prev).add(item.id));
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [idPrefix]);

  // Opening and closing glide instead of jumping, with transform and opacity only: the
  // questions below slide from where they were to where they end up (FLIP), and the answer
  // slides down out of its question. Nothing animates with reduced motion.
  const listRef = useRef<HTMLDivElement>(null);
  const before = useRef<Map<Element, number> | null>(null);
  const justOpened = useRef<string | null>(null);

  const capture = () => {
    const tops = new Map<Element, number>();
    listRef.current
      ?.querySelectorAll(":scope > [data-faq-item]")
      .forEach((el) => tops.set(el, el.getBoundingClientRect().top));
    before.current = tops;
  };

  const flip = (id: string, willOpen: boolean) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (willOpen) next.add(id);
      else next.delete(id);
      return next;
    });

  const toggle = (id: string) => {
    const willOpen = !open.has(id);
    if (motionReduced() || !("animate" in Element.prototype)) return flip(id, willOpen);
    if (!willOpen) {
      const answer = document.getElementById(`${idPrefix}${id}-answer`);
      const fade = answer?.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translateY(-8px)" },
        ],
        { duration: 160, easing: "ease-in", fill: "forwards" },
      );
      if (fade) {
        fade.onfinish = () => {
          capture();
          flip(id, false);
          fade.cancel();
        };
        return;
      }
    }
    capture();
    if (willOpen) justOpened.current = id;
    flip(id, willOpen);
  };

  useLayoutEffect(() => {
    const tops = before.current;
    before.current = null;
    if (!tops) return;
    tops.forEach((top, el) => {
      const dy = top - el.getBoundingClientRect().top;
      if (Math.abs(dy) > 0.5)
        el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], {
          duration: 520,
          easing: EASE_OUT,
        });
    });
    const opened = justOpened.current;
    justOpened.current = null;
    if (opened)
      document.getElementById(`${idPrefix}${opened}-answer`)?.animate(
        [
          { opacity: 0, transform: "translateY(-18px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 520, delay: 60, easing: EASE_OUT, fill: "backwards" },
      );
  }, [open, idPrefix]);

  return (
    <div ref={listRef} className={clsx(styles.faqList, serif && styles.faqListSerif, className)}>
      {items.map((item) => {
        const id = `${idPrefix}${item.id}`;
        const isOpen = open.has(item.id);
        return (
          <div
            key={item.id}
            id={id}
            data-faq-item=""
            className={isOpen ? styles.faqListItemIsOpen : styles.faqListItem}
          >
            <QuestionHeading className={styles.faqListHeading}>
              <button
                type="button"
                id={`${id}-button`}
                className={styles.faqListButton}
                aria-expanded={isOpen}
                aria-controls={`${id}-answer`}
                onClick={() => toggle(item.id)}
              >
                <span className={styles.faqListQuestion}>
                  {item.category ? (
                    <span className={styles.faqListCategory}>{item.category}</span>
                  ) : null}
                  {item.question}
                </span>
                <span className={styles.faqListIcon} aria-hidden="true">
                  <Icon icon={Plus} size="md" />
                </span>
              </button>
            </QuestionHeading>
            <div
              id={`${id}-answer`}
              role="region"
              aria-labelledby={`${id}-button`}
              className={styles.faqListAnswer}
              hidden={!isOpen}
            >
              <p className={styles.faqListAnswerText}>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
