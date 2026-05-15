import { SkeletonCard, Skeleton } from '@/components/ui/Misc'

export default function Loading() {
  return (
    <div className="page-content px-4 pb-6">
      <div className="flex items-center justify-between pt-5 pb-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-6 w-48" />
        </div>
        <Skeleton className="h-10 w-10 rounded-full" />
      </div>
      <Skeleton className="h-16 rounded-2xl mb-5" />
      <div className="grid grid-cols-2 gap-3 mb-5">
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
      <SkeletonCard />
    </div>
  )
}
