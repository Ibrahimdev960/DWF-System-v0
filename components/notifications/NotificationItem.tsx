'use client'

import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { timeAgo } from '@/lib/utils'
import type { NotificationRow } from '@/lib/data/notifications.types'
import { useMarkNotificationReadMutation } from '@/hooks/mutations/use-notification-mutations'

const TYPE_LABELS: Record<string, string> = {
  task: '📋 Task',
  campaign: '🎯 Campaign',
  fund: '💰 Funds',
  announcement: '📢 Announcement',
  blood_request: '🩸 Blood',
}

function isInternalPath(link: string | null): link is string {
  return !!link && link.startsWith('/') && !link.startsWith('//')
}

interface NotificationItemProps {
  notification: NotificationRow
  showType?: boolean
}

export function NotificationItem({ notification, showType = true }: NotificationItemProps) {
  const router = useRouter()
  const { mutateAsync: markRead, isPending } = useMarkNotificationReadMutation()

  const link = notification.link
  const hasLink = isInternalPath(link)
  const interactive = hasLink || !notification.is_read

  const handleActivate = async () => {
    if (!notification.is_read) {
      await markRead(notification.id)
    }
    if (hasLink) {
      router.push(link)
    }
  }

  return (
    <Card
      padded={false}
      onClick={interactive ? handleActivate : undefined}
      className={`px-4 py-3 ${!notification.is_read ? 'border-l-4 border-l-brand-green bg-brand-green/5' : ''} ${interactive ? 'hover:border-gray-200' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${notification.is_read ? 'text-gray-700' : 'text-gray-900'}`}>
            {notification.title}
          </p>
          <p className="text-xs text-gray-500 mt-0.5 line-clamp-3">{notification.body}</p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <p className="text-xs text-gray-300">{timeAgo(notification.created_at)}</p>
            {showType && (
              <span className="text-[10px] text-gray-400 uppercase tracking-wide">
                {TYPE_LABELS[notification.type] ?? notification.type}
              </span>
            )}
            {hasLink && (
              <span className="text-[10px] text-brand-green font-medium">Tap to open →</span>
            )}
          </div>
        </div>
        {!notification.is_read && (
          <span className="w-2 h-2 rounded-full bg-brand-green flex-shrink-0 mt-1.5" aria-hidden />
        )}
      </div>
      {isPending && <p className="text-[10px] text-gray-400 mt-1">Updating…</p>}
    </Card>
  )
}