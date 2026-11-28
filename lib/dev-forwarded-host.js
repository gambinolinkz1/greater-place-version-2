// Development only (GitHub Codespaces). The port forwarder sends Host: localhost:3000 and puts the real
// address in x-forwarded-host, so the server's own idea of its origin (request.url, nextUrl.origin) is
// https://localhost:3000 while the browser is on https://<name>-3000.app.github.dev.
//
// Returns that Codespaces origin ("https://<host>") in development when x-forwarded-host is a
// *.app.github.dev address, otherwise null. Only Codespaces hosts are accepted, so a spoofed header
// cannot be used to redirect to, or pass the origin check for, another site. In production this always
// returns null, so callers behave exactly as they would without it.
const CODESPACES_HOST = /^[a-z0-9-]+\.app\.github\.dev$/i

export function codespacesOrigin(request) {
  if (process.env.NODE_ENV !== 'development') return null
  const host = request.headers.get('x-forwarded-host')?.split(',')[0].trim()
  if (!host || !CODESPACES_HOST.test(host)) return null
  return `https://${host}`
}
