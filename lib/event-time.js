// Event dates and times, always in the EVENT's own time zone (Event.timezone, an IANA name like
// "America/New_York"), never in the server's or the visitor's. Pure functions with no server-only
// imports, so the admin form, the public pages and the calendar route all share one implementation.
//
// Why this exists: a Date is a single instant. Formatting it without a zone prints the time in whatever
// zone the server runs in (UTC on Vercel), so "6 PM in Atlanta" used to show as the wrong day and hour.

export const DEFAULT_TIMEZONE = 'America/New_York'
export const DEFAULT_DURATION_MS = 2 * 60 * 60 * 1000

// Zones the admin can choose. The organisation is in Georgia, so US zones come first.
export const EVENT_TIMEZONES = [
  { value: 'America/New_York', label: 'Eastern Time (Atlanta, New York)' },
  { value: 'America/Chicago', label: 'Central Time' },
  { value: 'America/Denver', label: 'Mountain Time' },
  { value: 'America/Los_Angeles', label: 'Pacific Time' },
  { value: 'UTC', label: 'UTC' },
  { value: 'Europe/London', label: 'London' },
  { value: 'Africa/Lagos', label: 'Lagos (WAT)' },
]

export function isValidTimezone(value) {
  if (typeof value !== 'string' || !value) return false
  try {
    new Intl.DateTimeFormat('en', { timeZone: value })
    return true
  } catch {
    return false
  }
}

export const eventZone = (event) => (isValidTimezone(event?.timezone) ? event.timezone : DEFAULT_TIMEZONE)

const PART_OPTIONS = { hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }

// Wall-clock parts of an instant in a zone.
function zonedParts(ms, timeZone) {
  const parts = {}
  for (const { type, value } of new Intl.DateTimeFormat('en-US', { ...PART_OPTIONS, timeZone }).formatToParts(new Date(ms))) {
    if (type !== 'literal') parts[type] = Number(value)
  }
  return parts
}

// Offset (ms) of a zone from UTC at an instant: positive when the zone is ahead of UTC.
function zoneOffset(ms, timeZone) {
  const p = zonedParts(ms, timeZone)
  return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - Math.floor(ms / 1000) * 1000
}

// "2026-11-27T18:00" typed as wall-clock time in `timeZone` -> the real instant (a Date), or null.
export function zonedInputToDate(input, timeZone) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(input ?? ''))
  if (!match) return null
  const [year, month, day, hour, minute] = match.slice(1).map(Number)
  const asUtc = Date.UTC(year, month - 1, day, hour, minute)
  // Two passes so a date next to a daylight-saving change still lands on the right side of it.
  let ms = asUtc - zoneOffset(asUtc, timeZone)
  ms = asUtc - zoneOffset(ms, timeZone)
  const date = new Date(ms)
  return Number.isNaN(date.getTime()) ? null : date
}

// An instant -> "2026-11-27T18:00", the value a datetime-local input expects, in `timeZone`.
export function dateToZonedInput(value, timeZone) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const p = zonedParts(date.getTime(), timeZone)
  const pad = (n) => String(n).padStart(2, '0')
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour % 24)}:${pad(p.minute)}`
}

const fmt = (timeZone, options) => new Intl.DateTimeFormat('en-US', { timeZone, ...options })

export function formatEventParts(event) {
  const date = new Date(event.startsAt)
  if (Number.isNaN(date.getTime())) return null
  const timeZone = eventZone(event)
  const end = event.endsAt ? new Date(event.endsAt) : null
  const hasEnd = end && !Number.isNaN(end.getTime()) && end.getTime() > date.getTime()
  const timeOnly = (d) => fmt(timeZone, { hour: 'numeric', minute: '2-digit' }).format(d)
  const zone = fmt(timeZone, { timeZoneName: 'short' }).formatToParts(date).find((p) => p.type === 'timeZoneName')?.value ?? ''
  const sameDay = hasEnd && fmt(timeZone, { dateStyle: 'short' }).format(date) === fmt(timeZone, { dateStyle: 'short' }).format(end)
  return {
    iso: date.toISOString(),
    timeZone,
    zone, // "EST", "EDT"
    short: fmt(timeZone, { weekday: 'short', day: 'numeric', month: 'short' }).format(date), // "Fri, 27 Nov"
    long: fmt(timeZone, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date), // "Friday, November 27, 2026"
    time: timeOnly(date), // "6:00 PM"
    // "6:00 PM – 9:00 PM EST" (end on another day: shown with its date)
    timeRange: hasEnd
      ? `${timeOnly(date)} – ${sameDay ? timeOnly(end) : `${fmt(timeZone, { month: 'short', day: 'numeric' }).format(end)}, ${timeOnly(end)}`} ${zone}`
      : `${timeOnly(date)} ${zone}`,
    year: fmt(timeZone, { year: 'numeric' }).format(date),
  }
}

// ---- Add to calendar ---------------------------------------------------------------------------------

export function eventRange(event) {
  const start = new Date(event.startsAt)
  const rawEnd = event.endsAt ? new Date(event.endsAt) : null
  const end = rawEnd && !Number.isNaN(rawEnd.getTime()) && rawEnd > start ? rawEnd : new Date(start.getTime() + DEFAULT_DURATION_MS)
  return { start, end }
}

const compactUtc = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '') // 20261127T230000Z

export function googleCalendarUrl(event, { pageUrl } = {}) {
  const { start, end } = eventRange(event)
  const details = [event.description, pageUrl].filter(Boolean).join('\n\n')
  const params = new URLSearchParams({ action: 'TEMPLATE', text: event.title, dates: `${compactUtc(start)}/${compactUtc(end)}`, details, location: event.location })
  return `https://calendar.google.com/calendar/render?${params}`
}

export function outlookCalendarUrl(event, { pageUrl } = {}) {
  const { start, end } = eventRange(event)
  const body = [event.description, pageUrl].filter(Boolean).join('\n\n')
  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: event.title,
    startdt: start.toISOString(),
    enddt: end.toISOString(),
    body,
    location: event.location,
  })
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params}`
}

// RFC 5545 text escaping and 75-octet line folding.
const icsText = (value) => String(value ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

function fold(line) {
  const encoder = new TextEncoder()
  if (encoder.encode(line).length <= 75) return line
  const out = []
  let current = ''
  let bytes = 0
  for (const ch of line) {
    const size = encoder.encode(ch).length
    if (bytes + size > (out.length === 0 ? 75 : 74)) {
      out.push(current)
      current = ''
      bytes = 0
    }
    current += ch
    bytes += size
  }
  out.push(current)
  return out.join('\r\n ')
}

// A single-event .ics file (opens in Apple Calendar, Outlook, and most other calendar apps).
export function buildIcs(event, { pageUrl, now = new Date() } = {}) {
  const { start, end } = eventRange(event)
  const description = [event.description, pageUrl].filter(Boolean).join('\n\n')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Greater Place//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.id}@greaterplace`,
    `DTSTAMP:${compactUtc(now)}`,
    `DTSTART:${compactUtc(start)}`,
    `DTEND:${compactUtc(end)}`,
    `SUMMARY:${icsText(event.title)}`,
    `DESCRIPTION:${icsText(description)}`,
    `LOCATION:${icsText(event.location)}`,
    ...(pageUrl ? [`URL:${pageUrl}`] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsText(event.title)}`,
    'TRIGGER:-PT1H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

export const mapsUrl = (location) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`
