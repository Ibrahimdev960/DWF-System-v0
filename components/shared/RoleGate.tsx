'use client'
import { hasPermission } from '@/lib/auth/roles'
import type { Role } from '@/lib/supabase/types'
import { useLang } from '@/components/shared/LangProvider'

interface RoleGateProps {
  role: Role
  allow: Role[]
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function RoleGate({ role, allow, children, fallback = null }: RoleGateProps) {
  if (!allow.includes(role)) return <>{fallback}</>
  return <>{children}</>
}

export function LanguageToggle() {
  const { lang, setLang } = useLang()
  return (
    <button
      onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
    >
      {lang === 'en' ? 'اردو' : 'English'}
    </button>
  )
}
