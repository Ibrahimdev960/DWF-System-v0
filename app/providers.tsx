'use client'

import { ReactQueryProvider } from '@/lib/react-query/provider'

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <ReactQueryProvider>{children}</ReactQueryProvider>
}
