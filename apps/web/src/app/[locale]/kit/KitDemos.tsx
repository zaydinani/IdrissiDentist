"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button/Button";
import { Checkbox } from "@/components/ui/Checkbox/Checkbox";
import { Chip } from "@/components/ui/Chip/Chip";
import { ChipGroup } from "@/components/ui/ChipGroup/ChipGroup";
import { Field } from "@/components/ui/Field/Field";
import { Input } from "@/components/ui/Input/Input";
import { Textarea } from "@/components/ui/Textarea/Textarea";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import { ToastProvider, useToast } from "@/components/ui/Toast/Toast";
import styles from "./page.module.scss";

interface FormLabels {
  name: string;
  nameHint: string;
  phone: string;
  phoneError: string;
  email: string;
  note: string;
  noteHint: string;
  reason: string;
  child: string;
  consent: string;
  chips: string[];
  fullChip: string;
}

/** Field states for the kit: default, hint, error, optional, counter, chips, toggle, checkbox. */
export function KitFormDemo({ labels }: { labels: FormLabels }) {
  const t = useTranslations("form");
  const [reason, setReason] = useState(labels.chips[0]);
  return (
    <div className={styles.kitForm}>
      <fieldset className={styles.kitFieldset}>
        <legend className={styles.kitLegend}>{labels.reason}</legend>
        <div className={styles.kitRow}>
          {labels.chips.map((c) => (
            <Chip key={c} selected={reason === c} onClick={() => setReason(c)}>
              {c}
            </Chip>
          ))}
          <Chip disabled>{labels.fullChip}</Chip>
        </div>
      </fieldset>
      <Field id="kit-name" label={labels.name} hint={labels.nameHint} required>
        {({ describedBy }) => (
          <Input id="kit-name" autoComplete="name" aria-describedby={describedBy} required />
        )}
      </Field>
      <Field id="kit-phone" label={labels.phone} error={labels.phoneError} required>
        {({ describedBy, invalid }) => (
          <Input
            id="kit-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            defaultValue="06 12"
            invalid={invalid}
            aria-describedby={describedBy}
            required
          />
        )}
      </Field>
      <Field id="kit-email" label={labels.email} optionalLabel={t("optional")}>
        {({ describedBy }) => (
          <Input id="kit-email" type="email" autoComplete="email" aria-describedby={describedBy} />
        )}
      </Field>
      <Field id="kit-note" label={labels.note} hint={labels.noteHint} optionalLabel={t("optional")}>
        {({ describedBy }) => (
          <Textarea
            id="kit-note"
            maxLength={300}
            aria-describedby={describedBy}
            counterLabel={(count) => t("charsLeft", { count })}
          />
        )}
      </Field>
      <Toggle id="kit-child" label={labels.child} />
      <Checkbox id="kit-consent" label={labels.consent} />
    </div>
  );
}

function ToastButtons({
  labels,
}: {
  labels: { success: string; error: string; successText: string; errorText: string };
}) {
  const toast = useToast();
  return (
    <div className={styles.kitRow}>
      <Button variant="secondary" onClick={() => toast.show(labels.successText)}>
        {labels.success}
      </Button>
      <Button variant="secondary" onClick={() => toast.show(labels.errorText, "error")}>
        {labels.error}
      </Button>
    </div>
  );
}

export function KitToastDemo({
  labels,
}: {
  labels: { success: string; error: string; successText: string; errorText: string };
}) {
  const t = useTranslations("common");
  return (
    <ToastProvider closeLabel={t("close")}>
      <ToastButtons labels={labels} />
    </ToastProvider>
  );
}

/** ChipGroup is controlled, so the kit needs a small stateful wrapper. */
export function KitChipGroupDemo({
  label,
  options,
}: {
  label: string;
  options: { value: string; label: string }[];
}) {
  const [value, setValue] = useState(options[0]?.value ?? "");
  return <ChipGroup label={label} options={options} value={value} onChange={setValue} />;
}
