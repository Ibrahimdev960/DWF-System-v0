import { cache } from 'react'
import { createServerClient } from '@/lib/supabase/server'

/** One Supabase auth lookup per request (dedupes layout + pages + actions). */
export const getAuthUser = cache(async () => {
  const supabase = await createServerClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return null
  return user
})

export const getAuthUserId = cache(async () => {
  const user = await getAuthUser()
  return user?.id ?? null
})
