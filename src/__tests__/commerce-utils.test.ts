import { describe, expect, it } from "vitest"
import {
  ROUTE_PRODUCTS_IMG_BASE,
  normalizeProductImageUrl,
  normalizeProductImages,
} from "@/lib/images"
import {
  formatEGP,
  getDiscountPercent,
  getEffectivePrice,
  hasValidDiscount,
} from "@/lib/pricing"

describe("Commerce Utilities (Images & Pricing)", () => {
  it("normalizes bare wishlist product image filenames without corrupting full URLs", () => {
    expect(normalizeProductImageUrl("1680402838331-3.jpeg")).toBe(
      `${ROUTE_PRODUCTS_IMG_BASE}1680402838331-3.jpeg`
    )
    expect(
      normalizeProductImageUrl("https://ecommerce.routemisr.com/Route-Academy-products/a.jpeg")
    ).toBe("https://ecommerce.routemisr.com/Route-Academy-products/a.jpeg")
    expect(normalizeProductImageUrl("/local.png")).toBe("/local.png")
    expect(normalizeProductImageUrl("")).toBeNull()

    const normalized = normalizeProductImages({
      imageCover: "cover.jpeg",
      images: ["one.jpeg", "https://ecommerce.routemisr.com/Route-Academy-products/two.jpeg"],
    })
    expect(normalized.imageCover).toBe(`${ROUTE_PRODUCTS_IMG_BASE}cover.jpeg`)
    expect(normalized.images).toEqual([
      `${ROUTE_PRODUCTS_IMG_BASE}one.jpeg`,
      "https://ecommerce.routemisr.com/Route-Academy-products/two.jpeg",
    ])
  })

  it("handles pricing discounts and avoids bogus 100% off badges on zero discounts", () => {
    expect(hasValidDiscount(500, 0)).toBe(false)
    expect(hasValidDiscount(500, 500)).toBe(false)
    expect(hasValidDiscount(500, 375)).toBe(true)

    expect(getEffectivePrice({ price: 500, priceAfterDiscount: 0 })).toBe(500)
    expect(getEffectivePrice({ price: 500, priceAfterDiscount: 375 })).toBe(375)
    expect(getDiscountPercent(500, 375)).toBe(25)
    expect(formatEGP(1250)).toBe("EGP 1,250")
  })
})
