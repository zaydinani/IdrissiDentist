import type { Locale, Prisma, PrismaClient } from "@prisma/client";
import { getSettings, serviceName } from "../domain/clinic";
import { db, now } from "./core";
import { logger } from "./logger";
import { email, whatsapp } from "./notify";
import { renderTemplate, whatsappLink, type Template, type TemplatePayload } from "./templates";

type Client = Prisma.TransactionClient | PrismaClient;

export interface OutboxItem {
  channel: "email" | "whatsapp";
  to: string;
  template: Template;
  locale: Locale;
  payload: TemplatePayload;
  appointmentId?: string;
  sendAt?: Date;
}

/** Writes a notification in the caller's transaction; the outbox job sends it later. */
export async function enqueue(client: Client, item: OutboxItem): Promise<void> {
  await client.outbox.create({
    data: {
      channel: item.channel,
      to: item.to,
      template: item.template,
      locale: item.locale,
      payload: item.payload as unknown as Prisma.InputJsonValue,
      appointmentId: item.appointmentId ?? null,
      sendAt: item.sendAt ?? now(),
    },
  });
}

interface VisitForMessage {
  id: string;
  reference: string;
  startsAt: Date;
  reminderLocale: Locale;
  patient: { fullName: string; phone: string; email: string | null };
  service: { nameEn: string; nameFr: string; nameAr: string };
}

/** What every patient message about a visit says, in the patient's reminder language. */
export async function visitPayload(
  visit: VisitForMessage,
  extra: Partial<TemplatePayload> = {},
): Promise<TemplatePayload> {
  const { clinic } = await getSettings();
  return {
    clinic: clinic.name,
    phone: clinic.phone,
    name: visit.patient.fullName.split(/\s+/)[0] ?? "",
    service: serviceName(visit.service, visit.reminderLocale),
    startsAt: visit.startsAt.toISOString(),
    reference: visit.reference,
    ...extra,
  };
}

/** Email the patient about a visit change when they left an email (in the same transaction). */
export async function notifyVisit(
  client: Client,
  visit: VisitForMessage,
  template: Template,
  extra: Partial<TemplatePayload> = {},
): Promise<void> {
  if (!visit.patient.email) return;
  await enqueue(client, {
    channel: "email",
    to: visit.patient.email,
    template,
    locale: visit.reminderLocale,
    payload: await visitPayload(visit, extra),
    appointmentId: visit.id,
  });
}

/** The wa.me link the desk sends for this visit change, pre-filled in the patient's language. */
export async function visitWhatsappLink(
  visit: VisitForMessage,
  template: Template,
): Promise<string> {
  const { text } = renderTemplate(template, visit.reminderLocale, await visitPayload(visit));
  return whatsappLink(visit.patient.phone, text);
}

const MAX_ATTEMPTS = 5;

/**
 * Sends what is due, oldest first. A failure is retried later with a growing wait
 * (2, 4, 8, 16 minutes) and given up after 5 tries; only the error text is kept, never the
 * message. Safe to run twice at once: each row is claimed before it is sent.
 */
export async function sendDueOutbox(limit = 100): Promise<{ sent: number; failed: number }> {
  const due = await db().outbox.findMany({
    where: { sentAt: null, sendAt: { lte: now() }, attempts: { lt: MAX_ATTEMPTS } },
    orderBy: { sendAt: "asc" },
    take: limit,
  });
  let sent = 0;
  let failed = 0;
  for (const item of due) {
    // Claim: only one runner moves this row from this attempt count.
    const claim = await db().outbox.updateMany({
      where: { id: item.id, sentAt: null, attempts: item.attempts },
      data: { attempts: { increment: 1 } },
    });
    if (claim.count === 0) continue;
    const { subject, text } = renderTemplate(
      item.template as Template,
      item.locale,
      item.payload as unknown as TemplatePayload,
    );
    try {
      const notifier = item.channel === "email" ? email() : whatsapp();
      await notifier.send({ to: item.to, subject, text });
      await db().outbox.update({
        where: { id: item.id },
        data: { sentAt: now(), lastError: null },
      });
      sent++;
    } catch (err) {
      failed++;
      const wait = 2 ** (item.attempts + 1) * 60_000;
      await db().outbox.update({
        where: { id: item.id },
        data: {
          lastError: err instanceof Error ? err.message.slice(0, 200) : "send failed",
          sendAt: new Date(now().getTime() + wait),
        },
      });
      logger().warn({ outboxId: item.id, attempt: item.attempts + 1 }, "Outbox send failed");
    }
  }
  return { sent, failed };
}
