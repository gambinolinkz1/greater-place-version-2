// Idempotent team seed: node prisma/seed-team.js (reads DATABASE_URL from .env).
// Members come from prisma/team-members.json (the client's leadership document; first names only).
// A row is matched by name: missing rows are created, existing rows get their role, bio, group and
// order refreshed. The photo (`image`) is never touched, so photos added later are kept.
// The three /team groups are upserted the same way (by their unique name): description and order are
// refreshed, the group photo (`image`) is never written.
const { PrismaClient } = require('@prisma/client')
const members = require('./team-members.json')

const GROUPS = [
  {
    name: 'Executive and administrative leadership',
    description: 'Setting direction, keeping the books and records, and running the website.',
    sortOrder: 1,
  },
  {
    name: 'Community programs, outreach and operations',
    description: 'Planning events, finding partners and sponsors, and keeping every program running.',
    sortOrder: 2,
  },
  {
    name: 'Fellowship, worship and cultural programs',
    description: 'Leading dance, flag worship, cultural arts and member care.',
    sortOrder: 3,
  },
]

const prisma = new PrismaClient()

async function main() {
  for (const member of members) {
    const existing = await prisma.teamMember.findFirst({ where: { name: member.name } })
    if (existing) {
      await prisma.teamMember.update({ where: { id: existing.id }, data: member })
    } else {
      await prisma.teamMember.create({ data: member })
    }
  }
  console.log(`Team seeded: ${members.length} members.`)

  for (const group of GROUPS) {
    const data = { description: group.description, sortOrder: group.sortOrder }
    await prisma.teamGroup.upsert({ where: { name: group.name }, update: data, create: { name: group.name, ...data } })
  }
  console.log(`Team groups seeded: ${GROUPS.length} groups.`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
