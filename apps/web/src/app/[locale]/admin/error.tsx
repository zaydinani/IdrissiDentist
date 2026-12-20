"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button/Button";
import { EmptyState } from "@/components/admin/EmptyState/EmptyState";

/** The dashboard can't reach apps/api (not started, or down): say so plainly. */
export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("admin");
  return (
    <EmptyState
      title={t("common.errorTitle")}
      text={t("common.errorBody")}
      action={<Button onClick={reset}>{t("actions.retry")}</Button>}
    />
  );
}
