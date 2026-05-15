import { getTasks } from '@/modules/members/actions'
import { getCurrentMember } from '@/modules/auth/actions'
import { TopBar } from '@/components/shared/TopBar'
import { hasPermission } from '@/lib/auth/roles'
import TasksBoardClient from './TasksBoardClient'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'

export default async function TasksPage() {
  const member = await getCurrentMember()
  if (!member) return null

  const isLeader = hasPermission(member.role, 'tasks:assign')
  const tasks = await getTasks(!isLeader) // leaders see all, members see own

  return (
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
          {isLeader ? `All tasks — ${tasks.length} total` : 'Your assigned tasks'}
        </p>
      </div>
      <TasksBoardClient tasks={tasks as any} canAssign={isLeader} />
    </div>
  )
}
