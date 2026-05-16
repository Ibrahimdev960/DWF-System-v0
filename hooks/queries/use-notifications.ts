'use client'

import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/react-query/keys'
import { apiGet } from '@/lib/react-query/fetch'
import type { NotificationRow } from '@/lib/data/notifications.types'

export function useNotificationsQuery() {
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: () => apiGet<NotificationRow[]>('/api/notifications'),
    staleTime: 20 * 1000,
  })
}
