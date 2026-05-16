'use client'

import { Button } from '@/components/ui/Button'

interface LoadMoreProps {
  hasMore: boolean
  isLoading: boolean
  onClick: () => void
  loaded: number
  total: number
}

export function LoadMore({ hasMore, isLoading, onClick, loaded, total }: LoadMoreProps) {
  if (total === 0) return null

  return (
    <div className="pt-4 pb-2 flex flex-col items-center gap-2">
      <p className="text-xs text-gray-400">
        Showing {loaded} of {total}
      </p>
      {hasMore && (
        <Button variant="outline" size="sm" onClick={onClick} disabled={isLoading}>
          {isLoading ? 'Loading…' : 'Load more'}
        </Button>
      )}
    </div>
  )
}
