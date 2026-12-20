"use client";

import { createContext, useContext } from "react";
import type { StaffUser } from "@template-dental/shared/schemas/admin";

export interface BookingPrefill {
  date?: string;
  time?: string;
  practitionerId?: string;
  fullName?: string;
  phone?: string;
  email?: string;
  messageId?: string;
}

export interface ShellApi {
  user: StaffUser;
  /** Opens the phone-booking dialog, optionally pre-filled. */
  openBooking: (prefill?: BookingPrefill) => void;
  /** Bumps after any change that other screens should reload for (booking, status, badges). */
  version: number;
  changed: () => void;
}

export const ShellContext = createContext<ShellApi | null>(null);

export function useShell(): ShellApi {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error("useShell must be used inside <AdminShell>.");
  return ctx;
}

export const can = {
  messages: (u: StaffUser) => u.role !== "practitioner",
  dataRequests: (u: StaffUser) => u.role === "owner",
  clinic: (u: StaffUser) => u.role === "owner",
  exportCsv: (u: StaffUser) => u.role !== "practitioner",
};
