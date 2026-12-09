import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import ary from '../locales/ary.js'
import en from '../locales/en.js'
import fr from '../locales/fr.js'

export const LANGS = { ary: { label: 'الدارجة', dir: 'rtl', locale: 'ar-MA' }, fr: { label: 'Français', dir: 'ltr', locale: 'fr-FR' }, en: { label: 'English', dir: 'ltr', locale: 'en-GB' } }
const dictionaries = { ary, fr, en }
const I18nContext = createContext(null)
export const useI18n = () => useContext(I18nContext)

const stored = () => {
  try {
    const saved = localStorage.getItem('vrm_lang')
    if (saved in LANGS) return saved
  } catch { /* stockage indisponible */ }
  const preferred = navigator.language?.slice(0, 2)
  return preferred === 'fr' || preferred === 'en' ? preferred : 'ary'
}

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(stored)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = LANGS[lang].dir
    try { localStorage.setItem('vrm_lang', lang) } catch { /* tant pis */ }
  }, [lang])

  const value = useMemo(() => {
    const t = (key, vars = {}) => {
      const text = dictionaries[lang][key] ?? dictionaries.fr[key] ?? key
      return text.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '')
    }
    // champ traduit venant de la base : title_ary, title_fr, title_en
    const field = (row, name) => row?.[`${name}_${lang}`] || row?.[`${name}_fr`] || ''
    // texte simple ou { ary, fr, en }
    const pick = (value) => (typeof value === 'string' ? value : value?.[lang] ?? value?.fr ?? '')
    // « ar-MA-u-nu-latn » : chiffres 0-9, comme au Maroc
    const locale = lang === 'ary' ? 'ar-MA-u-nu-latn' : LANGS[lang].locale
    const number = (n) => new Intl.NumberFormat(locale).format(n)
    const compact = (n) => new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n)
    const date = (d) => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(d))
    return { lang, setLang, t, field, pick, number, compact, date }
  }, [lang])

  return <I18nContext value={value}>{children}</I18nContext>
}
