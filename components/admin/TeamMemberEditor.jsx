'use client'

import { useState } from 'react'
import Link from 'next/link'
import AdminTopbar from '@/components/admin/AdminTopbar'
import CoverImageField from '@/components/admin/CoverImageField'
import useAdminForm from '@/components/admin/useAdminForm'
import { BTN_OUTLINE, BTN_RED, BTN_SMALL, CONTENT, FIELD_ERROR, INPUT, LABEL } from '@/components/admin/ui'
import { TEAM_LIMITS, validateTeamMember } from '@/lib/admin-validation'

// Add / Edit a team member: name, role, summary (the back of the /team card), group, order and photo.
// Mirrors SponsorEditor. The group is a select of the existing group names, with "New group…" to type
// one; a new name starts a new group on /team (add it under Groups to give it a photo and description).
const LIST_HREF = '/admin/team'
const NEW_GROUP = '__new__'

export default function TeamMemberEditor({ record, groupNames, nextSortOrder = 0, imageEndpoint }) {
  const editing = Boolean(record)
  const form = useAdminForm({
    initial: {
      name: record?.name ?? '',
      role: record?.role ?? '',
      bio: record?.bio ?? '',
      groupName: record?.groupName ?? '',
      sortOrder: String(record?.sortOrder ?? nextSortOrder),
      image: record?.image ?? '',
    },
    validate: validateTeamMember,
    endpoint: editing ? `/api/admin/team/${record.id}` : '/api/admin/team',
    method: editing ? 'PUT' : 'POST',
    redirectTo: LIST_HREF,
    idPrefix: 'member',
    slugFrom: null,
  })
  const { values, set, errors, message, status, alertRef, saving } = form
  const [typingGroup, setTypingGroup] = useState(false)
  const bioLength = values.bio.trim().length
  const overSoft = bioLength > TEAM_LIMITS.bioSoft

  return (
    <form noValidate aria-busy={saving} onSubmit={(e) => { e.preventDefault(); form.submit() }}>
      <AdminTopbar title={editing ? 'Edit Team Member' : 'Add Team Member'} back={LIST_HREF}>
        <Link href={LIST_HREF} className={BTN_OUTLINE}>Cancel</Link>
        <button type="submit" className={BTN_RED} disabled={saving}>{saving ? 'Saving…' : 'Save Member'}</button>
      </AdminTopbar>
      <div className={`${CONTENT} max-w-3xl`}>
        {status === 'error' && message && (
          <div ref={alertRef} tabIndex={-1} role="alert" className="mb-6 rounded-md border border-brand-red/50 bg-brand-red/10 px-4 py-3 text-sm">{message}</div>
        )}
        <label htmlFor="member-name" className={`${LABEL} !mt-0`}>Name</label>
        <input id="member-name" value={values.name} onChange={(e) => set('name', e.target.value)} maxLength={TEAM_LIMITS.name} aria-invalid={Boolean(errors.name)} className={INPUT} />
        {errors.name && <p role="alert" className={FIELD_ERROR}>{errors.name}</p>}

        <label htmlFor="member-role" className={LABEL}>Role</label>
        <input id="member-role" value={values.role} onChange={(e) => set('role', e.target.value)} maxLength={TEAM_LIMITS.role} aria-invalid={Boolean(errors.role)} className={INPUT} />
        {errors.role && <p role="alert" className={FIELD_ERROR}>{errors.role}</p>}

        <label htmlFor="member-bio" className={LABEL}>Summary (optional)</label>
        <textarea
          id="member-bio"
          rows={4}
          value={values.bio}
          onChange={(e) => set('bio', e.target.value)}
          maxLength={TEAM_LIMITS.bio}
          aria-invalid={Boolean(errors.bio)}
          aria-describedby="member-bio-count"
          className={INPUT}
        />
        <p id="member-bio-count" className={`mt-1.5 text-xs ${overSoft ? 'text-brand-gold' : 'text-brand-ivory/[0.55]'}`}>
          {bioLength} / {TEAM_LIMITS.bioSoft} characters
          {overSoft ? '. Longer than recommended: it may not fit on the card.' : '. Shown when the card is flipped or tapped. Leave empty for a plain card.'}
        </p>
        {errors.bio && <p role="alert" className={FIELD_ERROR}>{errors.bio}</p>}

        <div className="grid gap-x-6 sm:grid-cols-[1fr_10rem]">
          <div>
            <label htmlFor="member-groupName" className={LABEL}>Group</label>
            {typingGroup ? (
              <div className="flex gap-2">
                <input
                  id="member-groupName"
                  value={values.groupName}
                  onChange={(e) => set('groupName', e.target.value)}
                  maxLength={TEAM_LIMITS.groupName}
                  placeholder="New group name"
                  aria-invalid={Boolean(errors.groupName)}
                  className={INPUT}
                />
                <button type="button" className={`${BTN_SMALL} shrink-0`} onClick={() => { setTypingGroup(false); set('groupName', '') }}>Choose existing</button>
              </div>
            ) : (
              <select
                id="member-groupName"
                value={values.groupName}
                onChange={(e) => {
                  if (e.target.value === NEW_GROUP) { setTypingGroup(true); set('groupName', '') }
                  else set('groupName', e.target.value)
                }}
                aria-invalid={Boolean(errors.groupName)}
                className={INPUT}
              >
                <option value="">No group</option>
                {groupNames.map((name) => <option key={name} value={name}>{name}</option>)}
                <option value={NEW_GROUP}>New group…</option>
              </select>
            )}
            {errors.groupName && <p role="alert" className={FIELD_ERROR}>{errors.groupName}</p>}
          </div>
          <div>
            <label htmlFor="member-sortOrder" className={LABEL}>Order</label>
            <input
              id="member-sortOrder"
              type="number"
              inputMode="numeric"
              step={1}
              value={values.sortOrder}
              onChange={(e) => set('sortOrder', e.target.value)}
              aria-invalid={Boolean(errors.sortOrder)}
              aria-describedby="member-sortOrder-hint"
              className={INPUT}
            />
            <p id="member-sortOrder-hint" className="mt-1.5 text-xs text-brand-ivory/[0.55]">Lower shows first. The first four are on the homepage.</p>
            {errors.sortOrder && <p role="alert" className={FIELD_ERROR}>{errors.sortOrder}</p>}
          </div>
        </div>

        <CoverImageField
          label="Photo"
          value={values.image}
          onChange={(v) => set('image', v)}
          error={errors.image}
          folder="/team"
          imageEndpoint={imageEndpoint}
          hint="Portrait, face centred, at least 800 px wide. It shows as a 4:5 card"
        />
        <span id="member-image" tabIndex={-1} />
      </div>
    </form>
  )
}
