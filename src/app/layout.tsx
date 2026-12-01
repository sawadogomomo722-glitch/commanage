import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/hooks/use-auth'
import { Toaster } from 'sonner'
import { CommandPalette } from '@/components/ui/command-palette'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'ComManage - Gérez Facebook et Instagram simplement',
    template: '%s | ComManage',
  },
  description: 'Plateforme professionnelle pour gérer vos Pages Facebook et comptes Instagram. Planifiez, publiez, analysez et développez votre présence sociale avec notre équipe dédiée.',
  keywords: ['facebook', 'instagram', 'social media', 'management', 'automation', 'CRM', 'analytics', 'scheduling'],
  authors: [{ name: 'ComManage' }],
  creator: 'ComManage',
  publisher: 'ComManage',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://commanage.fr',
    title: 'ComManage - Gérez Facebook et Instagram simplement',
    description: 'Plateforme professionnelle pour gérer vos Pages Facebook et comptes Instagram.',
    siteName: 'ComManage',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ComManage',
    description: 'Gérez Facebook et Instagram simplement avec notre plateforme.',
  },
  verification: {
    google: 'google-site-verification-code',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground">
        <AuthProvider>
          {children}
          <Toaster position="top-right" richColors />
          <CommandPalette />
        </AuthProvider>
      </body>
    </html>
  )
}