import { GET as listGroups, POST as createGroup } from '@/lib/team-groups'

// GET /api/admin/team-groups: list the /team groups. POST: add a group. Admin-only (proxy.js matcher +
// adminRoute re-check).
export const dynamic = 'force-dynamic'

export const GET = listGroups
export const POST = createGroup
