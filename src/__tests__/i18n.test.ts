import { describe, expect, it } from "vitest"
import {
  formatLocalizedPrice,
  getAlternateUrls,
  getLocaleFromPathname,
  localizePath,
  pickPluralForm,
  stripLocalePrefix,
  translateCategoryName,
} from "@/i18n/config"
import { en } from "@/i18n/dictionaries/en"
import { ar } from "@/i18n/dictionaries/ar"
import {
  ARABIC_PRODUCT_COPY,
  localizeBrandName,
  localizeProductDescription,
  localizeProductTitle,
  localizeSubcategoryName,
  matchesLocalizedProductQuery,
} from "@/i18n/catalog-localization"
import { localizeServerMessage } from "@/i18n/server-messages"

function collectLeafEntries(
  obj: unknown,
  prefix = ""
): Array<{ path: string; value: string }> {
  if (typeof obj === "string") {
    return [{ path: prefix, value: obj }]
  }
  if (Array.isArray(obj)) {
    return obj.flatMap((item, index) =>
      collectLeafEntries(item, `${prefix}[${index}]`)
    )
  }
  if (obj && typeof obj === "object") {
    return Object.entries(obj).flatMap(([key, val]) =>
      collectLeafEntries(val, prefix ? `${prefix}.${key}` : key)
    )
  }
  return []
}

function assertKeyParity(a: unknown, b: unknown, path = "root") {
  if (typeof a === "string" || typeof b === "string") {
    expect(typeof a, `Expected string in EN at ${path}`).toBe("string")
    expect(typeof b, `Expected string in AR at ${path}`).toBe("string")
    expect((a as string).trim().length, `Empty EN string at ${path}`).toBeGreaterThan(0)
    expect((b as string).trim().length, `Empty AR string at ${path}`).toBeGreaterThan(0)
    return
  }

  if (Array.isArray(a) || Array.isArray(b)) {
    expect(Array.isArray(a) && Array.isArray(b), `Array mismatch at ${path}`).toBe(true)
    const arrA = a as unknown[]
    const arrB = b as unknown[]
    expect(arrB.length, `Array length mismatch at ${path}`).toBe(arrA.length)
    arrA.forEach((item, idx) => assertKeyParity(item, arrB[idx], `${path}[${idx}]`))
    return
  }

  expect(
    a !== null && typeof a === "object" && b !== null && typeof b === "object",
    `Object mismatch at ${path}`
  ).toBe(true)

  const keysA = Object.keys(a as Record<string, unknown>).sort()
  const keysB = Object.keys(b as Record<string, unknown>).sort()
  expect(keysB, `Key set mismatch at ${path}`).toEqual(keysA)

  for (const key of keysA) {
    assertKeyParity(
      (a as Record<string, unknown>)[key],
      (b as Record<string, unknown>)[key],
      `${path}.${key}`
    )
  }
}

describe("i18n Routing, Formatting & Dictionary Parity", () => {
  it("extracts locales and strips /ar prefixes cleanly", () => {
    expect(getLocaleFromPathname("/")).toBe("en")
    expect(getLocaleFromPathname("/products")).toBe("en")
    expect(getLocaleFromPathname("/ar")).toBe("ar")
    expect(getLocaleFromPathname("/ar/")).toBe("ar")
    expect(getLocaleFromPathname("/ar/products/123")).toBe("ar")

    expect(stripLocalePrefix("/ar")).toBe("/")
    expect(stripLocalePrefix("/ar/")).toBe("/")
    expect(stripLocalePrefix("/ar/products")).toBe("/products")
    expect(stripLocalePrefix("/products")).toBe("/products")
  })

  it("localizes internal paths accurately while preserving queries, hashes, and external URLs", () => {
    expect(localizePath("/", "en")).toBe("/")
    expect(localizePath("/", "ar")).toBe("/ar")
    expect(localizePath("/products", "ar")).toBe("/ar/products")
    expect(localizePath("/ar/products", "ar")).toBe("/ar/products")
    expect(localizePath("/ar/products", "en")).toBe("/products")
    expect(localizePath("/products?sale=1#top", "ar")).toBe("/ar/products?sale=1#top")
    expect(localizePath("/ar/products?sale=1#top", "en")).toBe("/products?sale=1#top")

    expect(localizePath("https://nasrdev.com/", "ar")).toBe("https://nasrdev.com/")
    expect(localizePath("mailto:care@nexora.eg", "ar")).toBe("mailto:care@nexora.eg")
    expect(localizePath("#standards", "ar")).toBe("#standards")
    expect(localizePath("/api/auth/session", "ar")).toBe("/api/auth/session")
  })

  it("builds accurate canonical and alternate hreflang URLs for EN and AR routes", () => {
    const enAlts = getAlternateUrls("/products", "https://nexora.example")
    expect(enAlts).toEqual({
      canonical: "https://nexora.example/products",
      en: "https://nexora.example/products",
      ar: "https://nexora.example/ar/products",
      xDefault: "https://nexora.example/products",
    })

    const arAlts = getAlternateUrls("/ar/products", "https://nexora.example")
    expect(arAlts).toEqual({
      canonical: "https://nexora.example/ar/products",
      en: "https://nexora.example/products",
      ar: "https://nexora.example/ar/products",
      xDefault: "https://nexora.example/products",
    })
  })

  it("translates known RouteMisr departments into natural Egyptian Arabic and formats prices", () => {
    expect(translateCategoryName("Men's Fashion", "ar")).toBe("أزياء رجالي")
    expect(translateCategoryName("Women's Fashion", "ar")).toBe("أزياء حريمي")
    expect(translateCategoryName("Electronics", "ar")).toBe("إلكترونيات")
    expect(translateCategoryName("Men's Fashion", "en")).toBe("Men's Fashion")

    expect(formatLocalizedPrice(1499, "en")).toBe("EGP 1,499")
    expect(formatLocalizedPrice(1499, "ar")).toBe("1,499 ج.م")
  })

  it("picks locale-aware singular/plural labels for English and Egyptian Arabic counts", () => {
    expect(pickPluralForm(1, "piece", "pieces", "en")).toBe("piece")
    expect(pickPluralForm(56, "piece", "pieces", "en")).toBe("pieces")

    expect(pickPluralForm(1, "قطعة", "قطع", "ar")).toBe("قطعة")
    expect(pickPluralForm(3, "قطعة", "قطع", "ar")).toBe("قطع")
    expect(pickPluralForm(10, "قطعة", "قطع", "ar")).toBe("قطع")
    expect(pickPluralForm(11, "قطعة", "قطع", "ar")).toBe("قطعة")
    expect(pickPluralForm(56, "قطعة", "قطع", "ar")).toBe("قطعة")
  })

  it("enforces 100% EN/AR dictionary key parity with zero empty strings or deprecated brand terms", () => {
    assertKeyParity(en, ar)

    const allLeaves = [...collectLeafEntries(en, "en"), ...collectLeafEntries(ar, "ar")]
    for (const entry of allLeaves) {
      expect(
        entry.value,
        `Deprecated term ("Atelier", "Houses", or "Bag") found at ${entry.path}`
      ).not.toMatch(/\b(atelier|houses|bag)\b/i)
    }

    // Ensure no unintended English prose leaks into ar.ts (allow brand/control tokens only)
    const ALLOWED_AR_LATIN = new Set([
      "NEXORA",
      "NasrDev",
      "EN",
      "Ctrl",
      "you",
      "example",
      "com",
    ])
    for (const entry of collectLeafEntries(ar, "ar")) {
      const latinTokens = entry.value.match(/[A-Za-z]{2,}/g) || []
      const unexpected = latinTokens.filter((token) => !ALLOWED_AR_LATIN.has(token))
      expect(
        unexpected,
        `Unexpected English tokens in ar dictionary at ${entry.path}: ${unexpected.join(", ")}`
      ).toEqual([])
    }

    // Ensure no unintended Arabic leaks into en.ts (except the language toggle label)
    for (const entry of collectLeafEntries(en, "en")) {
      if (entry.path === "en.nav.languageLabel") continue
      expect(
        entry.value,
        `Unexpected Arabic text in en dictionary at ${entry.path}`
      ).not.toMatch(/[\u0600-\u06FF]/)
    }
  })

  it("localizes RouteMisr catalog titles, descriptions, brands, subcategories, and search cleanly", () => {
    expect(Object.keys(ARABIC_PRODUCT_COPY).length).toBeGreaterThanOrEqual(56)
    for (const [id, entry] of Object.entries(ARABIC_PRODUCT_COPY)) {
      expect(entry.title.trim().length, `Empty AR title for ${id}`).toBeGreaterThan(0)
      expect(entry.description.trim().length, `Empty AR desc for ${id}`).toBeGreaterThan(0)
      expect(entry.title, `AR title for ${id} should contain Arabic`).toMatch(/[\u0600-\u06FF]/)
      expect(entry.description, `AR desc for ${id} should contain Arabic`).toMatch(/[\u0600-\u06FF]/)
    }

    expect(localizeBrandName("Adidas", "ar")).toBe("أديداس")
    expect(localizeBrandName("SONY", "ar")).toBe("سوني")
    expect(localizeBrandName("Adidas", "en")).toBe("Adidas")
    expect(localizeSubcategoryName("Men's Clothing", "ar")).toBe("ملابس رجالي")
    expect(localizeSubcategoryName("TVs, Satellites & Accessories", "ar")).toBe(
      "تلفزيونات وريسيفرات"
    )

    const sample = {
      _id: "6428cb19dc1175abc65ca031",
      title: "Salah Track Top",
      description: "Material\tCotton Blend\nColour Name\tnight indigo\nDepartment\tMen",
      brand: { name: "Adidas" },
      category: { name: "Men's Fashion" },
    }
    expect(localizeProductTitle(sample, "ar")).toContain("صلاح")
    expect(localizeProductDescription(sample, "ar")).toContain("الخامة:")
    expect(matchesLocalizedProductQuery(sample, "أديداس")).toBe(true)
    expect(matchesLocalizedProductQuery(sample, "adidas")).toBe(true)
    expect(matchesLocalizedProductQuery(sample, "صلاح")).toBe(true)

    // Fixes upstream EN typo cleanly
    expect(
      localizeProductTitle(
        { _id: "6428e5e6dc1175abc65ca084", title: "Woman Standart Fit Knitted Cardigan" },
        "en"
      )
    ).toBe("Woman Standard Fit Knitted Cardigan")
  })

  it("never leaks raw English upstream server errors into Arabic UI", () => {
    expect(
      localizeServerMessage("Account Already Exists", "ar", "فشل التسجيل")
    ).toContain("موجود بالفعل")
    expect(
      localizeServerMessage("Your session has expired. Please sign in again.", "ar", "خطأ")
    ).toContain("جلستك انتهت")
    expect(
      localizeServerMessage("Unexpected internal server timeout", "ar", "حصلت مشكلة دلوقتي.")
    ).toBe("حصلت مشكلة دلوقتي.")
    expect(
      localizeServerMessage("Account Already Exists", "en", "Registration failed")
    ).toBe("Account Already Exists")
  })
})
