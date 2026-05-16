'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { markNotificationRead, markNotificationsRead } from '@/modules/members/actions'
import { queryKeys } from '@/lib/react-query/keys'
import type { NotificationRow } from '@/lib/data/notifications.types'

async function invalidateNotificationQueries(queryClient: ReturnType<typeof useQueryClient>) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
  ])
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notificationId: string) => markNotificationRead(notificationId),
    onMutate: async notificationId => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications })
      const previous = queryClient.getQueryData<NotificationRow[]>(queryKeys.notifications)
      queryClient.setQueryData<NotificationRow[]>(queryKeys.notifications, old =>
        (old ?? []).map(n => (n.id === notificationId ? { ...n, is_read: true } : n))
      )
      return { previous }
    },
    onError: (_err, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.notifications, context.previous)
      }
    },
    onSettled: () => invalidateNotificationQueries(queryClient),
  })
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => markNotificationsRead(),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notifications })
      const previous = queryClient.getQueryData<NotificationRow[]>(queryKeys.notifications)
      queryClient.setQueryData<NotificationRow[]>(queryKeys.notifications, old =>
        (old ?? []).map(n => ({ ...n, is_read: true }))
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.notifications, context.previous)
      }
    },
    onSettled: () => invalidateNotificationQueries(queryClient),
  })
}
