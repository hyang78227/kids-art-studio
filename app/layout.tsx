import type { Metadata, Viewport } from 'next'
import { Nunito } from 'next/font/google'
import './globals.css'

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'Jayson and Jiao Miller Art Studio',
  description: 'A fun drawing app for kids!',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Jayson and Jiao Miller Art Studio',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${nunito.className} h-full overflow-hidden`}>
        {children}
      </body>
    </html>
  )
}
