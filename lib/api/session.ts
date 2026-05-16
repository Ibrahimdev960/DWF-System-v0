import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/server'
import type { CurrentMember } from '@/modules/auth/actions'

export async function getSessionMember(): Promise<CurrentMember | null> {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: member } = await supabase
    .from('members')
    .select('*, regions(name_en, name_ur)')
    .eq('id', user.id)
    .single()

  return member as CurrentMember | null
}

export function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}

export function forbidden() {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}
