import { createServerClient } from '@/lib/supabase/server'

export async function fetchCampaigns() {
  const supabase = await createServerClient()
  const { data, error } = await supabase
    .from('campaigns')
    .select('*, regions(name_en, name_ur)')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data ?? []
}
