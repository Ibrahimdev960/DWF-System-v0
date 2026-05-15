import { cn } from '@/lib/utils'

interface StatCardProps {
  label: string
  value: string | number
  icon?: React.ReactNode
  color?: string
  sub?: string
  className?: string
}

export function StatCard({ label, value, icon, color = 'text-brand-green', sub, className }: StatCardProps) {
  return (
    <div className={cn('bg-white rounded-2xl border border-gray-100 p-4 shadow-sm', className)}>
      {icon && (
        <div className={cn('mb-2', color)}>{icon}</div>
      )}
      <div className={cn('text-2xl font-bold tracking-tight', color)}>{value}</div>
      <div className="text-sm text-gray-500 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  )
}
