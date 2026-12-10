import { createContext, useContext, useState, useEffect } from 'react'
import en from '../i18n/en.json'
import ar from '../i18n/ar.json'

const LanguageContext = createContext(null)
const dict = { en, ar }

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'en')
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('lang', lang)
  }, [lang])
  const t = (key) => dict[lang]?.[key] || dict.en?.[key] || key
  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>
}
export const useLanguage = () => useContext(LanguageContext)
export const useTranslation = () => {
  const { t } = useLanguage()
  return { t }
}

