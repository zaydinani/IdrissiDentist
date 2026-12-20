import { getTranslations } from "next-intl/server";
import { brand, type Locale } from "@/brand.config";
import { Wordmark } from "@/components/ui/Wordmark/Wordmark";
import { SmileLine } from "@/components/ui/SmileLine/SmileLine";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch/LanguageSwitch";
import styles from "./AuthPanel.module.scss";

export interface AuthPanelProps {
  locale: Locale;
  children: React.ReactNode;
}

/** Sign-in, 2FA and first-login screens: dark brand panel beside a calm form column. */
export async function AuthPanel({ locale, children }: AuthPanelProps) {
  const t = await getTranslations({ locale, namespace: "admin.auth" });
  return (
    <div className={styles.authPanel}>
      <aside className={styles.authPanelBrand} data-scheme="ink">
        <Wordmark size="md" compact />
        <div className={styles.authPanelArt} data-scheme="clay" aria-hidden="true">
          <SmileLine variant="inline" draw className={styles.authPanelSmile} />
        </div>
        <div className={styles.authPanelCopy}>
          <p className={styles.authPanelTitle}>
            {t("panelTitle")} <em className={styles.authPanelWord}>{t("panelWord")}</em>
          </p>
          <p className={styles.authPanelText}>{t("panelText")}</p>
        </div>
        <p className={styles.authPanelFoot}>{t("panelFoot", { clinic: brand.name })}</p>
        <SmileLine variant="art" className={styles.authPanelEdge} />
      </aside>
      <main id="content" className={styles.authPanelMain}>
        <div className={styles.authPanelForm}>
          {children}
          <LanguageSwitch className={styles.authPanelLanguages} />
        </div>
      </main>
    </div>
  );
}
