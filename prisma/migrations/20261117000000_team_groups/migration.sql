-- /team page: group and order for team members.
-- Additive: two columns on "TeamMember"; existing rows keep working (groupName NULL, sortOrder 0).
-- AlterTable
ALTER TABLE "TeamMember" ADD COLUMN "groupName" TEXT,
ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;
