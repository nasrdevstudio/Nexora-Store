import { ProductI } from "@/interfaces/product"
import { hasValidDiscount } from "@/lib/pricing"

function scoreProduct(product: ProductI): number {
  let score = (product.ratingsAverage || 0) * 100 + Math.min(product.sold || 0, 2000) * 0.08
  if (hasValidDiscount(product.price, product.priceAfterDiscount)) {
    score += 120
  }
  if ((product.images?.length || 0) > 1) {
    score += 40
  }
  // Deprioritize items whose title advertises a third-party telecom promo banner
  if (/we offer/i.test(product.title || "")) {
    score -= 350
  }
  return score
}

/**
 * Deterministically orders products so default catalog and homepage grids
 * open with visual variety across departments rather than consecutive duplicate titles.
 */
export function curateDefaultOrder(products: ProductI[]): ProductI[] {
  if (!Array.isArray(products) || products.length <= 1) return products || []

  const buckets = new Map<string, ProductI[]>()
  for (const p of products) {
    const key = p.category?.name || "Other"
    const list = buckets.get(key) || []
    list.push(p)
    buckets.set(key, list)
  }

  // Sort each bucket by score, and defer repeated titles within the same bucket
  const orderedBuckets: ProductI[][] = []
  const priorityOrder = ["Men's Fashion", "Electronics", "Women's Fashion"]
  const keys = [
    ...priorityOrder.filter((k) => buckets.has(k)),
    ...Array.from(buckets.keys()).filter((k) => !priorityOrder.includes(k)),
  ]

  for (const key of keys) {
    const sorted = [...(buckets.get(key) || [])].sort(
      (a, b) => scoreProduct(b) - scoreProduct(a)
    )
    const seenTitles = new Set<string>()
    const primary: ProductI[] = []
    const duplicates: ProductI[] = []

    for (const item of sorted) {
      const normTitle = (item.title || "").trim().toLowerCase()
      if (!seenTitles.has(normTitle)) {
        seenTitles.add(normTitle)
        primary.push(item)
      } else {
        duplicates.push(item)
      }
    }
    orderedBuckets.push([...primary, ...duplicates])
  }

  // Round-robin across buckets for diverse first rows
  const result: ProductI[] = []
  const maxLen = Math.max(...orderedBuckets.map((b) => b.length), 0)
  for (let idx = 0; idx < maxLen; idx++) {
    for (const bucket of orderedBuckets) {
      const item = bucket[idx]
      if (item) result.push(item)
    }
  }
  return result
}

/**
 * Formats raw concatenated backend attribute strings (e.g. "ShellFabric1 Cotton 65%")
 * into clean, readable copy without fabricating facts.
 */
export function formatEditorialDescription(raw?: string): string {
  if (!raw) return ""
  return raw
    .replace(/\bShellFabric\d*\s*/gi, "Shell Fabric: ")
    .replace(/\bMaterialComposition\d*\s*/gi, "Material Composition: ")
    .replace(/\bCareInstructions\d*\s*/gi, "Care Instructions: ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s{2,}/g, " ")
    .trim()
}

/**
 * Trims verbose SKU titles cleanly at word boundaries for compact UI controls.
 */
export function formatCompactTitle(title: string, maxChars = 28): string {
  const clean = (title || "").trim()
  if (clean.length <= maxChars) return clean
  const sliced = clean.slice(0, maxChars)
  const lastSpace = sliced.lastIndexOf(" ")
  if (lastSpace > Math.floor(maxChars * 0.55)) {
    return `${sliced.slice(0, lastSpace)}…`
  }
  return `${sliced}…`
}
