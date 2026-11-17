import './globals.css'
import { Fraunces, Manrope } from 'next/font/google'
import { ClerkProvider } from '@clerk/nextjs'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import theme from '@/lib/theme'
import { isClerkConfigured } from '@/lib/admin-access'

const fraunces = Fraunces({
  subsets: ['latin'],
  // The optical-size axis lets large headings use finer letterforms (opt in with .gp-display in globals.css).
  axes: ['opsz'],
  variable: '--font-fraunces',
  display: 'swap',
})

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

// Development only: also accept redirects to a GitHub Codespaces address (*.app.github.dev). A custom list
// replaces Clerk's defaults, so the Clerk development domain (accounts.dev) is listed again; the page's
// own origin is always allowed. Strings, not RegExps, because the props cross into a client component.
// In production this is undefined, so Clerk keeps its default rules.
const DEV_REDIRECT_ORIGINS =
  process.env.NODE_ENV === 'development'
    ? ['https://*.app.github.dev', 'http://localhost:3000', 'https://accounts.dev', 'https://*.accounts.dev']
    : undefined

export const metadata = {
  title: 'Greater Place',
  description:
    'A faith-based nonprofit that partners with churches, schools, mental health programs, shelters, group homes, and communities to empower youth and young adults ages 8–33 through dance, mentorship, and creative expression.',
}

export default function RootLayout({ children }) {
  const page = (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}>
      <body>
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline enableColorScheme />
            {children}
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  )

  // Clerk (admin authentication) wraps the app only once its keys are set. Without them the provider
  // would throw during the production build and start Clerk's keyless mode in `next dev`, and the
  // public site must keep working with no Clerk configuration. /admin stays closed meanwhile (proxy.js).
  if (!isClerkConfigured()) return page
  return (
    <ClerkProvider
      signInUrl="/sign-in"
      signInFallbackRedirectUrl="/admin"
      afterSignOutUrl="/"
      allowedRedirectOrigins={DEV_REDIRECT_ORIGINS}
    >
      {page}
    </ClerkProvider>
  )
}
