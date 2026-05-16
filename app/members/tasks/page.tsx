import { HydrationBoundary } from '@tanstack/react-query'
import { getCurrentMember } from '@/modules/auth/actions'
import { TopBar } from '@/components/shared/TopBar'
import { hasPermission } from '@/lib/auth/roles'
import TasksBoardClient from './TasksBoardClient'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { getQueryClient } from '@/lib/react-query/client'
import { prefetchMemberTasks, dehydrateState } from '@/lib/react-query/prefetch'

export default async function TasksPage() {
  const member = await getCurrentMember()
  if (!member) return null

  const isLeader = hasPermission(member.role, 'tasks:assign')
  const mineOnly = !isLeader

  const queryClient = getQueryClient()
  await prefetchMemberTasks(queryClient, member, mineOnly)

  return (
    <HydrationBoundary state={dehydrateState(queryClient)}>
      <div className="page-content px-4 pb-6">
        <TopBar
          title="Task Board"
          backHref="/members"
          actions={
            isLeader ? (
              <Link href="/members/tasks/new">
                <Button size="sm">+ Assign</Button>
              </Link>
            ) : undefined
          }
        />
        <div className="pt-2 pb-4">
          <p className="text-sm text-gray-500">
            {isLeader ? 'All tasks' : 'Your assigned tasks'}
          </p>
        </div>
        <TasksBoardClient mineOnly={mineOnly} canAssign={isLeader} />
      </div>
    </HydrationBoundary>
  )
}
