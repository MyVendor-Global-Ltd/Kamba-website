import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Space_Grotesk, Plus_Jakarta_Sans } from 'next/font/google'
import { AuthProvider } from '@/context/AuthContext'
import { CartProvider } from '@/context/CartContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { ToastProvider } from '@/components/ui/toast'
import { AppChrome } from '@/components/layout/app-chrome'
import { FirebaseForegroundNotifications } from '@/components/notifications/FirebaseForegroundNotifications'
import './globals.css'
import './kvist-editorial.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display-loaded',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-ui-loaded',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.kamba.ng'

const siteStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://www.kamba.ng/#organization',
      name: 'Kamba',
      url: 'https://www.kamba.ng',
      description: 'A Nigerian hyperlocal marketplace for discovering products, independent stores and local services.',
      areaServed: { '@type': 'Country', name: 'Nigeria' },
    },
    {
      '@type': 'WebSite',
      '@id': 'https://www.kamba.ng/#website',
      name: 'Kamba',
      url: 'https://www.kamba.ng',
      publisher: { '@id': 'https://www.kamba.ng/#organization' },
      inLanguage: 'en-NG',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://www.kamba.ng/search?q={search_term_string}',
        },
        'query-input': 'required name=search_term_string',
      },
    },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Kamba | Buy, Sell & Discover Local Stores in Nigeria',
    template: '%s | Kamba',
  },
  description: 'Discover products, independent shops and trusted services near you in Nigeria. Compare local prices, shop from nearby sellers and arrange convenient delivery or pickup with Kamba.',
  applicationName: 'Kamba',
  icons: { icon: [{ url: '/favicon.png', type: 'image/png' }], shortcut: ['/favicon.png'], apple: [{ url: '/favicon.png', type: 'image/png' }] },
  icons: { icon: [{ url: '/favicon.png', type: 'image/png' }], shortcut: ['/favicon.png'], apple: [{ url: '/favicon.png', type: 'image/png' }] },
  category: 'shopping',
  openGraph: {
    type: 'website',
    siteName: 'Kamba',
    title: 'Kamba | Buy, Sell & Discover Local Stores in Nigeria',
    description: 'Shop products, discover independent stores and find useful services around you across Nigeria.',
    locale: 'en_NG',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kamba | Buy, Sell & Discover Local Stores in Nigeria',
    description: 'Shop products, discover independent stores and find useful services around you across Nigeria.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
}

function HeaderSkeleton() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface">
      <div className="container mx-auto">
        <div className="flex h-16 items-center justify-between gap-4 animate-pulse">
          <div className="h-8 w-32 bg-ink-raised/50 rounded" />
          <div className="flex-1" />
          <div className="h-10 w-64 bg-ink-raised/50 rounded" />
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 bg-ink-raised/50 rounded-full" />
            <div className="h-10 w-10 bg-ink-raised/50 rounded-full" />
          </div>
        </div>
      </div>
    </header>
  )
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col antialiased bg-background text-foreground font-ui">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteStructuredData).replace(/</g, '\\u003c') }} />
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <ToastProvider>
                <FirebaseForegroundNotifications />
                <Suspense fallback={<HeaderSkeleton />}>
                  <AppChrome>{children}</AppChrome>
                </Suspense>
              </ToastProvider>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
