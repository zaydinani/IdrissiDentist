import { addDays, toClinicDate, zonedToUtc } from "@template-dental/shared/dates";
import { getSettings } from "./domain/clinic";
import { SYSTEM, audit } from "./lib/audit";
import { db, now } from "./lib/core";
import { enqueue, sendDueOutbox, visitPayload } from "./lib/outbox";

/**
 * Three jobs, each safe to run twice (`npm run jobs -- <name>`, cron or a scheduler):
 * - retention (daily): the deletes and anonymising below;
 * - reminders (hourly): builds the reminder queue and moves due reminders to the outbox;
 * - outbox (every minute or two): sends what is due, with retries.
 * Housekeeping details:
 * - messages are deleted 6 months after they were marked done;
 * - booking details older than the retention period (Settings) are anonymised;
 * - activity lines older than 12 months are purged (the only delete the log allows);
 * - the reminder queue is built from Settings and due reminders are sent.
 * Every removal is written to the activity log with its count.
 */
export const MESSAGE_KEEP_MONTHS = 6;
export const AUDIT_KEEP_MONTHS = 12;

const monthsAgo = (months: number) => {
  const d = new Date(now());
  d.setUTCMonth(d.getUTCMonth() - months);
  return d;
};

export interface JobsReport {
  messagesRemoved: number;
  patientsAnonymised: number;
  auditLinesPurged: number;
  remindersQueued: number;
  remindersSent: number;
  outboxSent: number;
  outboxFailed: number;
}

export type JobName = "retention" | "reminders" | "outbox";
export const JOB_NAMES: JobName[] = ["retention", "reminders", "outbox"];

/** All three, in order (the demo and tests run them together). */
export async function runJobs(only: JobName[] = JOB_NAMES): Promise<JobsReport> {
  const retention = only.includes("retention")
    ? await runRetention()
    : { messagesRemoved: 0, patientsAnonymised: 0, auditLinesPurged: 0 };
  const reminders = only.includes("reminders")
    ? await runReminders()
    : { remindersQueued: 0, remindersSent: 0 };
  const outbox = only.includes("outbox") ? await sendDueOutbox() : { sent: 0, failed: 0 };
  return { ...retention, ...reminders, outboxSent: outbox.sent, outboxFailed: outbox.failed };
}

export async function runRetention() {
  const settings = await getSettings();

  const messages = await db().message.deleteMany({
    where: { status: "done", doneAt: { lt: monthsAgo(MESSAGE_KEEP_MONTHS) } },
  });
  if (messages.count > 0)
    await audit(SYSTEM, "jobs.messagesRemoved", "messages", null, { count: messages.count });

  // Patients whose last visit ended before the retention limit and who have nothing upcoming.
  const limit = monthsAgo(settings.retentionMonths);
  const stale = await db().patient.findMany({
    where: {
      anonymisedAt: null,
      appointments: { every: { endsAt: { lt: limit } } },
      createdAt: { lt: limit },
    },
    select: { id: true },
  });
  if (stale.length > 0) {
    const ids = stale.map((p) => p.id);
    await db().$transaction([
      db().appointment.updateMany({
        where: { patientId: { in: ids } },
        data: { patientNote: null, staffNote: null, childFirstName: null, cancelReason: null },
      }),
      db().patient.updateMany({
        where: { id: { in: ids } },
        data: {
          fullName: "Removed (retention)",
          phone: "removed",
          email: null,
          anonymisedAt: now(),
        },
      }),
    ]);
    await audit(SYSTEM, "jobs.retention", "privacy", null, {
      count: ids.length,
      months: settings.retentionMonths,
    });
  }

  const purged = await db().$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('idrissi.audit_purge', 'on', true)`;
    return tx.auditLog.deleteMany({ where: { at: { lt: monthsAgo(AUDIT_KEEP_MONTHS) } } });
  });
  if (purged.count > 0)
    await audit(SYSTEM, "jobs.auditPurged", "settings", null, { count: purged.count });
  return {
    messagesRemoved: messages.count,
    patientsAnonymised: stale.length,
    auditLinesPurged: purged.count,
  };
}

export async function runReminders() {
  const settings = await getSettings();

  // Reminder queue: 10:00 clinic time, one or two days before, per Settings.
  const today = toClinicDate(now());
  const upcoming = await db().appointment.findMany({
    where: {
      status: { in: ["pending", "confirmed"] },
      startsAt: { gte: now(), lt: zonedToUtc(addDays(today, 4), "00:00") },
    },
    include: { patient: true, service: true },
  });
  const offsets =
    settings.reminderTiming === "both" ? [2, 1] : settings.reminderTiming === "twoDays" ? [2] : [1];
  let queued = 0;
  for (const a of upcoming) {
    for (const days of offsets) {
      const sendAt = zonedToUtc(addDays(toClinicDate(a.startsAt), -days), "10:00");
      const created = await db().notification.createMany({
        data: [{ appointmentId: a.id, kind: "reminder", channel: "whatsapp", sendAt }],
        skipDuplicates: true,
      });
      queued += created.count;
    }
  }

  let sent = 0;
  const due = await db().notification.findMany({
    where: {
      sentAt: null,
      sendAt: { lte: now() },
      appointment: { status: { in: ["pending", "confirmed"] }, startsAt: { gt: now() } },
    },
    include: { appointment: { include: { patient: true, service: true } } },
  });
  for (const n of due) {
    const a = n.appointment;
    // Claim first: a second runner sees sentAt set and skips it, so nothing goes out twice.
    const claim = await db().notification.updateMany({
      where: { id: n.id, sentAt: null },
      data: { sentAt: now() },
    });
    if (claim.count === 0) continue;
    await enqueue(db(), {
      channel: "whatsapp",
      to: a.patient.phone,
      template: "reminder",
      locale: a.reminderLocale,
      payload: await visitPayload(a),
      appointmentId: a.id,
    });
    await db().appointmentEvent.create({
      data: {
        at: now(),
        appointmentId: a.id,
        kind: "reminder",
        data: { channel: n.channel, locale: a.reminderLocale },
        actorLabel: "system",
      },
    });
    sent++;
  }

  return { remindersQueued: queued, remindersSent: sent };
}
