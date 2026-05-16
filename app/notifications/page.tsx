import { HydrationBoundary } from '@tanstack/react-query'
import { redirect } from 'next/navigation'
import { getCurrentMember } from '@/modules/auth/actions'
import { getQueryClient } from '@/lib/react-query/client'
import { prefetchNotifications, dehydrateState } from '@/lib/react-query/prefetch'
import { NotificationsClient } from './NotificationsClient'

export default async function NotificationsPage() {
  const member = await getCurrentMember()
  if (!member) redirect('/login')

  const queryClient = getQueryClient()
  await prefetchNotifications(queryClient, member.id)

  return (
    <HydrationBoundary state={dehydrateState(queryClient)}>
      <NotificationsClient />
    </HydrationBoundary>
  )
}
