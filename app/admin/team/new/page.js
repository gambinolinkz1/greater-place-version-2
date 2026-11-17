import prisma from '@/lib/prisma'
import { requireAdminPage } from '@/lib/admin-page'
import { getImageEndpoint } from '@/lib/image-url'
import TeamMemberEditor from '@/components/admin/TeamMemberEditor'
import { teamGroupNames } from '@/lib/team-group-names'

export const metadata = { title: 'Admin - Add Team Member' }
export const dynamic = 'force-dynamic'

export default async function NewTeamMemberPage() {
  await requireAdminPage()
  const [groupNames, last] = await Promise.all([
    teamGroupNames(),
    prisma.teamMember.findFirst({ orderBy: { sortOrder: 'desc' }, select: { sortOrder: true } }),
  ])
  // A new member goes to the end of the list unless the admin picks another position.
  return <TeamMemberEditor record={null} groupNames={groupNames} nextSortOrder={(last?.sortOrder ?? 0) + 1} imageEndpoint={getImageEndpoint() ?? null} />
}
