import Link from 'next/link'
import Button from '@mui/material/Button'
import ImageKitImage from '@/components/ImageKitImage'
import { isImageUrl } from '@/lib/image-url'
import { formatEventParts } from '@/lib/event-time'

// Shown in the event's own time zone (see lib/event-time.js), e.g. "Fri, Nov 27 · 6:00 PM EST".
function formatStart(event) {
  const parts = formatEventParts(event)
  if (!parts) return null
  return { iso: parts.iso, label: `${parts.short} · ${parts.time} ${parts.zone}` }
}

// Posters are mismatched colours, so on devices with a real pointer they sit in soft grayscale (not full black
// and white, so dates and details on the poster stay readable) and fade to full colour on hover or when the card
// has keyboard focus. Touch screens have no hover, so they always show full colour.
// The whole poster is always shown, never cropped: flyers carry their own text. Row cards let the image set its
// own height; vertical cards use a 4:5 frame and fit the poster inside it.
const POSTER =
  'transition-[filter] duration-500 motion-reduce:transition-none ' +
  '[@media(hover:hover)]:grayscale-[0.9] [@media(hover:hover)]:group-hover:grayscale-0 [@media(hover:hover)]:group-focus-within:grayscale-0'

// Surface colours come from the page atmosphere (--atmos-card*, see app/globals.css), like ProgramCard.
// layout: "card" (default, vertical) or "row" (image beside text from md up, used by the /events list).
// showDescription: also render event.description.
// secondaryAction: undefined = "Details" -> /events/<slug> (the event's own page); an object { label, href } replaces it; null hides it.
export default function EventCard({ event, rsvpHref, layout = 'card', showDescription = false, secondaryAction }) {
  const start = formatStart(event)
  const hasImage = isImageUrl(event.image)
  const row = layout === 'row'
  const secondary = secondaryAction === undefined ? { label: 'Details', href: `/events/${event.slug}` } : secondaryAction

  return (
    <article
      id={event.slug}
      className={`group flex scroll-mt-32 flex-col border border-atmos-line bg-atmos-card text-atmos ${row ? 'md:flex-row' : ''}`}
    >
      <div
        className={`relative bg-atmos-card-media ${row ? 'md:w-[300px] md:shrink-0 lg:w-[340px]' : 'aspect-[4/5]'}`}
      >
        {hasImage && (
          <ImageKitImage
            src={event.image}
            alt={`${event.title} poster`}
            sizes={row ? '(min-width: 1024px) 340px, (min-width: 768px) 300px, 100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw'}
            className={`${POSTER} ${row ? 'block h-auto w-full' : 'absolute inset-0 h-full w-full object-contain'}`}
          />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        {start && (
          <time dateTime={start.iso} className="text-xs font-bold uppercase tracking-[0.16em] text-atmos-card-muted">
            {start.label}
          </time>
        )}
        <h3 className="font-serif text-2xl leading-tight">
          <Link href={`/events/${event.slug}`} className="underline-offset-4 hover:underline focus-visible:underline">
            {event.title}
          </Link>
        </h3>
        <p className="text-sm text-atmos-card-muted">{event.location}</p>
        {showDescription && event.description && (
          <p className="max-w-2xl text-sm leading-relaxed text-atmos-card-muted">{event.description}</p>
        )}
        <div className={`flex flex-wrap gap-3 pt-4 ${row ? 'md:mt-auto' : 'mt-auto'}`}>
          {rsvpHref && (
            <Button variant="solidRed" size="small" href={rsvpHref} target="_blank" rel="noopener noreferrer">
              RSVP
            </Button>
          )}
          {secondary && (
            <Button variant="outline" size="small" href={secondary.href}>
              {secondary.label}
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
