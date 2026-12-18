import { getTranslations } from "next-intl/server";
import { ChevronRight } from "lucide-react";
import type { Locale } from "@/brand.config";
import { Link } from "@/lib/i18n/navigation";
import { Icon } from "@/components/ui/Icon/Icon";
import styles from "./Breadcrumbs.module.scss";

export interface BreadcrumbItem {
  label: string;
  /** Omit on the current page (last item). */
  href?: string;
}

export interface BreadcrumbsProps {
  locale: Locale;
  items: BreadcrumbItem[];
}

/** Care pages: Home › Care › Fillings. The matching BreadcrumbList JSON-LD lives in lib/seo. */
export async function Breadcrumbs({ locale, items }: BreadcrumbsProps) {
  const t = await getTranslations({ locale, namespace: "breadcrumbs" });
  return (
    <nav aria-label={t("label")} className={styles.breadcrumbs}>
      <ol className={styles.breadcrumbsList}>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={styles.breadcrumbsItem}>
              {item.href && !last ? (
                <Link href={item.href} className={styles.breadcrumbsLink}>
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined}>{item.label}</span>
              )}
              {last ? null : (
                <Icon
                  icon={ChevronRight}
                  size="sm"
                  flipInRtl
                  className={styles.breadcrumbsSeparator}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
