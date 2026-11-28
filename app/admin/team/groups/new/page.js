import prisma from '@/lib/prisma'
import { requireAdminPage } from '@/lib/admin-page'
import { getImageEndpoint } from '@/lib/image-url'
import TeamGroupEditor from '@/components/admin/TeamGroupEditor'

export const metadata = { title: 'Admin - Add Team Group' }
export const dynamic = 'force-dynamic'

export default async function NewTeamGroupPage() {
  await requireAdminPage()
  const last = await prisma.teamGroup.findFirst({ orderBy: { sortOrder: 'desc' }, select: { sortOrder: true } })
  return <TeamGroupEditor record={null} nextSortOrder={(last?.sortOrder ?? 0) + 1} imageEndpoint={getImageEndpoint() ?? null} />
}
