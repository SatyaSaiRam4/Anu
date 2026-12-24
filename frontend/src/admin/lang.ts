import { createContext, useContext } from 'react'

export type EditLang = 'en' | 'te'
export const EditLangCtx = createContext<{ lang: EditLang; setLang: (l: EditLang) => void }>({ lang: 'en', setLang: () => undefined })

/** The language the admin is currently typing in (header switch). */
export function useEditLang() {
  return useContext(EditLangCtx)
}
