import { createServerClient } from '@/lib/supabase/server'
import type { NotificationRow } from '@/lib/data/notifications.types'
import { toPaginatedResult, type PaginatedResult } from '@/lib/api/pagination'

export type { NotificationRow } from '@/lib/data/notifications.types'

export async function fetchNotifications(userId: string, limit = 50): Promise<NotificationRow[]> {
  const page = await fetchNotificationsPage(userId, limit, 0)
  return page.items
}

export async function fetchNotificationsPage(
  userId: string,
  limit: number,
  offset: number
): Promise<PaginatedResult<NotificationRow>> {
  const supabase = await createServerClient()
  const { data, error, count } = await supabase
    .from('notifications')
    .select('id, title, body, type, is_read, link, created_at', { count: 'exact' })
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw new Error(error.message)
  return toPaginatedResult((data ?? []) as unknown as NotificationRow[], count ?? 0, limit, offset)
}
