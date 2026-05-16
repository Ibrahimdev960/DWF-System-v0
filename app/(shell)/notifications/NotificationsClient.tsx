'use client'

import { TopBar } from '@/components/shared/TopBar'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Misc'
import { NotificationItem } from '@/components/notifications/NotificationItem'
import { useNotificationsInfiniteQuery } from '@/hooks/queries/use-notifications'
import { LoadMore } from '@/components/ui/LoadMore'
import { useMarkAllNotificationsReadMutation } from '@/hooks/mutations/use-notification-mutations'
import { countUnread } from '@/lib/data/notifications.types'

export function NotificationsClient() {
  const {
    notifications,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    total,
    loaded,
  } = useNotificationsInfiniteQuery()
  const { mutate: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsReadMutation()
  const unreadCount = countUnread(notifications)

  return (
    <div className="page-content px-4 pb-6">
      <TopBar title="Notifications" backHref="/" />
      <div className="flex items-center justify-between py-3">
        <p className="text-sm text-gray-500">
          {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        </p>
        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="outline"
            disabled={isMarkingAll}
            onClick={() => markAllRead()}
          >
            Mark all read
          </Button>
        )}
      </div>
      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-20 bg-gray-100 rounded-2xl" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="Updates about tasks, approvals, and campaigns will appear here."
          icon={<span className="text-5xl">🔔</span>}
        />
      ) : (
        <div className="space-y-2">
          {notifications.map(notification => (
            <NotificationItem key={notification.id} notification={notification} />
          ))}
        </div>
      )}

      <LoadMore
        hasMore={!!hasNextPage}
        isLoading={isFetchingNextPage}
        onClick={() => fetchNextPage()}
        loaded={loaded}
        total={total}
      />
    </div>
  )
}
