'use client'

import { queryKeys } from '@/lib/react-query/keys'
import { usePaginatedApiQuery, flattenPages, pageMeta } from '@/lib/react-query/infinite'
import type { MemberListRow } from '@/lib/data/members'

export type { MemberListRow }

export function useMembersInfiniteQuery(enabled = true) {
  const query = usePaginatedApiQuery<MemberListRow>({
    queryKey: queryKeys.members.approved,
    path: '/api/members',
    enabled,
  })

  const members = flattenPages(query.data?.pages)
  const meta = pageMeta(query.data?.pages)

  return { ...query, members, ...meta }
}
