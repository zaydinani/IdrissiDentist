import { z } from "zod";
import type { AppointmentView } from "@/lib/data/repository";
import type { ServiceId } from "@/lib/data/schemas";
import { toClinicDate, toClinicTime } from "@/lib/utils/dates";

/** Manage links carry a long random token; anything else is rejected before a lookup. */
export const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{16,128}$/);

/** The fields a page needs to show an appointment. No phone or email. */
export interface AppointmentDisplay {
  reference: string;
  date: string;
  time: string;
  minutes: number;
  serviceId: ServiceId;
  serviceName: string;
  practitionerId: string;
  practitionerName: string;
  firstName: string;
  status: AppointmentView["appointment"]["status"];
  state: AppointmentView["state"];
}

export function toDisplay(view: AppointmentView): AppointmentDisplay {
  const a = view.appointment;
  const start = new Date(a.startsAt);
  return {
    reference: a.reference,
    date: toClinicDate(start),
    time: toClinicTime(start),
    minutes: Math.round((new Date(a.endsAt).getTime() - start.getTime()) / 60000),
    serviceId: a.serviceId,
    serviceName: view.serviceName,
    practitionerId: a.practitionerId,
    practitionerName: view.practitionerName,
    firstName: a.patient.fullName.trim().split(/\s+/)[0] ?? "",
    status: a.status,
    state: view.state,
  };
}
