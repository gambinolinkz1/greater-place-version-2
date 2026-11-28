'use client'

import Link from 'next/link'
import AdminTopbar from '@/components/admin/AdminTopbar'
import CoverImageField from '@/components/admin/CoverImageField'
import useAdminForm from '@/components/admin/useAdminForm'
import { BTN_OUTLINE, BTN_RED, CONTENT, FIELD_ERROR, FOCUS, INPUT, LABEL } from '@/components/admin/ui'
import { validateEvent } from '@/lib/event-validation'
import { DEFAULT_TIMEZONE, EVENT_TIMEZONES, dateToZonedInput, eventZone, zonedInputToDate } from '@/lib/event-time'

// New / Edit Event. Fields: title, slug, description, startsAt, optional endsAt, timezone, location, image.
// Date and time are typed as wall-clock time in the EVENT's time zone (the Time zone field), not the admin's
// browser zone, and stored as an instant. That is what lets every visitor see the right time.
const toInstant = (local, timezone) => zonedInputToDate(local, timezone)?.toISOString() ?? ''

export default function EventEditor({ event, imageEndpoint }) {
  const editing = Boolean(event)
  const form = useAdminForm({
    initial: {
      title: event?.title ?? '',
      slug: event?.slug ?? '',
      description: event?.description ?? '',
      location: event?.location ?? '',
      timezone: event ? eventZone(event) : DEFAULT_TIMEZONE,
      startsAt: dateToZonedInput(event?.startsAt, event ? eventZone(event) : DEFAULT_TIMEZONE),
      endsAt: dateToZonedInput(event?.endsAt, event ? eventZone(event) : DEFAULT_TIMEZONE),
      image: event?.image ?? '',
    },
    validate: (values) => validateEvent({ ...values, startsAt: toInstant(values.startsAt, values.timezone), endsAt: toInstant(values.endsAt, values.timezone) }),
    endpoint: editing ? `/api/admin/events/${event.id}` : '/api/admin/events',
    method: editing ? 'PUT' : 'POST',
    redirectTo: '/admin/events',
    idPrefix: 'event',
    slugFrom: editing ? null : 'title',
  })
  const { values, set, errors, message, status, alertRef, saving } = form
  const save = () => form.submit({ startsAt: toInstant(values.startsAt, values.timezone), endsAt: toInstant(values.endsAt, values.timezone) })

  return (
    <form noValidate aria-busy={saving} onSubmit={(e) => { e.preventDefault(); save() }}>
      <AdminTopbar title={editing ? 'Edit Event' : 'New Event'} back="/admin/events">
        <Link href="/admin/events" className={BTN_OUTLINE}>Cancel</Link>
        <button type="submit" className={BTN_RED} disabled={saving}>{saving ? 'Saving…' : 'Save Event'}</button>
      </AdminTopbar>
      <div className={`${CONTENT} max-w-3xl`}>
        {status === 'error' && message && (
          <div ref={alertRef} tabIndex={-1} role="alert" className="mb-6 rounded-md border border-brand-red/50 bg-brand-red/10 px-4 py-3 text-sm">{message}</div>
        )}
        <label htmlFor="event-title" className={`${LABEL} !mt-0`}>Title</label>
        <input id="event-title" value={values.title} onChange={(e) => set('title', e.target.value)} maxLength={200} aria-invalid={Boolean(errors.title)} className={INPUT} />
        {errors.title && <p role="alert" className={FIELD_ERROR}>{errors.title}</p>}

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[12.5px] text-brand-ivory/[0.55]">
          <label htmlFor="event-slug">/events/</label>
          <input id="event-slug" value={values.slug} onChange={(e) => set('slug', e.target.value)} maxLength={120} aria-invalid={Boolean(errors.slug)} className={`min-w-0 max-w-full grow rounded-[3px] bg-brand-ivory/5 px-2 py-1 font-mono text-brand-ivory ${FOCUS}`} />
        </div>
        {errors.slug && <p role="alert" className={FIELD_ERROR}>{errors.slug}</p>}

        <div className="grid gap-x-6 sm:grid-cols-2">
          <div>
            <label htmlFor="event-startsAt" className={LABEL}>Date and time</label>
            <input id="event-startsAt" type="datetime-local" value={values.startsAt} onChange={(e) => set('startsAt', e.target.value)} aria-invalid={Boolean(errors.startsAt)} className={INPUT} />
            {errors.startsAt && <p role="alert" className={FIELD_ERROR}>{errors.startsAt}</p>}
          </div>
          <div>
            <label htmlFor="event-location" className={LABEL}>Location</label>
            <input id="event-location" value={values.location} onChange={(e) => set('location', e.target.value)} maxLength={200} aria-invalid={Boolean(errors.location)} className={INPUT} />
            {errors.location && <p role="alert" className={FIELD_ERROR}>{errors.location}</p>}
          </div>
        </div>

        <div className="grid gap-x-6 sm:grid-cols-2">
          <div>
            <label htmlFor="event-endsAt" className={LABEL}>End time (optional)</label>
            <input id="event-endsAt" type="datetime-local" value={values.endsAt} onChange={(e) => set('endsAt', e.target.value)} aria-invalid={Boolean(errors.endsAt)} className={INPUT} />
            {errors.endsAt && <p role="alert" className={FIELD_ERROR}>{errors.endsAt}</p>}
          </div>
          <div>
            <label htmlFor="event-timezone" className={LABEL}>Time zone</label>
            <select id="event-timezone" value={values.timezone} onChange={(e) => set('timezone', e.target.value)} aria-invalid={Boolean(errors.timezone)} className={INPUT}>
              {EVENT_TIMEZONES.map((zone) => <option key={zone.value} value={zone.value}>{zone.label}</option>)}
            </select>
            {errors.timezone && <p role="alert" className={FIELD_ERROR}>{errors.timezone}</p>}
          </div>
        </div>
        <p className="mt-2 text-[12.5px] text-brand-ivory/[0.55]">Type the date and times as they happen at the venue. Without an end time, calendar entries last 2 hours.</p>

        <label htmlFor="event-description" className={LABEL}>Description</label>
        <textarea id="event-description" rows={5} value={values.description} onChange={(e) => set('description', e.target.value)} maxLength={2000} aria-invalid={Boolean(errors.description)} className={INPUT} />
        {errors.description && <p role="alert" className={FIELD_ERROR}>{errors.description}</p>}

        <CoverImageField label="Event Image" value={values.image} onChange={(v) => set('image', v)} error={errors.image} folder="/events" imageEndpoint={imageEndpoint} />
        <span id="event-image" tabIndex={-1} />
      </div>
    </form>
  )
}
