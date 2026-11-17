import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { requireAdminPage } from '@/lib/admin-page'
import { isRecordId } from '@/lib/admin-api'
import { getImageEndpoint } from '@/lib/image-url'
import TeamGroupEditor from '@/components/admin/TeamGroupEditor'

export const metadata = { title: 'Admin - Edit Team Group' }
export const dynamic = 'force-dynamic'

export default async function EditTeamGroupPage({ params }) {
  await requireAdminPage()
  const { id } = await params
  if (!isRecordId(id)) notFound()
  const record = await prisma.teamGroup.findUnique({ where: { id } })
  if (!record) notFound()
  // Shown in the editor so a rename's effect is clear: these members move with it.
  const memberCount = await prisma.teamMember.count({ where: { groupName: record.name } })
  return <TeamGroupEditor record={{ ...record, createdAt: undefined, updatedAt: undefined }} memberCount={memberCount} imageEndpoint={getImageEndpoint() ?? null} />
}
