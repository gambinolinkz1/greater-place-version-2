-- Event detail pages and "Add to calendar": each event keeps the time zone it happens in and an optional end time.
-- Additive: existing rows get timezone 'America/New_York' and endsAt NULL. Their startsAt instants are unchanged,
-- so open each existing event in /admin/events once and confirm the date and time shown.
-- AlterTable
ALTER TABLE "Event" ADD COLUMN "endsAt" TIMESTAMP(3),
ADD COLUMN "timezone" TEXT NOT NULL DEFAULT 'America/New_York';
