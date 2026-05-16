export type NotificationRow = {
  id: string
  title: string
  body: string
  type: string
  is_read: boolean
  link: string | null
  created_at: string
}

export function countUnread(notifications: NotificationRow[]): number {
  return notifications.filter(n => !n.is_read).length
}
