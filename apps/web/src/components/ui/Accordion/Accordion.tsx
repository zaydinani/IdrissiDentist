import clsx from "clsx";
import { Plus } from "lucide-react";
import { Icon } from "../Icon/Icon";
import styles from "./Accordion.module.scss";

export interface AccordionItem {
  id: string;
  question: string;
  answer: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Open the first item on load (FAQ preview in the design). */
  openFirst?: boolean;
  /** Group name: opening one closes the others (native <details name>). */
  name?: string;
  className?: string;
}

/** Native details/summary: works without JavaScript and with keyboard by default. */
export function Accordion({ items, openFirst = false, name, className }: AccordionProps) {
  return (
    <div className={clsx(styles.accordion, className)}>
      {items.map((item, i) => (
        <details
          key={item.id}
          className={styles.accordionItem}
          name={name}
          open={openFirst && i === 0}
        >
          <summary className={styles.accordionSummary}>
            <span className={styles.accordionQuestion}>{item.question}</span>
            <span className={styles.accordionIcon}>
              <Icon icon={Plus} size="md" />
            </span>
          </summary>
          <div className={styles.accordionAnswer}>{item.answer}</div>
        </details>
      ))}
    </div>
  );
}
