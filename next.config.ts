import type { NextConfig } from 'next'
import withSerwistInit from '@serwist/next'

const withSerwist = withSerwistInit({
  swSrc: 'app/sw.ts',
  swDest: 'public/sw.js',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  reloadOnOnline: true,
})

const nextConfig: NextConfig = {
  // Serwist injects webpack; Next 16 dev uses Turbopack by default.
  turbopack: {},
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ozzohvvgbdkgheuwhexf.supabase.co',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react', '@tanstack/react-query'],
  },
  serverExternalPackages: ['jspdf'],
}

// Skip Serwist wrapper in dev — SW is disabled anyway and the wrapper adds webpack.
const config =
  process.env.NODE_ENV === 'development' ? nextConfig : withSerwist(nextConfig)

export default config
