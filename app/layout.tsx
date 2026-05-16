import type { Metadata, Viewport } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { LangProvider } from '@/components/shared/LangProvider'
import { AppProviders } from '@/app/providers'

const geist = Geist({ variable: '--font-sans', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Dildar Welfare Foundation',
  description: 'دلدار ویلفیئر فاؤنڈیشن — Community Welfare Management System',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icons/favicon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'DWF',
  },
}

export const viewport: Viewport = {
  themeColor: '#5ec9a0',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={geist.variable}>
      <body className="bg-gray-100 antialiased min-h-screen">
        <div className="min-h-screen mx-auto max-w-mobile relative bg-gray-50 shadow-2xl shadow-black/10">
          <AppProviders>
            <LangProvider>
              {children}
            </LangProvider>
          </AppProviders>
        </div>
      </body>
    </html>
  )
}
