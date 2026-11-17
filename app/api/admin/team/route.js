import prisma from '@/lib/prisma'
import { adminRoute, respond } from '@/lib/admin-api'
import { crudRoutes } from '@/lib/admin-crud'
import { validateTeamMember } from '@/lib/admin-validation'

// GET /api/admin/team: list team members (order, then oldest first). POST: add a member.
// Admin-only (proxy.js matcher + adminRoute re-check).
export const dynamic = 'force-dynamic'

const routes = crudRoutes({ model: 'teamMember', label: 'Team member', validate: validateTeamMember })
export const POST = routes.POST

export const GET = adminRoute(async () => {
  const members = await prisma.teamMember.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] })
  return respond(200, { members }, null)
}, { write: false })
