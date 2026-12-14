import { createContext, useContext, useEffect } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import en from '../i18n/en.json'
import ar from '../i18n/ar.json'

const LanguageContext = createContext(null)
const dict = { en, ar }

export function LanguageProvider({ children }) {
  const [lang, setLang] = useLocalStorage('lang', 'en')
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  const t = (key) => dict[lang]?.[key] || dict.en?.[key] || key
  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>
}
export const useLanguage = () => useContext(LanguageContext)
export const useTranslation = () => {
  const { t } = useLanguage()
  return { t }
}

