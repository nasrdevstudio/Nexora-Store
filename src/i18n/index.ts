import { DEFAULT_LOCALE, Locale } from "./config"
import { en, Dictionary } from "./dictionaries/en"
import { ar } from "./dictionaries/ar"

export type { Dictionary }

const dictionaries: Record<Locale, Dictionary> = {
  en,
  ar,
}

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return dictionaries[locale] || dictionaries.en
}

/**
 * Safely resolves dot-delimited translation paths and flags missing keys during dev.
 */
export function getTranslation(locale: Locale, dotPath: string): string {
  const dict = getDictionary(locale)
  const segments = dotPath.split(".")
  let current: unknown = dict
  for (const segment of segments) {
    if (current && typeof current === "object" && segment in current) {
      current = (current as Record<string, unknown>)[segment]
    } else {
      current = undefined
      break
    }
  }

  if (typeof current === "string") {
    return current
  }

  if (process.env.NODE_ENV !== "production") {
    console.warn(`[NEXORA i18n] Missing translation key "${dotPath}" for locale "${locale}"`)
  }

  // Fallback to English if missing in non-default locale
  let fallback: unknown = en
  for (const segment of segments) {
    if (fallback && typeof fallback === "object" && segment in fallback) {
      fallback = (fallback as Record<string, unknown>)[segment]
    } else {
      fallback = undefined
      break
    }
  }
  return typeof fallback === "string" ? fallback : dotPath
}
