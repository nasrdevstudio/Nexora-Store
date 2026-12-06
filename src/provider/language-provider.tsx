"use client"

import React, { createContext, useCallback, useContext, useEffect, useMemo } from "react"
import { usePathname } from "next/navigation"
import {
  DEFAULT_LOCALE,
  getLocaleDirection,
  getLocaleFromPathname,
  Locale,
  LOCALE_COOKIE_NAME,
  localizePath,
} from "@/i18n/config"
import { Dictionary, getDictionary } from "@/i18n"

interface LanguageContextValue {
  locale: Locale
  dir: "ltr" | "rtl"
  isRTL: boolean
  dict: Dictionary
  switchLocale: (nextLocale?: Locale) => void
  localizeHref: (href: string) => string
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_LOCALE,
  dir: "ltr",
  isRTL: false,
  dict: getDictionary(DEFAULT_LOCALE),
  switchLocale: () => {},
  localizeHref: (href) => href,
})

export function LanguageProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale
  children: React.ReactNode
}) {
  const pathname = usePathname() || "/"

  const locale: Locale = pathname ? getLocaleFromPathname(pathname) : initialLocale
  const dir = getLocaleDirection(locale)
  const isRTL = dir === "rtl"
  const dict = useMemo(() => getDictionary(locale), [locale])

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
    try {
      document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=31536000; samesite=lax`
    } catch {
      // Ignore cookie write failure in restricted contexts
    }
  }, [locale, dir])

  const localizeHref = useCallback(
    (href: string) => localizePath(href, locale),
    [locale]
  )

  const switchLocale = useCallback(
    (explicitTarget?: Locale) => {
      const targetLocale: Locale =
        explicitTarget || (locale === "ar" ? "en" : "ar")
      if (targetLocale === locale) return

      const search =
        typeof window !== "undefined" ? window.location.search : ""
      const hash = typeof window !== "undefined" ? window.location.hash : ""
      const targetPath = localizePath(pathname, targetLocale)
      const destination = `${targetPath}${search}${hash}`

      try {
        document.cookie = `${LOCALE_COOKIE_NAME}=${targetLocale}; path=/; max-age=31536000; samesite=lax`
      } catch {
        // Ignore cookie write failure
      }

      // Full document navigation guarantees middleware rewrites, SSR Server Components,
      // <html lang/dir>, <title>/hreflang metadata, and RSC cache stay 100% in sync.
      if (typeof window !== "undefined") {
        window.location.assign(destination)
      }
    },
    [locale, pathname]
  )

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      dir,
      isRTL,
      dict,
      switchLocale,
      localizeHref,
    }),
    [locale, dir, isRTL, dict, switchLocale, localizeHref]
  )

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
