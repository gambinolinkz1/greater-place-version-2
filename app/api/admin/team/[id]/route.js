import { crudRoutes } from '@/lib/admin-crud'
import { validateTeamMember } from '@/lib/admin-validation'

// PUT /api/admin/team/[id]: update a team member. DELETE: remove them. Admin-only.
export const dynamic = 'force-dynamic'

const routes = crudRoutes({ model: 'teamMember', label: 'Team member', validate: validateTeamMember })
export const PUT = routes.PUT
export const DELETE = routes.DELETE
