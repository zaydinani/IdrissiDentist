-- Each TOTP code is accepted once.
ALTER TABLE "User" ADD COLUMN "totpLastStep" INTEGER;

-- Outbox for notifications.
CREATE TABLE "Outbox" (
    "id" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "to" TEXT NOT NULL,
    "template" TEXT NOT NULL,
    "locale" "Locale" NOT NULL,
    "payload" JSONB NOT NULL DEFAULT '{}',
    "appointmentId" TEXT,
    "sendAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sentAt" TIMESTAMP(3),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "lastError" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Outbox_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Outbox_sentAt_sendAt_idx" ON "Outbox"("sentAt", "sendAt");
CREATE INDEX "Outbox_appointmentId_idx" ON "Outbox"("appointmentId");

-- Last line of defence behind the booking lock: one practitioner can never have two open
-- visits (pending, confirmed, arrived) that overlap in time.
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_no_overlap"
  EXCLUDE USING gist ("practitionerId" WITH =, tsrange("startsAt", "endsAt", '[)') WITH &&)
  WHERE ("status" IN ('pending', 'confirmed', 'active'));
