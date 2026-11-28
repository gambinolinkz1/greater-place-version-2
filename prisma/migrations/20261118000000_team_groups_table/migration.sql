-- /team page groups (description, photo, order), managed from /admin/team. Linked to TeamMember by
-- name (TeamMember.groupName), not by a foreign key, so members never depend on a group row.
-- Additive: a new table only, nothing existing changes.
-- CreateTable
CREATE TABLE "TeamGroup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "image" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeamGroup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TeamGroup_name_key" ON "TeamGroup"("name");
