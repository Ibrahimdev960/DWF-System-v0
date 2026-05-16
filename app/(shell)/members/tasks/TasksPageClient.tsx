'use client'

import { useMember } from '@/components/layout/MemberProvider'
import { TopBar } from '@/components/shared/TopBar'
import { hasPermission } from '@/lib/auth/roles'
import TasksBoardClient from './TasksBoardClient'

export default function TasksPageClient() {
  const member = useMember()
  if (!member) {
    return (
      <div className="page-content px-4 pb-6 animate-pulse">
        <div className="h-14 bg-gray-100 rounded-xl mb-4" />
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  const isLeader = hasPermission(member.role, 'tasks:assign')
  const mineOnly = !isLeader

  return (
    <div className="page-content px-4 pb-6">
      <TopBar title="My Tasks" showBack={false} />
      <div className="pt-2 pb-4">
        <p className="text-sm text-gray-500">
          {isLeader ? 'All tasks' : 'Your assigned tasks'}
        </p>
      </div>
      <TasksBoardClient mineOnly={mineOnly} canAssign={isLeader} />
    </div>
  )
}
