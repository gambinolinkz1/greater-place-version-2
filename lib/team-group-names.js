import prisma from '@/lib/prisma'

// Group names for the member editor's select: every TeamGroup row (in order) plus any group name that
// exists only on members, so an older or typed-in name can still be chosen. Server-only.
export async function teamGroupNames() {
  const [groups, used] = await Promise.all([
    prisma.teamGroup.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: { name: true } }),
    prisma.teamMember.findMany({ where: { groupName: { not: null } }, distinct: ['groupName'], select: { groupName: true } }),
  ])
  const names = groups.map((group) => group.name)
  for (const { groupName } of used) if (groupName && !names.includes(groupName)) names.push(groupName)
  return names
}
