'use client'

import { useInfiniteQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/react-query/keys'
import { apiGet } from '@/lib/react-query/fetch'
import { DEFAULT_PAGE_SIZE, type PaginatedResult } from '@/lib/api/pagination'
import type { MemberTaskRow } from '@/lib/data/member-tasks'
import { flattenPages, pageMeta } from '@/lib/react-query/infinite'

export function useMemberTasksInfiniteQuery(mineOnly: boolean) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.memberTasks.list(mineOnly),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      apiGet<PaginatedResult<MemberTaskRow>>(
        `/api/member-tasks?mine=${mineOnly ? '1' : '0'}&limit=${DEFAULT_PAGE_SIZE}&offset=${pageParam}`
      ),
    getNextPageParam: (last) =>
      last.hasMore ? last.offset + last.limit : undefined,
  })

  const tasks = flattenPages(query.data?.pages)
  const meta = pageMeta(query.data?.pages)

  return { ...query, tasks, ...meta }
}

/** @deprecated Use useMemberTasksInfiniteQuery */
export function useMemberTasksQuery(mineOnly: boolean) {
  const { tasks, isLoading, isFetching, isError, error } = useMemberTasksInfiniteQuery(mineOnly)
  return { data: tasks, isLoading, isFetching, isError, error }
}
