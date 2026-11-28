/** @type {import('next').NextConfig} */
const nextConfig = {}

// Development only (`next dev` sets NODE_ENV=development before this file loads; `next build` and
// `next start` set production, so none of this reaches the live site). In GitHub Codespaces the port
// forwarder sends Origin: localhost:3000 while x-forwarded-host is the *.app.github.dev address, and
// Next.js rejects the Server Action (Clerk sign-in uses them) because the two hosts differ.
if (process.env.NODE_ENV === 'development') {
  nextConfig.experimental = {
    serverActions: {
      allowedOrigins: ['localhost:3000', '*.app.github.dev'],
    },
  }
}

module.exports = nextConfig
