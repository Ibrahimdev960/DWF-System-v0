import { SkeletonCard, Skeleton } from '@/components/ui/Misc'

export default function Loading() {
  return (
    <div className="page-content px-4 pb-6">
      <div className="flex items-center justify-between pt-5 pb-4">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-8 w-16 rounded-xl" />
      </div>
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    </div>
  )
}
