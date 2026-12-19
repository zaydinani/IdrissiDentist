import { getTranslations } from "next-intl/server";
import type { Locale } from "@/brand.config";
import { Button } from "@/components/ui/Button/Button";
import { EmptyState } from "../EmptyState/EmptyState";

/** Shown when a role opens a screen it doesn't have (the API refuses the data anyway). */
export async function PermissionDenied({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "admin.common" });
  return (
    <div role="alert">
      <EmptyState
        title={t("deniedTitle")}
        text={t("deniedBody")}
        action={
          <Button href="/admin" variant="secondary">
            {t("deniedBack")}
          </Button>
        }
      />
    </div>
  );
}
