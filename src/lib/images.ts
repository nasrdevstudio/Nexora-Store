export const ROUTE_PRODUCTS_IMG_BASE =
  "https://ecommerce.routemisr.com/Route-Academy-products/"

export function normalizeProductImageUrl(src?: string | null): string | null {
  if (!src || typeof src !== "string") return null
  const trimmed = src.trim()
  if (!trimmed) return null
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed
  }
  return `${ROUTE_PRODUCTS_IMG_BASE}${trimmed}`
}

export function normalizeProductImages<
  T extends { imageCover?: string; images?: string[] }
>(product: T): T {
  const normalizedCover = normalizeProductImageUrl(product.imageCover)
  const normalizedImages = Array.isArray(product.images)
    ? product.images
        .map((img) => normalizeProductImageUrl(img))
        .filter((img): img is string => Boolean(img))
    : product.images

  return {
    ...product,
    imageCover: normalizedCover || product.imageCover,
    images: normalizedImages,
  }
}
