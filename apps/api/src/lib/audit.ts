import type { Prisma } from "@prisma/client";
import type { ActivityCategory } from "@template-dental/shared/schemas/admin";
import { db, deviceLabel, now, truncateIp } from "./core";

/**
 * Activity log ("who did what, and when"). Append-only: there is no update or delete route,
 * and a database trigger refuses UPDATE/DELETE for everyone, the owner included. The dashboard
 * renders `action` + `data` in the reader's language.
 */
export interface Actor {
  id?: string | null;
  /** Staff name, or "website", "patient", "system", "unknown". */
  label: string;
  ip?: string | null;
  userAgent?: string | null;
}

export const SYSTEM: Actor = { label: "system" };
export const WEBSITE: Actor = { label: "website" };

type Tx = Prisma.TransactionClient;

export async function audit(
  actor: Actor,
  action: string,
  category: ActivityCategory,
  target: string | null,
  data: Record<string, unknown> = {},
  tx?: Tx,
): Promise<void> {
  await (tx ?? db()).auditLog.create({
    data: {
      at: now(),
      actorId: actor.id ?? null,
      actorLabel: actor.label,
      action,
      category,
      target,
      data: data as Prisma.InputJsonValue,
      device: actor.userAgent
        ? deviceLabel(actor.userAgent)
        : actor.label === "website"
          ? "Online"
          : null,
      ip: truncateIp(actor.ip),
    },
  });
}
