import { headers } from 'next/headers'

// Absolute origin of the current request (https://example.org), used in calendar entries and share links.
// NEXT_PUBLIC_SITE_URL wins when set. Server only.
export async function getSiteOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '')
  if (configured && /^https?:\/\//i.test(configured)) return configured
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host')
  if (!host) return undefined
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}
