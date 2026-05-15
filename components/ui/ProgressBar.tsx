import { cn } from '@/lib/utils'
import { progressPercent, formatPKR } from '@/lib/utils'

interface ProgressBarProps {
  label: string
  current: number
  target: number
  color?: string
  formatValue?: (v: number) => string
  className?: string
}

export function ProgressBar({ label, current, target, color = 'bg-brand-green', formatValue, className }: ProgressBarProps) {
  const pct = progressPercent(current, target)
  const fmt = formatValue ?? ((v: number) => v.toString())
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex justify-between items-center text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="font-semibold text-gray-800">{fmt(current)} <span className="text-gray-400 font-normal">/ {fmt(target)}</span></span>
      </div>
      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', color)}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="text-right text-xs text-gray-400">{pct}%</div>
    </div>
  )
}

export function CampaignProgress({
  collectedPkr,
  targetPkr,
  familiesHelped,
  targetFamilies,
}: {
  collectedPkr: number
  targetPkr: number
  familiesHelped: number
  targetFamilies: number
}) {
  return (
    <div className="space-y-4">
      <ProgressBar
        label="Funds collected"
        current={collectedPkr}
        target={targetPkr}
        color="bg-brand-green"
        formatValue={formatPKR}
      />
      <ProgressBar
        label="Families helped"
        current={familiesHelped}
        target={targetFamilies}
        color="bg-blue-400"
        formatValue={(v) => `${v} families`}
      />
    </div>
  )
}
