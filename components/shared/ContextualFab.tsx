'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { hasPermission } from '@/lib/auth/roles'
import type { Role } from '@/lib/supabase/types'
type FabAction = {
  listPath: string
  href: string
  permission: 'campaigns:write' | 'cases:write' | 'funds:add_donation' | 'tasks:assign'
  label: string
}

const FAB_ACTIONS: FabAction[] = [
  { listPath: '/campaigns', href: '/campaigns/new', permission: 'campaigns:write', label: 'Add campaign' },
  { listPath: '/cases', href: '/cases/new', permission: 'cases:write', label: 'Add case' },
  { listPath: '/donations', href: '/donations/new', permission: 'funds:add_donation', label: 'Add donation' },
  { listPath: '/members/tasks', href: '/members/tasks/new', permission: 'tasks:assign', label: 'Assign task' },
]

interface ContextualFabProps {
  role: Role
}

export function ContextualFab({ role }: ContextualFabProps) {
  const pathname = usePathname()

  const action = FAB_ACTIONS.find(
    ({ listPath, permission }) =>
      pathname === listPath && hasPermission(role, permission)
  )

  if (!action) return null

  return (
    <div className="fixed bottom-[4.25rem] left-1/2 -translate-x-1/2 w-full max-w-mobile z-50 pointer-events-none px-5 flex justify-end">
      <Link
        href={action.href}
        aria-label={action.label}
        className="pointer-events-auto w-14 h-14 rounded-full bg-brand-green text-brand-dark shadow-lg flex items-center justify-center hover:opacity-90 active:scale-95 transition-transform"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </Link>
    </div>
  )
}
