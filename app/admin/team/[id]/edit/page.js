import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { requireAdminPage } from '@/lib/admin-page'
import { isRecordId } from '@/lib/admin-api'
import { getImageEndpoint } from '@/lib/image-url'
import TeamMemberEditor from '@/components/admin/TeamMemberEditor'
import { teamGroupNames } from '@/lib/team-group-names'

export const metadata = { title: 'Admin - Edit Team Member' }
export const dynamic = 'force-dynamic'

export default async function EditTeamMemberPage({ params }) {
  await requireAdminPage()
  const { id } = await params
  if (!isRecordId(id)) notFound()
  const [record, groupNames] = await Promise.all([prisma.teamMember.findUnique({ where: { id } }), teamGroupNames()])
  if (!record) notFound()
  return <TeamMemberEditor record={{ ...record, createdAt: undefined, updatedAt: undefined }} groupNames={groupNames} imageEndpoint={getImageEndpoint() ?? null} />
}
