import type { Metadata } from "next"
import { headers } from "next/headers"
import { getAllowedAppOrigin } from "@/lib/env"
import {
  DEFAULT_LOCALE,
  getAlternateUrls,
  getLocaleDirection,
  isSupportedLocale,
  Locale,
  LOCALE_HEADER_NAME,
  PATHNAME_HEADER_NAME,
} from "./config"
import { Dictionary, getDictionary } from "./index"

export async function getServerLocale(): Promise<Locale> {
  const headerList = await headers()
  const headerLocale = headerList.get(LOCALE_HEADER_NAME)
  if (isSupportedLocale(headerLocale)) {
    return headerLocale
  }
  return DEFAULT_LOCALE
}

export async function getServerPathname(): Promise<string> {
  const headerList = await headers()
  return headerList.get(PATHNAME_HEADER_NAME) || "/"
}

export async function getServerTranslations(): Promise<{
  locale: Locale
  dir: "ltr" | "rtl"
  isRTL: boolean
  dict: Dictionary
  pathname: string
}> {
  const [locale, pathname] = await Promise.all([
    getServerLocale(),
    getServerPathname(),
  ])
  const dir = getLocaleDirection(locale)
  return {
    locale,
    dir,
    isRTL: dir === "rtl",
    dict: getDictionary(locale),
    pathname,
  }
}

export async function buildPageMetadata(options: {
  path: string
  title: string
  description: string
  locale?: Locale
}): Promise<Metadata> {
  const headerList = await headers()
  const locale = options.locale ?? (await getServerLocale())
  const origin = getAllowedAppOrigin(headerList)
  const cleanBasePath = options.path.startsWith("/")
    ? options.path
    : `/${options.path}`
  const localizedPath =
    locale === "ar"
      ? cleanBasePath === "/"
        ? "/ar"
        : `/ar${cleanBasePath}`
      : cleanBasePath
  const alternates = getAlternateUrls(localizedPath, origin)

  return {
    title: options.title,
    description: options.description,
    alternates: {
      canonical: alternates.canonical,
      languages: {
        en: alternates.en,
        "ar-EG": alternates.ar,
        "x-default": alternates.xDefault,
      },
    },
    openGraph: {
      title: options.title,
      description: options.description,
      locale: locale === "ar" ? "ar_EG" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_EG"],
    },
  }
}
