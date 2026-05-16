import type { RegionScope } from '@/lib/auth/region-scope'

export function RegionScopeBanner({ scope }: { scope: RegionScope }) {
  if (!scope.isScoped || !scope.regionName) return null

  return (
    <div className="mb-4 px-3 py-2.5 bg-red-50 border border-red-100 rounded-xl">
      <p className="text-xs text-red-800">
        <span className="font-semibold">Regional view:</span> showing data for{' '}
        <span className="font-bold">{scope.regionName}</span> only
      </p>
    </div>
  )
}
