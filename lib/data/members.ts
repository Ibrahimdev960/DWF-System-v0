import { createServerClient } from '@/lib/supabase/server'

export async function fetchApprovedMembers() {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('members')
    .select('*, regions(name_en, name_ur)')
    .eq('is_approved', true)
    .order('full_name_en')

  if (error) throw new Error(error.message)
  return data ?? []
}
