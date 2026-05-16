import { redirect } from 'next/navigation'
import { getAuthUser } from '@/lib/supabase/cached-auth'
import { AppShell } from '@/components/layout/AppShell'

/** Auth gate only — member profile and nav chrome come from cached client /api/me. */
export async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser()
  if (!user) redirect('/login')

  return <AppShell>{children}</AppShell>
}
