import { addDays, toClinicDate, zonedToUtc } from "@template-dental/shared/dates";
import { getSettings, serviceName } from "./domain/clinic";
import { SYSTEM, audit } from "./lib/audit";
import { db, now } from "./lib/core";
import { whatsapp } from "./lib/notify";

/**
 * Housekeeping, run once a day (`npm run jobs`, cron or a scheduler):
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
}

export async function runJobs(): Promise<JobsReport> {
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
    const when = new Intl.DateTimeFormat(
      a.reminderLocale === "ar" ? "ar-MA" : a.reminderLocale === "fr" ? "fr-MA" : "en-GB",
      {
        timeZone: "Africa/Casablanca",
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      },
    ).format(a.startsAt);
    await whatsapp().send({
      to: a.patient.phone,
      text: `${settings.clinic.name}: ${serviceName(a.service, a.reminderLocale)}, ${when}.`,
    });
    await db().notification.update({ where: { id: n.id }, data: { sentAt: now() } });
    await db().appointmentEvent.create({
      data: {
        at: now(),
        appointmentId: a.id,
        kind: "reminder",
        data: { channel: n.channel, locale: a.reminderLocale },
        actorLabel: "system",
      },
    });
  }

  return {
    messagesRemoved: messages.count,
    patientsAnonymised: stale.length,
    auditLinesPurged: purged.count,
    remindersQueued: queued,
    remindersSent: due.length,
  };
}
