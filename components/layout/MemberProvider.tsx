'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { useMeQuery } from '@/hooks/queries/use-me'
import type { CurrentMember } from '@/modules/auth/actions'

const MemberContext = createContext<CurrentMember | null>(null)

export function MemberProvider({ children }: { children: ReactNode }) {
  const { data: member } = useMeQuery()
  return (
    <MemberContext.Provider value={member ?? null}>
      {children}
    </MemberContext.Provider>
  )
}

export function useMember() {
  return useContext(MemberContext)
}
