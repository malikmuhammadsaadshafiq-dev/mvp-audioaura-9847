import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AudioAura - Spotify Listening Analysis',
  description: 'AI-powered insights from your Spotify streaming history',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen">{children}</body>
    </html>
  )
}