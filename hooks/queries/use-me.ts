'use client'

import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/react-query/keys'
import { apiGet } from '@/lib/react-query/fetch'
import type { CurrentMember } from '@/modules/auth/actions'

export function useMeQuery() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => apiGet<CurrentMember>('/api/me'),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  })
}
