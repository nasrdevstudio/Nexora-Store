export type Locale = "en" | "ar"

export const DEFAULT_LOCALE: Locale = "en"
export const SUPPORTED_LOCALES = ["en", "ar"] as const
export const LOCALE_COOKIE_NAME = "nexora_locale"
export const LOCALE_HEADER_NAME = "x-nexora-locale"
export const PATHNAME_HEADER_NAME = "x-nexora-pathname"

export function isSupportedLocale(value: string | null | undefined): value is Locale {
  return value === "en" || value === "ar"
}

export function getLocaleDirection(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr"
}

export function isRtlLocale(locale: Locale): boolean {
  return locale === "ar"
}

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/"
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`
  const trimmed = clean.replace(/\/+$/, "")
  return trimmed || "/"
}

export function getLocaleFromPathname(pathname: string): Locale {
  const normalized = normalizePathname(pathname)
  if (normalized === "/ar" || normalized.startsWith("/ar/")) {
    return "ar"
  }
  return "en"
}

export function stripLocalePrefix(pathname: string): string {
  const normalized = normalizePathname(pathname)
  if (normalized === "/ar") return "/"
  if (normalized.startsWith("/ar/")) {
    return normalized.slice(3) || "/"
  }
  return normalized
}

/**
 * Converts an internal href to the target locale path while preserving query/hash
 * and leaving external URLs, mailto, hash-only links, and /api routes untouched.
 */
export function localizePath(href: string, locale: Locale): string {
  if (!href) return locale === "ar" ? "/ar" : "/"

  const trimmed = href.trim()
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:") ||
    trimmed.startsWith("#") ||
    trimmed.startsWith("/api/")
  ) {
    return trimmed
  }

  const match = trimmed.match(/^([^?#]*)(.*)$/)
  const rawPath = match?.[1] || "/"
  const suffix = match?.[2] || ""

  const basePath = stripLocalePrefix(rawPath)
  const localizedBase =
    locale === "ar" ? (basePath === "/" ? "/ar" : `/ar${basePath}`) : basePath

  return `${localizedBase}${suffix}`
}

export function getAlternateUrls(
  pathname: string,
  origin = "http://localhost:3000"
): {
  canonical: string
  en: string
  ar: string
  xDefault: string
} {
  const cleanOrigin = origin.replace(/\/+$/, "")
  const currentLocale = getLocaleFromPathname(pathname)
  const basePath = stripLocalePrefix(pathname)

  const enPath = basePath === "/" ? "/" : basePath
  const arPath = basePath === "/" ? "/ar" : `/ar${basePath}`

  const enUrl = `${cleanOrigin}${enPath}`
  const arUrl = `${cleanOrigin}${arPath}`

  return {
    canonical: currentLocale === "ar" ? arUrl : enUrl,
    en: enUrl,
    ar: arUrl,
    xDefault: enUrl,
  }
}

const EGYPTIAN_CATEGORY_LABELS: Record<string, string> = {
  "men's fashion": "أزياء رجالي",
  "mens fashion": "أزياء رجالي",
  "women's fashion": "أزياء حريمي",
  "womens fashion": "أزياء حريمي",
  electronics: "إلكترونيات",
  mobiles: "موبايلات",
  music: "موسيقى",
  supermarket: "سوبر ماركت",
  "baby & toys": "أطفال وألعاب",
  home: "المنزل",
  books: "كتب",
  "beauty & health": "جمال وعناية",
}

export function translateCategoryName(
  name: string | undefined,
  locale: Locale
): string {
  if (!name) return locale === "ar" ? "الأقسام" : "Catalog"
  if (locale === "en") return name
  const key = name.trim().toLowerCase()
  return EGYPTIAN_CATEGORY_LABELS[key] || name
}

export function formatLocalizedPrice(amount: number, locale: Locale): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  const hasFraction = Math.abs(safeAmount % 1) > 0.001
  const formatted = safeAmount.toLocaleString("en-US", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  })
  return locale === "ar" ? `${formatted} ج.م` : `EGP ${formatted}`
}

export function formatLocalizedDate(
  dateString: string,
  locale: Locale,
  monthStyle: "short" | "long" = "short"
): string {
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", {
    year: "numeric",
    month: monthStyle,
    day: "numeric",
  })
}

export function pickPluralForm(
  count: number,
  singular: string,
  plural: string,
  locale: Locale
): string {
  if (locale === "ar") {
    const abs = Math.abs(count)
    return abs >= 3 && abs <= 10 ? plural : singular
  }
  return count === 1 ? singular : plural
}
