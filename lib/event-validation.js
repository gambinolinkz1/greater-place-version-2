import { validateEvent as validateEventBase } from '@/lib/admin-validation'
import { DEFAULT_TIMEZONE, isValidTimezone } from '@/lib/event-time'

// Event form validation = the shared validator (title, slug, description, location, image, startsAt) plus the
// two time fields added for the event detail page: the zone the event happens in and an optional end time.
// The form sends startsAt/endsAt as instants already converted from the event's own zone (see EventEditor).
export function validateEvent(input) {
  const result = validateEventBase(input)
  const errors = result.ok ? {} : { ...result.errors }
  const source = input && typeof input === 'object' ? input : {}

  const timezone = typeof source.timezone === 'string' && source.timezone ? source.timezone : DEFAULT_TIMEZONE
  if (!isValidTimezone(timezone)) errors.timezone = 'Choose a time zone from the list.'

  let endsAt = null
  if (source.endsAt !== undefined && source.endsAt !== null && source.endsAt !== '') {
    const date = typeof source.endsAt === 'string' ? new Date(source.endsAt) : null
    if (!date || Number.isNaN(date.getTime()) || date.getUTCFullYear() < 2000 || date.getUTCFullYear() > 2100) errors.endsAt = 'End time must be a valid date.'
    else endsAt = date
  }
  const startsAt = result.ok ? result.value.startsAt : null
  if (startsAt && endsAt && endsAt <= startsAt) errors.endsAt = 'End time must be after the start time.'

  if (Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, value: { ...result.value, timezone, endsAt } }
}
