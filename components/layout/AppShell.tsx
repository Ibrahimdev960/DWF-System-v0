'use client'

import { BottomNav } from '@/components/shared/BottomNav'
import { ContextualFab } from '@/components/shared/ContextualFab'
import { MemberProvider, useMember } from '@/components/layout/MemberProvider'

function ShellChrome({ children }: { children: React.ReactNode }) {
  const member = useMember()
  if (!member) return <>{children}</>

  return (
    <>
      {children}
      <ContextualFab role={member.role} />
      <BottomNav role={member.role} />
    </>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <MemberProvider>
      <ShellChrome>{children}</ShellChrome>
    </MemberProvider>
  )
}
