import clsx from "clsx";
import { MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button/Button";
import { Eyebrow } from "@/components/ui/Eyebrow/Eyebrow";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./CallCard.module.scss";

export type CallCardTone = "ink" | "clay";

export interface CallCardProps {
  tone?: CallCardTone;
  eyebrow?: string;
  title?: string;
  text?: string;
  call: { href: string; label: string };
  whatsapp?: { href: string; label: string };
  /** Small line under the buttons, e.g. opening hours. */
  footnote?: string;
  className?: string;
}

/** When the answer is "call us": a phone button first, WhatsApp second. */
export function CallCard({
  tone = "ink",
  eyebrow,
  title,
  text,
  call,
  whatsapp,
  footnote,
  className,
}: CallCardProps) {
  return (
    <div className={clsx(styles.callCard, className)} data-scheme={tone}>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      {title ? <p className={styles.callCardTitle}>{title}</p> : null}
      {text ? <p className={styles.callCardText}>{text}</p> : null}
      <div className={styles.callCardActions}>
        <Button
          href={call.href}
          size="lg"
          block={tone === "ink"}
          icon={<Icon icon={Phone} size="sm" />}
        >
          {call.label}
        </Button>
        {whatsapp ? (
          <Button
            href={whatsapp.href}
            variant="secondary"
            size="lg"
            block={tone === "ink"}
            icon={<Icon icon={MessageCircle} size="sm" />}
          >
            {whatsapp.label}
          </Button>
        ) : null}
      </div>
      {footnote ? <p className={styles.callCardFootnote}>{footnote}</p> : null}
    </div>
  );
}
