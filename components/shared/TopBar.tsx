'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

interface TopBarProps {
  title: string
  backHref?: string
  showBack?: boolean
  actions?: React.ReactNode
  className?: string
  transparent?: boolean
}

export function TopBar({ title, backHref, showBack = true, actions, className, transparent }: TopBarProps) {
  const router = useRouter()
  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-mobile z-30 flex items-center h-14 px-4 gap-3',
          transparent ? 'bg-transparent' : 'bg-white border-b border-gray-100',
          className
        )}
      >
        {showBack ? (
          backHref ? (
            <Link href={backHref} className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 transition-colors">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
          ) : (
            <button onClick={() => router.back()} className="flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100 transition-colors">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
          )
        ) : (
          <div className="w-8" />
        )}
        <h1 className="flex-1 text-base font-semibold text-gray-900 truncate">{title}</h1>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </header>
      <div className="h-14 shrink-0" aria-hidden />
    </>
  )
}
