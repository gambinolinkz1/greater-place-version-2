import Link from 'next/link'
import prisma from '@/lib/prisma'
import { requireAdminPage } from '@/lib/admin-page'
import { isImageUrl } from '@/lib/image-url'
import AdminTopbar from '@/components/admin/AdminTopbar'
import ConfirmDelete from '@/components/admin/ConfirmDelete'
import ImageKitImage from '@/components/ImageKitImage'
import { BTN_OUTLINE, BTN_RED, CONTENT, FOCUS, HAIR, ICON_BTN } from '@/components/admin/ui'

// Team: the members shown on /team and the homepage (first four by order), and the /team groups
// (description, photo, order). Members link to a group by its name (TeamMember.groupName).
export const metadata = { title: 'Admin - Team' }
export const dynamic = 'force-dynamic'

const ROW = 'flex items-center gap-4 border-b border-brand-ivory/[0.14] px-4 py-3 last:border-b-0'
const META = 'font-mono text-[11px] text-brand-ivory/[0.38]'
const PLUS = <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M12 5v14M5 12h14" /></svg>
const PENCIL = <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>

export default async function AdminTeamPage() {
  await requireAdminPage()
  const [members, groups] = await Promise.all([
    prisma.teamMember.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }] }),
    prisma.teamGroup.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
  ])

  return (
    <>
      <AdminTopbar title="Team">
        <Link href="/admin/team/new" className={BTN_RED}>{PLUS}Add member</Link>
      </AdminTopbar>

      <div className={CONTENT}>
        <h2 className="mb-3 text-[10.5px] uppercase tracking-[0.1em] text-brand-ivory/[0.55]">Members ({members.length})</h2>
        {members.length === 0 ? (
          <p className={`rounded-lg border p-8 text-sm text-brand-ivory/[0.55] ${HAIR}`}>
            No team members yet, so the homepage Team section is hidden.{' '}
            <Link href="/admin/team/new" className="underline underline-offset-4">Add the first one</Link>
          </p>
        ) : (
          <ul className={`rounded-lg border bg-brand-ivory/[0.02] ${HAIR}`}>
            {members.map((member) => (
              <li key={member.id} className={ROW}>
                <div className="relative flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden rounded bg-brand-navy font-serif text-xl text-brand-gold">
                  {isImageUrl(member.image) ? (
                    <ImageKitImage src={member.image} sizes="44px" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <span aria-hidden="true">{member.name.charAt(0)}</span>
                  )}
                </div>
                <div className="min-w-0 grow">
                  <h3 className="truncate font-serif text-base">
                    <Link href={`/admin/team/${member.id}/edit`} className={`hover:underline ${FOCUS}`}>{member.name}</Link>
                  </h3>
                  <p className="truncate text-[12.5px] text-brand-ivory/[0.7]">{member.role}</p>
                  <p className={`truncate ${META}`}>{member.groupName || 'No group'}</p>
                </div>
                <span className={`shrink-0 ${META}`} title="Order (lower shows first)">#{member.sortOrder}</span>
                <div className="flex shrink-0 gap-1.5">
                  <Link href={`/admin/team/${member.id}/edit`} aria-label={`Edit team member: ${member.name}`} className={ICON_BTN}>{PENCIL}</Link>
                  <ConfirmDelete endpoint={`/api/admin/team/${member.id}`} name={member.name} kind="team member" />
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="mb-3 mt-12 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[10.5px] uppercase tracking-[0.1em] text-brand-ivory/[0.55]">Groups ({groups.length})</h2>
          <Link href="/admin/team/groups/new" className={BTN_OUTLINE}>{PLUS}Add group</Link>
        </div>
        {groups.length === 0 ? (
          <p className={`rounded-lg border p-8 text-sm text-brand-ivory/[0.55] ${HAIR}`}>
            No groups yet. Members still show on /team under their group name, without a photo or description.
          </p>
        ) : (
          <ul className={`rounded-lg border bg-brand-ivory/[0.02] ${HAIR}`}>
            {groups.map((group) => (
              <li key={group.id} className={ROW}>
                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded bg-brand-navy">
                  {isImageUrl(group.image) && (
                    <ImageKitImage src={group.image} sizes="64px" className="absolute inset-0 h-full w-full object-cover" />
                  )}
                </div>
                <h3 className="min-w-0 grow truncate font-serif text-base">
                  <Link href={`/admin/team/groups/${group.id}/edit`} className={`hover:underline ${FOCUS}`}>{group.name}</Link>
                </h3>
                <span className={`shrink-0 ${META}`} title="Order (lower shows first)">#{group.sortOrder}</span>
                <div className="flex shrink-0 gap-1.5">
                  <Link href={`/admin/team/groups/${group.id}/edit`} aria-label={`Edit group: ${group.name}`} className={ICON_BTN}>{PENCIL}</Link>
                  <ConfirmDelete endpoint={`/api/admin/team-groups/${group.id}`} name={group.name} kind="group" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
