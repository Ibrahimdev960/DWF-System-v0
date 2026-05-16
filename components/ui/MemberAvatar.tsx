import { cn } from '@/lib/utils'

const SIZE_CLASSES = {
  sm: 'w-9 h-9 text-sm',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-xl',
  xl: 'w-20 h-20 text-3xl',
} as const

type MemberAvatarProps = {
  name?: string | null
  size?: keyof typeof SIZE_CLASSES
  className?: string
}

/** Member initial badge — light mint theme (matches profile / signup). */
export function MemberAvatar({ name, size = 'sm', className }: MemberAvatarProps) {
  const initial = (name ?? 'M').charAt(0).toUpperCase()

  return (
    <div
      className={cn(
        'rounded-full bg-brand-green/20 border border-brand-green/30',
        'flex items-center justify-center text-brand-green font-bold flex-shrink-0 shadow-sm',
        SIZE_CLASSES[size],
        className
      )}
      aria-hidden
    >
      {initial}
    </div>
  )
}
