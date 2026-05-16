'use client'

import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/react-query/keys'
import { apiGet } from '@/lib/react-query/fetch'
import type { MemberTaskRow } from '@/lib/data/member-tasks'

export function useMemberTasksQuery(mineOnly: boolean) {
  return useQuery({
    queryKey: queryKeys.memberTasks.list(mineOnly),
    queryFn: () =>
      apiGet<MemberTaskRow[]>(`/api/member-tasks?mine=${mineOnly ? '1' : '0'}`),
    staleTime: 20 * 1000,
  })
}
