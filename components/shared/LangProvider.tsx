'use client'
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import { labels } from '@/lib/i18n'

interface LangContextType {
  lang: Lang
  setLang: (lang: Lang) => void
  t: typeof labels.en
}

const LangContext = createContext<LangContextType>({
  lang: 'en',
  setLang: () => {},
  t: labels.en,
})

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')

  useEffect(() => {
    const stored = localStorage.getItem('dwf-lang') as Lang | null
    if (stored) setLangState(stored)
  }, [])

  const setLang = (l: Lang) => {
    setLangState(l)
    localStorage.setItem('dwf-lang', l)
    document.documentElement.dir = l === 'ur' ? 'rtl' : 'ltr'
    document.documentElement.lang = l
  }

  return (
    <LangContext.Provider value={{ lang, setLang, t: labels[lang] as typeof labels.en }}>
      {children}
    </LangContext.Provider>
  )
}

export const useLang = () => useContext(LangContext)
