"use client"

import React from "react"
import Image from "next/image"
import { Star } from "lucide-react"
import { ProductI } from "@/interfaces/product"
import { WishlistProductI } from "@/interfaces/wishlistproduct"
import AddCartButton from "@/components/products/addToCartBtn"
import AddWishlistButton from "@/components/products/addToWishlistBtn"
import RemoveWishlistButton from "@/components/wishlist/removeFromWishlistBtn"
import {
  getDiscountPercent,
  getEffectivePrice,
  hasValidDiscount,
  isFashionCategory,
} from "@/lib/pricing"
import { normalizeProductImageUrl } from "@/lib/images"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/provider/language-provider"
import { formatLocalizedPrice, translateCategoryName } from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductTitle,
} from "@/i18n/catalog-localization"
import { LocaleLink } from "@/components/common/LocaleLink"

export interface ProductCardProps {
  product: ProductI | WishlistProductI
  priority?: boolean
  variant?: "default" | "wishlist"
  className?: string
}

export default function ProductCard({
  product,
  priority = false,
  variant = "default",
  className = "",
}: ProductCardProps) {
  const { locale, dict } = useLanguage()
  const isOutOfStock = (product.quantity ?? 0) <= 0
  const isLowStock = (product.quantity ?? 0) > 0 && (product.quantity ?? 0) <= 5
  const discounted = hasValidDiscount(product.price, product.priceAfterDiscount)
  const effectivePrice = getEffectivePrice(product)
  const discountPercent = getDiscountPercent(product.price, product.priceAfterDiscount)
  const fashion = isFashionCategory(product.category?.name)

  const coverImage = normalizeProductImageUrl(product.imageCover)
  const candidateSecondary = Array.isArray(product.images)
    ? normalizeProductImageUrl(product.images[1])
    : null
  const secondaryImage =
    candidateSecondary && candidateSecondary !== coverImage
      ? candidateSecondary
      : null

  const displayTitle = localizeProductTitle(product, locale)
  const displayBrand = product.brand?.name
    ? localizeBrandName(product.brand.name, locale)
    : translateCategoryName(product.category?.name, locale)

  return (
    <article
      className={cn(
        "group flex flex-col h-full bg-card border border-border/80 hover:border-foreground/50 transition-colors duration-300 relative",
        className
      )}
    >
      {/* Top-End Wishlist / Remove Action */}
      <div className="absolute top-3 end-3 z-20">
        {variant === "wishlist" ? (
          <RemoveWishlistButton prodId={product._id} />
        ) : (
          <AddWishlistButton prodId={product._id} variant="floating" />
        )}
      </div>

      {/* Image Plinth */}
      <div className="relative w-full aspect-[3/4] overflow-hidden bg-plinth border-b border-border/60">
        <LocaleLink
          href={`/products/${product._id}`}
          aria-label={displayTitle}
          className="block relative w-full h-full"
        >
          {coverImage && (
            <Image
              fill
              src={coverImage}
              alt={displayTitle}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              priority={priority}
              fetchPriority={priority ? "high" : undefined}
              className={cn(
                "transition-all duration-500 ease-out mix-blend-multiply",
                fashion
                  ? "object-cover object-top group-hover:scale-[1.03]"
                  : "object-contain p-5 sm:p-6 group-hover:scale-[1.04]",
                secondaryImage ? "group-hover:opacity-0" : ""
              )}
            />
          )}

          {secondaryImage && (
            <Image
              fill
              src={secondaryImage}
              alt={`${displayTitle} — ${dict.home.heroAlternateViewAria}`}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className={cn(
                "opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out mix-blend-multiply",
                fashion ? "object-cover object-top" : "object-contain p-5 sm:p-6"
              )}
            />
          )}
        </LocaleLink>

        {/* Top-Start Status Marker */}
        <div className="absolute top-3 start-3 z-10 flex flex-col gap-1.5 pointer-events-none">
          {discounted && (
            <span
              dir="ltr"
              className="px-2 py-0.5 type-eyebrow bg-destructive-surface text-destructive-foreground font-medium"
            >
              -{discountPercent}%
            </span>
          )}
          {isLowStock && !isOutOfStock && (
            <span className="px-2 py-0.5 type-eyebrow bg-foreground text-background">
              {locale === "ar"
                ? `${dict.common.leftSuffix} ${product.quantity}`
                : `${product.quantity} ${dict.common.leftSuffix}`}
            </span>
          )}
        </div>

        {/* Out of Stock Scrim */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-background/75 backdrop-blur-[1px] flex items-center justify-center z-10 pointer-events-none">
            <span className="px-3.5 py-1.5 border border-border bg-card text-foreground type-eyebrow">
              {dict.common.soldOut}
            </span>
          </div>
        )}

        {/* Desktop Quick Add Slide-up Bar */}
        {!isOutOfStock && (
          <div className="hidden lg:block absolute inset-x-0 bottom-0 z-20 translate-y-full group-hover:translate-y-0 group-focus-within:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]">
            <AddCartButton prodId={product._id} variant="overlay" />
          </div>
        )}
      </div>

      {/* Metadata Lockup */}
      <LocaleLink
        href={`/products/${product._id}`}
        className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3 text-start"
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="type-eyebrow text-brass truncate">
              {displayBrand}
            </span>
            {(product.ratingsAverage ?? 0) > 0 && (
              <span
                dir="ltr"
                className="inline-flex items-center gap-1 text-[11px] font-mono tabular-nums text-muted-foreground shrink-0"
              >
                <Star className="w-3 h-3 text-brass fill-brass" />
                <span>{product.ratingsAverage.toFixed(1)}</span>
              </span>
            )}
          </div>

          <h3 className="type-product-title text-foreground line-clamp-2 group-hover:text-brass transition-colors">
            {displayTitle}
          </h3>
        </div>

        <div className="pt-2.5 border-t border-border/60 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="type-price text-sm sm:text-base text-foreground">
              {formatLocalizedPrice(effectivePrice, locale)}
            </span>
            {discounted && (
              <span className="type-caption text-muted-foreground line-through">
                {formatLocalizedPrice(product.price, locale)}
              </span>
            )}
          </div>

          <span className="type-eyebrow text-muted-foreground truncate">
            {translateCategoryName(product.category?.name, locale)}
          </span>
        </div>
      </LocaleLink>

      {/* Mobile / Tablet Inline Quick Add */}
      <div className="px-4 pb-4 lg:hidden">
        <AddCartButton prodId={product._id} disabled={isOutOfStock} />
      </div>
    </article>
  )
}
