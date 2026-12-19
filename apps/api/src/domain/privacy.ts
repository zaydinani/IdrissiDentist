import type { DataRequest, Prisma } from "@prisma/client";
import { DATA_REQUEST_STEPS } from "@template-dental/shared/schemas/admin";
import type { DataRequestInput } from "@template-dental/shared/schemas/forms";
import { formatInClinic } from "@template-dental/shared/dates";
import { audit, type Actor } from "../lib/audit";
import { HttpError, db, now } from "../lib/core";

/** Law 09-08: an answer within 30 days of the request. */
export const DATA_REQUEST_DAYS = 30;

type Steps = Record<(typeof DATA_REQUEST_STEPS)[number], boolean>;
const NO_STEPS: Steps = { identity: false, find: false, act: false, reply: false };

export const dueDate = (received: Date) =>
  new Date(received.getTime() + DATA_REQUEST_DAYS * 86_400_000);

export async function createDataRequest(
  input: DataRequestInput,
  actor: Actor,
): Promise<DataRequest> {
  return db().$transaction(async (tx) => {
    const last = await tx.dataRequest.findFirst({
      orderBy: { reference: "desc" },
      select: { reference: true },
    });
    const n = last ? Number(last.reference.replace(/\D/g, "")) + 1 : 1;
    const receivedAt = now();
    const request = await tx.dataRequest.create({
      data: {
        reference: `DR-${String(n).padStart(4, "0")}`,
        kind: input.kind,
        fullName: input.fullName,
        phone: input.phone.replace(/[^\d+]/g, ""),
        email: input.email ?? null,
        details: input.details ?? null,
        steps: NO_STEPS,
        receivedAt,
        dueAt: dueDate(receivedAt),
      },
    });
    await audit(
      actor,
      "privacy.received",
      "privacy",
      request.reference,
      { from: input.fullName, kind: input.kind },
      tx,
    );
    return request;
  });
}

/** Ticking a checklist step sets the status: none → new, some → in progress, all → done. */
export async function setStep(id: string, step: keyof Steps, done: boolean, actor: Actor) {
  const request = await db().dataRequest.findUnique({ where: { id } });
  if (!request) throw new HttpError(404, "notFound");
  const steps = { ...NO_STEPS, ...(request.steps as Partial<Steps>), [step]: done };
  const count = Object.values(steps).filter(Boolean).length;
  const status = count === 0 ? "new" : count === DATA_REQUEST_STEPS.length ? "done" : "in_progress";
  const updated = await db().dataRequest.update({
    where: { id },
    data: {
      steps,
      status,
      closedAt: status === "done" ? (request.closedAt ?? now()) : null,
      handledById: actor.id ?? null,
    },
  });
  if (request.status !== status) {
    await audit(actor, `privacy.${status}`, "privacy", request.reference, {
      from: request.fullName,
    });
  }
  return updated;
}

/** Everything the clinic keeps that matches the requester's phone number. */
export async function collectPatientData(request: Pick<DataRequest, "phone" | "fullName">) {
  const phone = request.phone.replace(/[^\d+]/g, "");
  const patients = await db().patient.findMany({
    where: { phone, anonymisedAt: null },
    include: {
      appointments: {
        orderBy: { startsAt: "asc" },
        include: { service: true, practitioner: true },
      },
    },
  });
  const messages = await db().message.findMany({ where: { phone }, orderBy: { createdAt: "asc" } });
  return {
    exportedAt: now().toISOString(),
    patients: patients.map((p) => ({
      fullName: p.fullName,
      phone: p.phone,
      email: p.email,
      reminderLanguage: p.reminderLocale,
      consentGivenAt: p.consentAt.toISOString(),
      visits: p.appointments.map((a) => ({
        reference: a.reference,
        startsAt: a.startsAt.toISOString(),
        endsAt: a.endsAt.toISOString(),
        treatment: a.service.nameEn,
        dentist: a.practitioner.name,
        status: a.status,
        bookedVia: a.source,
        childFirstName: a.childFirstName,
        patientNote: a.patientNote,
        cancelReason: a.cancelReason,
      })),
    })),
    messages: messages.map((m) => ({
      receivedAt: m.createdAt.toISOString(),
      topic: m.topic,
      text: m.body,
      email: m.email,
    })),
  };
}

const esc = (v: unknown) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

/** A printable page (Save as PDF from the browser) with the same data as the JSON export. */
export function exportHtml(
  request: DataRequest,
  data: Awaited<ReturnType<typeof collectPatientData>>,
  clinicName: string,
) {
  const when = (iso: string) =>
    formatInClinic(iso, "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const visits = data.patients.flatMap((p) => p.visits.map((v) => ({ ...v, patient: p.fullName })));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(request.reference)}</title>
<meta name="robots" content="noindex"><style>
body{font:15px/1.5 system-ui,sans-serif;color:#2B2520;max-width:760px;margin:40px auto;padding:0 20px}
h1{font-size:24px;margin:0 0 4px}h2{font-size:17px;margin:28px 0 8px}table{width:100%;border-collapse:collapse}
td,th{text-align:left;padding:6px 8px;border-bottom:1px solid #E6DCCF;vertical-align:top}p.meta{color:#6A5F55}
</style></head><body>
<h1>${esc(clinicName)}: your data</h1>
<p class="meta">Request ${esc(request.reference)} · ${esc(request.fullName)} · exported ${esc(when(data.exportedAt))}</p>
<h2>Contact details we keep</h2><table>${data.patients
    .map(
      (p) =>
        `<tr><th>Name</th><td>${esc(p.fullName)}</td></tr><tr><th>Phone</th><td>${esc(p.phone)}</td></tr><tr><th>Email</th><td>${esc(p.email ?? "Not given")}</td></tr><tr><th>Reminder language</th><td>${esc(p.reminderLanguage)}</td></tr><tr><th>Consent given</th><td>${esc(when(p.consentGivenAt))}</td></tr>`,
    )
    .join("")}</table>
<h2>Bookings (${visits.length})</h2><table><tr><th>When</th><th>Treatment</th><th>Dentist</th><th>Status</th></tr>${visits
    .map(
      (v) =>
        `<tr><td>${esc(when(v.startsAt))}</td><td>${esc(v.treatment)}</td><td>${esc(v.dentist)}</td><td>${esc(v.status)}</td></tr>`,
    )
    .join("")}</table>
<h2>Messages (${data.messages.length})</h2><table>${data.messages
    .map((m) => `<tr><td>${esc(when(m.receivedAt))}</td><td>${esc(m.text)}</td></tr>`)
    .join("")}</table>
<p class="meta">Dental records are kept separately, as long as the law requires. They are not part of this booking export.</p>
</body></html>`;
}

/**
 * Deletion request: removes booking details (name, phone, email, notes) and website messages.
 * Visits stay as anonymous rows so the agenda history and counts stay right; dental records
 * live outside this system.
 */
export async function deleteBookingData(id: string, actor: Actor) {
  const request = await db().dataRequest.findUnique({ where: { id } });
  if (!request) throw new HttpError(404, "notFound");
  const phone = request.phone.replace(/[^\d+]/g, "");
  const result = await db().$transaction(async (tx: Prisma.TransactionClient) => {
    const patients = await tx.patient.findMany({
      where: { phone, anonymisedAt: null },
      select: { id: true },
    });
    const ids = patients.map((p) => p.id);
    await tx.appointment.updateMany({
      where: { patientId: { in: ids } },
      data: { patientNote: null, staffNote: null, childFirstName: null, cancelReason: null },
    });
    await tx.patient.updateMany({
      where: { id: { in: ids } },
      data: { fullName: "Removed on request", phone: "removed", email: null, anonymisedAt: now() },
    });
    const messages = await tx.message.deleteMany({ where: { phone } });
    await audit(
      actor,
      "privacy.deleted",
      "privacy",
      request.reference,
      { from: request.fullName, patients: ids.length, messages: messages.count },
      tx,
    );
    return { patients: ids.length, messages: messages.count };
  });
  return result;
}
