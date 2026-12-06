"use client"

import React, { useContext, useRef, useState } from "react"
import Image from "next/image"
import { useSession } from "next-auth/react"
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cartContext } from "@/provider/cart-provider"
import { useLanguage } from "@/provider/language-provider"
import { deleteCartProduct, updateCartProductCount } from "@/actions/cart.action"
import { isFashionCategory } from "@/lib/pricing"
import { normalizeProductImageUrl } from "@/lib/images"
import { formatLocalizedPrice, pickPluralForm, translateCategoryName } from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductTitle,
} from "@/i18n/catalog-localization"
import { LocaleLink } from "@/components/common/LocaleLink"

export function CartDrawer() {
  const { data: session, status } = useSession()
  const { locale, isRTL, dict } = useLanguage()
  const {
    cartItems,
    noOfCartItems,
    totalCartPrice,
    isLoading,
    hasHydrated,
    isDrawerOpen,
    setDrawerOpen,
    syncCartData,
    handleCart,
  } = useContext(cartContext)

  const [pendingId, setPendingId] = useState<string | null>(null)
  const mutationLockRef = useRef(false)

  const isSignedIn = status === "authenticated" && Boolean(session?.user)
  const isInitialSync =
    isSignedIn && (!hasHydrated || (isLoading && cartItems.length === 0))

  const computedSubtotal =
    typeof totalCartPrice === "number" && totalCartPrice > 0
      ? totalCartPrice
      : cartItems.reduce((sum, item) => sum + (item.price || 0) * (item.count || 1), 0)

  async function handleQuantity(
    productId: string,
    nextCount: number,
    stockLimit?: number
  ) {
    if (mutationLockRef.current) return
    if (stockLimit && stockLimit > 0 && nextCount > stockLimit) {
      toast.info(`${dict.toasts.maxStockPrefix} (${stockLimit})`, {
        position: "top-center",
      })
      return
    }
    mutationLockRef.current = true
    try {
      setPendingId(productId)
      if (nextCount <= 0) {
        const res = await deleteCartProduct(productId)
        if (res?.data) {
          syncCartData(res.data)
        } else {
          await handleCart()
        }
        toast.success(dict.toasts.bagRemoved, { position: "top-center" })
      } else {
        const res = await updateCartProductCount(productId, nextCount)
        if (res?.data) {
          syncCartData(res.data)
        } else {
          await handleCart()
        }
      }
    } catch {
      toast.error(dict.toasts.drawerUpdateError, {
        position: "top-center",
      })
    } finally {
      setPendingId(null)
      mutationLockRef.current = false
    }
  }

  return (
    <Sheet open={isDrawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent
        side={isRTL ? "left" : "right"}
        className="w-full sm:max-w-md bg-background text-foreground border-s border-border p-0 gap-0 flex flex-col rounded-none"
      >
        <SheetHeader className="px-6 py-5 border-b border-border text-start">
          <div className="flex items-center justify-between pe-8">
            <SheetTitle className="type-h3 tracking-tight">
              {dict.nav.shoppingBag}
            </SheetTitle>
            {isSignedIn && !hasHydrated ? (
              <Spinner className="w-3.5 h-3.5 text-brass" />
            ) : (
              <span className="type-caption text-muted-foreground tabular-nums">
                {noOfCartItems}{" "}
                {pickPluralForm(
                  noOfCartItems,
                  dict.common.itemsSingular,
                  dict.common.itemsPlural,
                  locale
                )}
              </span>
            )}
          </div>
          <SheetDescription className="type-secondary text-muted-foreground">
            {dict.cart.drawerSubtitle}
          </SheetDescription>
        </SheetHeader>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {status === "loading" || isInitialSync ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <Spinner className="w-5 h-5 text-brass" />
              <p className="type-label text-muted-foreground">
                {dict.cart.syncing}
              </p>
            </div>
          ) : !isSignedIn ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-5">
              <div className="w-14 h-14 border border-border bg-card flex items-center justify-center text-muted-foreground">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <div className="space-y-2 max-w-xs">
                <h3 className="type-h3">{dict.cart.drawerGuestTitle}</h3>
                <p className="type-secondary text-muted-foreground">
                  {dict.cart.drawerGuestBody}
                </p>
              </div>
              <div className="flex flex-col w-full max-w-xs gap-2.5 pt-2">
                <Button
                  asChild
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-[2px] h-11 type-button cursor-pointer"
                >
                  <LocaleLink href="/login">{dict.cart.drawerGuestCta}</LocaleLink>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-[2px] h-11 type-button cursor-pointer"
                >
                  <LocaleLink href="/products">{dict.common.exploreCatalog}</LocaleLink>
                </Button>
              </div>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-5">
              <div className="w-14 h-14 border border-border bg-card flex items-center justify-center text-muted-foreground">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <div className="space-y-2 max-w-xs">
                <h3 className="type-h3">{dict.cart.drawerEmptyTitle}</h3>
                <p className="type-secondary text-muted-foreground">
                  {dict.cart.drawerEmptyBody}
                </p>
              </div>
              <Button
                asChild
                onClick={() => setDrawerOpen(false)}
                className="rounded-[2px] h-11 px-7 type-button cursor-pointer"
              >
                <LocaleLink href="/products">{dict.common.exploreCatalog}</LocaleLink>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {cartItems.map((item) => {
                const pid = item.product?._id
                const busy = pendingId === pid
                const stockLimit =
                  typeof item.product?.quantity === "number" && item.product.quantity > 0
                    ? item.product.quantity
                    : undefined
                const atStockLimit = Boolean(stockLimit && item.count >= stockLimit)
                const fashion = isFashionCategory(item.product?.category?.name)
                const coverImage = normalizeProductImageUrl(item.product?.imageCover)
                return (
                  <li key={item.id || pid} className="py-4 first:pt-0 last:pb-0 flex gap-4">
                    <LocaleLink
                      href={`/products/${pid}`}
                      onClick={() => setDrawerOpen(false)}
                      className="relative w-20 h-24 bg-plinth border border-border/60 shrink-0 overflow-hidden"
                    >
                      {coverImage && (
                        <Image
                          src={coverImage}
                          alt={localizeProductTitle(item.product, locale)}
                          fill
                          sizes="80px"
                          className={
                            fashion
                              ? "object-cover object-top"
                              : "object-contain p-2 mix-blend-multiply"
                          }
                        />
                      )}
                    </LocaleLink>

                    <div className="flex-1 min-w-0 flex flex-col justify-between text-start">
                      <div>
                        <p className="type-eyebrow text-muted-foreground truncate">
                          {item.product?.brand?.name
                            ? localizeBrandName(item.product.brand.name, locale)
                            : translateCategoryName(item.product?.category?.name, locale)}
                        </p>
                        <LocaleLink
                          href={`/products/${pid}`}
                          onClick={() => setDrawerOpen(false)}
                          className="text-xs font-medium text-foreground hover:text-brass transition-colors line-clamp-2 mt-0.5 leading-snug"
                        >
                          {localizeProductTitle(item.product, locale)}
                        </LocaleLink>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2">
                        <div className="inline-flex items-center border border-border bg-card">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleQuantity(pid, item.count - 1, stockLimit)}
                            aria-label={
                              item.count <= 1
                                ? dict.cart.removeItemAria
                                : dict.cart.decreaseQtyAria
                            }
                            className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer disabled:opacity-40"
                          >
                            {item.count <= 1 ? (
                              <Trash2 className="w-3 h-3 text-destructive" />
                            ) : (
                              <Minus className="w-3 h-3" />
                            )}
                          </button>
                          <span className="w-8 text-center text-xs font-mono tabular-nums">
                            {busy ? <Spinner className="w-3 h-3 inline" /> : item.count}
                          </span>
                          <button
                            type="button"
                            disabled={busy || atStockLimit}
                            onClick={() => handleQuantity(pid, item.count + 1, stockLimit)}
                            aria-label={dict.cart.increaseQtyAria}
                            className="w-7 h-7 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="type-price text-xs text-foreground">
                          {formatLocalizedPrice(item.price * item.count, locale)}
                        </span>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {/* Footer when authenticated & non-empty */}
        {isSignedIn && cartItems.length > 0 && (
          <SheetFooter className="px-6 py-5 border-t border-border bg-card gap-3">
            <div className="flex items-baseline justify-between">
              <span className="type-label text-muted-foreground">
                {dict.cart.drawerServerTotal}
              </span>
              <span className="type-price text-lg text-foreground">
                {formatLocalizedPrice(computedSubtotal, locale)}
              </span>
            </div>
            <Button
              asChild
              onClick={() => setDrawerOpen(false)}
              className="w-full rounded-[2px] h-12 type-button cursor-pointer gap-2"
            >
              <LocaleLink href="/cart">
                <span>{dict.cart.drawerCheckoutCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </LocaleLink>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDrawerOpen(false)}
              className="w-full rounded-[2px] h-10 text-xs font-medium cursor-pointer"
            >
              {dict.common.continueShopping}
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
