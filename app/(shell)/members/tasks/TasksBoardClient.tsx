'use client'
import { useMemo } from 'react'
import { Card } from '@/components/ui/Card'
import { StatusBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/Misc'
import { formatDate, isOverdue } from '@/lib/utils'
import { useMemberTasksInfiniteQuery } from '@/hooks/queries/use-member-tasks'
import { LoadMore } from '@/components/ui/LoadMore'
import { useUpdateTaskStatusMutation } from '@/hooks/mutations/use-task-mutations'

interface Task {
  id: string
  title: string
  description: string | null
  status: string
  due_date: string | null
  members?: { full_name_en: string | null } | null
  campaigns?: { title_en: string } | null
}

interface TasksBoardClientProps {
  mineOnly: boolean
  canAssign: boolean
}

const STATUS_OPTIONS = ['pending', 'in_progress', 'completed'] as const

export default function TasksBoardClient({ mineOnly, canAssign }: TasksBoardClientProps) {
  const {
    tasks,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    total,
    loaded,
  } = useMemberTasksInfiniteQuery(mineOnly)
  const { mutate, isPending } = useUpdateTaskStatusMutation(mineOnly)
  const displayTasks = tasks as Task[]

  const handleStatusChange = (taskId: string, status: typeof STATUS_OPTIONS[number]) => {
    mutate({ taskId, status })
  }

  const sections = useMemo(() => {
    const pending = displayTasks.filter(t => t.status === 'pending' || t.status === 'overdue')
    const inProgress = displayTasks.filter(t => t.status === 'in_progress')
    const completed = displayTasks.filter(t => t.status === 'completed')
    return [
      { label: 'Pending', tasks: pending, color: 'text-yellow-600', dot: 'bg-yellow-400' },
      { label: 'In Progress', tasks: inProgress, color: 'text-purple-600', dot: 'bg-purple-400' },
      { label: 'Completed', tasks: completed, color: 'text-green-600', dot: 'bg-green-400' },
    ]
  }, [displayTasks])

  if (isLoading) {
    return (
      <div className="space-y-3 animate-pulse">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-gray-100 rounded-2xl" />
        ))}
      </div>
    )
  }

  if (displayTasks.length === 0) {
    return (
      <EmptyState
        title="No tasks assigned"
        description={canAssign ? 'Assign tasks to members from the button above.' : 'Tasks assigned to you will appear here.'}
        icon={<span className="text-5xl">✅</span>}
      />
    )
  }

  return (
    <div className="space-y-5">
      {sections.map(section => section.tasks.length > 0 && (
        <div key={section.label}>
          <div className="flex items-center gap-2 mb-3">
            <span className={`w-2 h-2 rounded-full ${section.dot}`} />
            <h2 className={`text-sm font-semibold ${section.color}`}>{section.label}</h2>
            <span className="text-xs text-gray-400">({section.tasks.length})</span>
          </div>
          <div className="space-y-2">
            {section.tasks.map(task => (
              <Card key={task.id}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{task.title}</p>
                    {task.description && (
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{task.description}</p>
                    )}
                    {task.campaigns && (
                      <p className="text-xs text-brand-green/70 mt-1">📋 {task.campaigns.title_en}</p>
                    )}
                    {task.due_date && (
                      <p className={`text-xs mt-1 ${isOverdue(task.due_date) && task.status !== 'completed' ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                        {isOverdue(task.due_date) && task.status !== 'completed' ? '⚠️ Overdue: ' : 'Due: '}
                        {formatDate(task.due_date)}
                      </p>
                    )}
                  </div>
                  <StatusBadge status={task.status} />
                </div>

                {task.status !== 'completed' && (
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
                    {task.status === 'pending' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(task.id, 'in_progress')}
                        disabled={isPending}
                        className="flex-1"
                      >
                        Start
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(task.id, 'completed')}
                      disabled={isPending}
                      className="flex-1"
                    >
                      Mark Done
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      ))}

      <LoadMore
        hasMore={!!hasNextPage}
        isLoading={isFetchingNextPage}
        onClick={() => fetchNextPage()}
        loaded={loaded}
        total={total}
      />
    </div>
  )
}
