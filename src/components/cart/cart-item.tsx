"use client"

import React, { useContext, useRef, useState } from "react"
import Image from "next/image"
import { Minus, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { CartDataI, CartProductI } from "@/interfaces/cart"
import { deleteCartProduct, updateCartProductCount } from "@/actions/cart.action"
import { cartContext } from "@/provider/cart-provider"
import { isFashionCategory } from "@/lib/pricing"
import { normalizeProductImageUrl } from "@/lib/images"
import { formatLocalizedPrice, translateCategoryName } from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductTitle,
} from "@/i18n/catalog-localization"
import { localizeServerMessage } from "@/i18n/server-messages"
import { useLanguage } from "@/provider/language-provider"
import { LocaleLink } from "@/components/common/LocaleLink"

interface CartItemProps {
  product: CartProductI
  setProducts: (products: CartProductI[]) => void
  onCartUpdated?: (data: CartDataI | null) => void
}

export default function CartItem({ product, setProducts, onCartUpdated }: CartItemProps) {
  const { locale, dict } = useLanguage()
  const [isLoading, setIsLoading] = useState(false)
  const mutationLockRef = useRef(false)
  const { handleCart, syncCartData } = useContext(cartContext)

  const stockCeiling =
    typeof product.product?.quantity === "number" && product.product.quantity > 0
      ? product.product.quantity
      : undefined
  const atStockLimit =
    stockCeiling !== undefined && product.count >= stockCeiling

  async function deleteProduct(productId: string) {
    if (mutationLockRef.current) return
    mutationLockRef.current = true
    try {
      setIsLoading(true)
      const data = await deleteCartProduct(productId)

      if (data?.status === "success") {
        toast.success(dict.toasts.bagRemoved, { position: "top-center" })
      }
      const nextProducts = data?.data?.products || []
      setProducts(nextProducts)
      onCartUpdated?.(data?.data || null)
      syncCartData(data?.data || null)
      await handleCart()
    } catch (error) {
      toast.error(
        localizeServerMessage(
          (error as Error)?.message,
          locale,
          dict.toasts.removeBagError
        ),
        { position: "top-center" }
      )
    } finally {
      setIsLoading(false)
      mutationLockRef.current = false
    }
  }

  async function updateProductCount(id: string, newCount: number) {
    if (mutationLockRef.current) return
    if (stockCeiling !== undefined && newCount > stockCeiling) {
      toast.info(`${dict.toasts.maxStockPrefix} (${stockCeiling})`, {
        position: "top-center",
      })
      return
    }
    mutationLockRef.current = true
    try {
      setIsLoading(true)
      const response = await updateCartProductCount(id, newCount)

      toast.success(dict.toasts.qtyUpdated, { position: "top-center" })
      const nextProducts = response?.data?.products || []
      setProducts(nextProducts)
      onCartUpdated?.(response?.data || null)
      syncCartData(response?.data || null)
      await handleCart()
    } catch (error) {
      toast.error(
        localizeServerMessage(
          (error as Error)?.message,
          locale,
          dict.toasts.qtyUpdateError
        ),
        { position: "top-center" }
      )
    } finally {
      setIsLoading(false)
      mutationLockRef.current = false
    }
  }

  const productId = product.product?._id
  const productTitle = localizeProductTitle(product.product, locale)
  const rawCategoryName = product.product?.category?.name
  const categoryName = rawCategoryName
    ? translateCategoryName(rawCategoryName, locale)
    : dict.nav.catalog
  const brandName = product.product?.brand?.name
    ? localizeBrandName(product.product.brand.name, locale)
    : undefined
  const fashion = isFashionCategory(rawCategoryName)
  const coverImage = normalizeProductImageUrl(product.product?.imageCover)

  return (
    <article className="group flex flex-col sm:flex-row gap-5 p-5 sm:p-6 bg-card border border-border hover:border-foreground/40 transition-colors">
      {/* Thumbnail */}
      <LocaleLink
        href={`/products/${productId}`}
        className="relative w-full sm:w-32 h-44 sm:h-40 shrink-0 bg-plinth border border-border/60 overflow-hidden"
      >
        {coverImage && (
          <Image
            src={coverImage}
            alt={productTitle}
            fill
            sizes="(max-width: 640px) 100vw, 128px"
            priority
            className={
              fashion
                ? "object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                : "object-contain p-3 mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-300"
            }
          />
        )}
      </LocaleLink>

      {/* Details & Stepper */}
      <div className="flex-1 flex flex-col justify-between min-w-0 text-start">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 type-eyebrow">
            <span className="text-brass">{brandName || categoryName}</span>
            {brandName && (
              <>
                <span className="text-border">·</span>
                <span className="text-muted-foreground">{categoryName}</span>
              </>
            )}
          </div>

          <LocaleLink
            href={`/products/${productId}`}
            className="type-product-title text-xl sm:text-2xl hover:text-brass transition-colors line-clamp-2 leading-snug block"
            title={productTitle}
          >
            {productTitle}
          </LocaleLink>

          <p className="type-caption text-success pt-0.5">
            {dict.cart.inStockDispatch}
            {atStockLimit
              ? ` (${dict.cart.maxStockNotePrefix} ${stockCeiling} ${dict.cart.maxStockNoteSuffix})`
              : ""}
          </p>
        </div>

        {/* Bottom Controls */}
        <div className="flex flex-wrap items-end justify-between gap-4 mt-5 pt-4 border-t border-border/60">
          <div className="flex items-center gap-3">
            {/* Architectural Stepper */}
            <div className="inline-flex items-center border border-border bg-background">
              <Button
                type="button"
                disabled={isLoading}
                onClick={() => {
                  if (product.count <= 1) {
                    deleteProduct(productId)
                  } else {
                    updateProductCount(productId, product.count - 1)
                  }
                }}
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-none hover:bg-muted transition cursor-pointer disabled:opacity-40"
                title={
                  product.count <= 1
                    ? dict.cart.removeItemAria
                    : dict.cart.decreaseQtyAria
                }
                aria-label={
                  product.count <= 1
                    ? dict.cart.removeItemAria
                    : dict.cart.decreaseQtyAria
                }
              >
                {product.count <= 1 ? (
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                ) : (
                  <Minus className="h-3.5 w-3.5" />
                )}
              </Button>

              <span className="text-xs font-mono font-semibold min-w-[2.5rem] text-center tabular-nums">
                {isLoading ? <Spinner className="h-3.5 w-3.5 inline" /> : product.count}
              </span>

              <Button
                type="button"
                disabled={isLoading || atStockLimit}
                onClick={() => updateProductCount(productId, product.count + 1)}
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-none hover:bg-muted transition cursor-pointer disabled:opacity-40"
                title={
                  atStockLimit
                    ? dict.toasts.maxStockPrefix
                    : dict.cart.increaseQtyAria
                }
                aria-label={dict.cart.increaseQtyAria}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>

            <button
              type="button"
              onClick={() => deleteProduct(productId)}
              disabled={isLoading}
              className="type-label text-muted-foreground hover:text-destructive transition-colors cursor-pointer hidden sm:inline-flex items-center gap-1.5"
            >
              <Trash2 className="h-3 w-3" />
              <span>{dict.cart.removeBtn}</span>
            </button>
          </div>

          <div className="text-end">
            <p className="type-price text-lg sm:text-xl">
              {formatLocalizedPrice(product.price * product.count, locale)}
            </p>
            {product.count > 1 && (
              <p className="type-caption text-muted-foreground tabular-nums">
                {formatLocalizedPrice(product.price, locale)} {dict.cart.eachSuffix}
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
