import { cn } from '@/lib/utils'
import { ROLES } from '@/lib/auth/roles'
import type { Role } from '@/lib/supabase/types'

interface BadgeProps {
  label: string
  color?: string
  className?: string
}

export function Badge({ label, color = 'bg-gray-100 text-gray-700', className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', color, className)}>
      {label}
    </span>
  )
}

export function RoleBadge({ role, lang = 'en' }: { role: Role; lang?: 'en' | 'ur' }) {
  const config = ROLES[role]
  return (
    <Badge
      label={lang === 'ur' ? config.label_ur : config.label_en}
      color={config.color}
    />
  )
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
    cancelled: 'bg-red-100 text-red-700',
    closed: 'bg-gray-100 text-gray-500',
    pending: 'bg-yellow-100 text-yellow-700',
    in_progress: 'bg-purple-100 text-purple-700',
    overdue: 'bg-red-100 text-red-700',
  }
  return (
    <Badge
      label={status.replace('_', ' ')}
      color={styles[status] ?? 'bg-gray-100 text-gray-700'}
    />
  )
}
