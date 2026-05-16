import { createServerClient } from '@/lib/supabase/server'
import type { NotificationRow } from '@/lib/data/notifications.types'

export type { NotificationRow } from '@/lib/data/notifications.types'

export async function fetchNotifications(userId: string, limit = 50): Promise<NotificationRow[]> {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('notifications')
    .select('id, title, body, type, is_read, link, created_at')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)
  return (data ?? []) as NotificationRow[]
}
