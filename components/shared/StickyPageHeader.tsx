import { cn } from '@/lib/utils'

type StickyPageHeaderProps = {
  children: React.ReactNode
  className?: string
}

/** Stays pinned at top while scrolling — for tab pages without TopBar (home, campaigns). */
export function StickyPageHeader({ children, className }: StickyPageHeaderProps) {
  return (
    <div
      className={cn(
        'sticky top-0 z-30 -mx-4 px-4 pt-3 pb-3 mb-1',
        'bg-gray-50/95 backdrop-blur-sm border-b border-gray-100',
        className
      )}
    >
      {children}
    </div>
  )
}
