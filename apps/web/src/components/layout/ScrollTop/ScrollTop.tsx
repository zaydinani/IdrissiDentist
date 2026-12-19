import { ArrowUp } from "lucide-react";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./ScrollTop.module.scss";

export interface ScrollTopProps {
  label: string;
}

/**
 * A small clay arch at the top edge of the footer, back to the start of the page.
 * A plain link to the skip-link target: works without JavaScript and moves focus there too.
 */
export function ScrollTop({ label }: ScrollTopProps) {
  return (
    <a href="#top" className={styles.scrollTop} data-arch="" data-reveal="wiggle">
      <Icon icon={ArrowUp} size="md" />
      <span className={styles.scrollTopLabel}>{label}</span>
    </a>
  );
}
