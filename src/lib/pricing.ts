export function hasValidDiscount(price: number, priceAfterDiscount?: number): boolean {
  return (
    typeof priceAfterDiscount === "number" &&
    Number.isFinite(priceAfterDiscount) &&
    priceAfterDiscount > 0 &&
    priceAfterDiscount < price
  )
}

export function getEffectivePrice(product: {
  price: number
  priceAfterDiscount?: number
}): number {
  return hasValidDiscount(product.price, product.priceAfterDiscount)
    ? (product.priceAfterDiscount as number)
    : product.price
}

export function getDiscountPercent(price: number, priceAfterDiscount?: number): number {
  if (!hasValidDiscount(price, priceAfterDiscount) || price <= 0) return 0
  return Math.round(((price - (priceAfterDiscount as number)) / price) * 100)
}

export function formatEGP(amount: number): string {
  if (!Number.isFinite(amount)) return "EGP 0"
  const hasFraction = Math.abs(amount % 1) > 0.001
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  })
  return `EGP ${formatted}`
}

export function isFashionCategory(categoryName?: string): boolean {
  if (!categoryName) return false
  const lower = categoryName.toLowerCase()
  return lower.includes("fashion") || lower.includes("apparel") || lower.includes("clothing")
}
