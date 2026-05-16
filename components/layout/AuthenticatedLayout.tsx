import { redirect } from 'next/navigation'
import { getCurrentMember } from '@/modules/auth/actions'
import { BottomNav } from '@/components/shared/BottomNav'

/** Shared shell for all approved member routes — single member fetch per request. */
export async function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const member = await getCurrentMember()
  if (!member) redirect('/login')
  if (!member.is_approved) redirect('/pending-approval')

  return (
    <>
      {children}
      <BottomNav role={member.role} />
    </>
  )
}
