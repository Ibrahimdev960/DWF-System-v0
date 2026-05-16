'use client'

import { queryKeys } from '@/lib/react-query/keys'
import { usePaginatedApiQuery, flattenPages, pageMeta } from '@/lib/react-query/infinite'
import type { NotificationRow } from '@/lib/data/notifications.types'

export function useNotificationsInfiniteQuery(enabled = true) {
  const query = usePaginatedApiQuery<NotificationRow>({
    queryKey: queryKeys.notifications,
    path: '/api/notifications',
    enabled,
  })

  const notifications = flattenPages(query.data?.pages)
  const meta = pageMeta(query.data?.pages)

  return { ...query, notifications, ...meta }
}

/** @deprecated Use useNotificationsInfiniteQuery */
export function useNotificationsQuery(enabled = true) {
  const { notifications, isLoading, isFetching, isError, error } =
    useNotificationsInfiniteQuery(enabled)
  return { data: notifications, isLoading, isFetching, isError, error }
}
