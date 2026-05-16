'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateTaskStatus } from '@/modules/members/actions'
import { queryKeys } from '@/lib/react-query/keys'
import type { MemberTaskRow } from '@/lib/data/member-tasks'

type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'overdue'

export function useUpdateTaskStatusMutation(mineOnly: boolean) {
  const queryClient = useQueryClient()
  const queryKey = queryKeys.memberTasks.list(mineOnly)

  return useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      updateTaskStatus(taskId, status),
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<MemberTaskRow[]>(queryKey)
      queryClient.setQueryData<MemberTaskRow[]>(queryKey, old =>
        (old ?? []).map(t => (t.id === taskId ? { ...t, status } : t))
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous)
      }
    },
    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.memberTasks.list(mineOnly) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.memberTasks.list(!mineOnly) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard }),
      ])
    },
  })
}
