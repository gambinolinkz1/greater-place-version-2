import { DELETE as deleteGroup, PUT as updateGroup } from '@/lib/team-groups'

// PUT /api/admin/team-groups/[id]: update a group (a rename also renames it on its members).
// DELETE: remove the group; its members stay and keep their group name. Admin-only.
export const dynamic = 'force-dynamic'

export const PUT = updateGroup
export const DELETE = deleteGroup
