'use client'

import Link from 'next/link'
import AdminTopbar from '@/components/admin/AdminTopbar'
import CoverImageField from '@/components/admin/CoverImageField'
import useAdminForm from '@/components/admin/useAdminForm'
import { BTN_OUTLINE, BTN_RED, CONTENT, FIELD_ERROR, INPUT, LABEL } from '@/components/admin/ui'
import { TEAM_LIMITS, validateTeamGroup } from '@/lib/admin-validation'

// Add / Edit a /team group: name (unique), description, order and a landscape photo. Mirrors
// SponsorEditor. Members belong to a group by name, so renaming here also renames it on its members.
const LIST_HREF = '/admin/team'

export default function TeamGroupEditor({ record, memberCount = 0, nextSortOrder = 0, imageEndpoint }) {
  const editing = Boolean(record)
  const form = useAdminForm({
    initial: {
      name: record?.name ?? '',
      description: record?.description ?? '',
      sortOrder: String(record?.sortOrder ?? nextSortOrder),
      image: record?.image ?? '',
    },
    validate: validateTeamGroup,
    endpoint: editing ? `/api/admin/team-groups/${record.id}` : '/api/admin/team-groups',
    method: editing ? 'PUT' : 'POST',
    redirectTo: LIST_HREF,
    idPrefix: 'group',
    slugFrom: null,
  })
  const { values, set, errors, message, status, alertRef, saving } = form
  const renaming = editing && values.name.trim() !== record.name

  return (
    <form noValidate aria-busy={saving} onSubmit={(e) => { e.preventDefault(); form.submit() }}>
      <AdminTopbar title={editing ? 'Edit Group' : 'Add Group'} back={LIST_HREF}>
        <Link href={LIST_HREF} className={BTN_OUTLINE}>Cancel</Link>
        <button type="submit" className={BTN_RED} disabled={saving}>{saving ? 'Saving…' : 'Save Group'}</button>
      </AdminTopbar>
      <div className={`${CONTENT} max-w-3xl`}>
        {status === 'error' && message && (
          <div ref={alertRef} tabIndex={-1} role="alert" className="mb-6 rounded-md border border-brand-red/50 bg-brand-red/10 px-4 py-3 text-sm">{message}</div>
        )}
        <label htmlFor="group-name" className={`${LABEL} !mt-0`}>Name</label>
        <input id="group-name" value={values.name} onChange={(e) => set('name', e.target.value)} maxLength={TEAM_LIMITS.groupName} aria-invalid={Boolean(errors.name)} aria-describedby="group-name-hint" className={INPUT} />
        <p id="group-name-hint" className="mt-1.5 text-xs text-brand-ivory/[0.55]">
          {editing
            ? `${memberCount} ${memberCount === 1 ? 'member is' : 'members are'} in this group.${renaming ? ' Saving renames the group for them too.' : ''}`
            : 'Members join a group by choosing this name in their own editor.'}
        </p>
        {errors.name && <p role="alert" className={FIELD_ERROR}>{errors.name}</p>}

        <label htmlFor="group-description" className={LABEL}>Description (optional)</label>
        <textarea id="group-description" rows={3} value={values.description} onChange={(e) => set('description', e.target.value)} maxLength={TEAM_LIMITS.groupDescription} aria-invalid={Boolean(errors.description)} className={INPUT} />
        {errors.description && <p role="alert" className={FIELD_ERROR}>{errors.description}</p>}

        <label htmlFor="group-sortOrder" className={LABEL}>Order</label>
        <input id="group-sortOrder" type="number" inputMode="numeric" step={1} value={values.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} aria-invalid={Boolean(errors.sortOrder)} aria-describedby="group-sortOrder-hint" className={`${INPUT} max-w-[10rem]`} />
        <p id="group-sortOrder-hint" className="mt-1.5 text-xs text-brand-ivory/[0.55]">Lower shows first on /team.</p>
        {errors.sortOrder && <p role="alert" className={FIELD_ERROR}>{errors.sortOrder}</p>}

        <CoverImageField
          label="Photo"
          value={values.image}
          onChange={(v) => set('image', v)}
          error={errors.image}
          folder="/team"
          imageEndpoint={imageEndpoint}
          hint="Landscape, at least 1600 px wide"
        />
        <span id="group-image" tabIndex={-1} />
      </div>
    </form>
  )
}
