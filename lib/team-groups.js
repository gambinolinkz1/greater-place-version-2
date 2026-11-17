import prisma from '@/lib/prisma'
import { adminRoute, fail, isNotFound, isRecordId, isUniqueViolation, respond } from '@/lib/admin-api'
import { validateTeamGroup } from '@/lib/admin-validation'

// Route handlers for /api/admin/team-groups. Same shape as lib/admin-crud.js, with two differences:
// a duplicate name is reported on the name field, and renaming a group also renames it on its members
// (TeamMember.groupName is plain text, not a relation). Deleting a group leaves its members as they are:
// they keep their groupName text and still show on /team, just without the group's photo/description.
const invalid = (result) => fail(400, 'Please check the highlighted fields.', result.errors)
const nameTaken = () => fail(409, 'Please check the highlighted fields.', { name: 'A group with that name already exists.' })

export const GET = adminRoute(async () => {
  const groups = await prisma.teamGroup.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] })
  return respond(200, { groups }, null)
}, { write: false })

export const POST = adminRoute(async ({ body }) => {
  const result = validateTeamGroup(body)
  if (!result.ok) return invalid(result)
  try {
    const record = await prisma.teamGroup.create({ data: result.value, select: { id: true } })
    return respond(201, { id: record.id }, null)
  } catch (error) {
    if (isUniqueViolation(error)) return nameTaken()
    throw error
  }
})

export const PUT = adminRoute(async ({ params, body }) => {
  if (!isRecordId(params.id)) return fail(404, 'Group not found.')
  const result = validateTeamGroup(body)
  if (!result.ok) return invalid(result)
  try {
    const record = await prisma.$transaction(async (tx) => {
      const existing = await tx.teamGroup.findUnique({ where: { id: params.id }, select: { name: true } })
      if (!existing) return null
      const updated = await tx.teamGroup.update({ where: { id: params.id }, data: result.value, select: { id: true } })
      if (existing.name !== result.value.name) {
        await tx.teamMember.updateMany({ where: { groupName: existing.name }, data: { groupName: result.value.name } })
      }
      return updated
    })
    if (!record) return fail(404, 'Group not found.')
    return respond(200, { id: record.id }, null)
  } catch (error) {
    if (isUniqueViolation(error)) return nameTaken()
    if (isNotFound(error)) return fail(404, 'Group not found.')
    throw error
  }
})

export const DELETE = adminRoute(async ({ params }) => {
  if (!isRecordId(params.id)) return fail(404, 'Group not found.')
  try {
    await prisma.teamGroup.delete({ where: { id: params.id } })
    return respond(200, { id: params.id }, null)
  } catch (error) {
    if (isNotFound(error)) return fail(404, 'Group not found.')
    throw error
  }
})
