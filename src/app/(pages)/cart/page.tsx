"use client"

import React, { useContext, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { clearUserCart, getLoggedUserCart } from "@/actions/cart.action"
import CartItem from "@/components/cart/cart-item"
import { Checkout } from "@/components/cart/checkout"
import { CashCheckout } from "@/components/cart/cash-checkout"
import { CartDataI, CartI, CartProductI } from "@/interfaces/cart"
import { cartContext } from "@/provider/cart-provider"
import { formatLocalizedPrice, pickPluralForm } from "@/i18n/config"
import { localizeServerMessage } from "@/i18n/server-messages"
import { useLanguage } from "@/provider/language-provider"
import { LocaleLink } from "@/components/common/LocaleLink"

export default function CartPage() {
  const { locale, dict, localizeHref } = useLanguage()
  const router = useRouter()
  const [products, setProducts] = useState<CartProductI[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isClearCartLoading, setIsClearCartLoading] = useState(false)
  const [clearDialogOpen, setClearDialogOpen] = useState(false)
  const clearLockRef = useRef(false)

  const { noOfCartItems, handleCart, syncCartData } = useContext(cartContext)
  const [cart, setCart] = useState<CartI | null>(null)
  const [cartData, setCartData] = useState<CartDataI | null>(null)

  async function getUserCart() {
    try {
      const data: CartI = await getLoggedUserCart()
      setProducts(data?.data?.products || [])
      setCart(data)
      setCartData(data?.data || null)
      syncCartData(data?.data || null)
    } catch (error) {
      const msg = (error as Error)?.message?.toLowerCase() || ""
      if (msg.includes("unauthorized") || msg.includes("not signed in") || msg.includes("expired")) {
        const callback = encodeURIComponent(localizeHref("/cart"))
        router.replace(`${localizeHref("/login")}?callbackUrl=${callback}&expired=1`)
        return
      }
      toast.error(
        localizeServerMessage(
          (error as Error)?.message,
          locale,
          dict.toasts.bagLoadError
        ),
        { position: "top-center" }
      )
    } finally {
      setIsLoading(false)
    }
  }

  async function handleClearCart() {
    if (clearLockRef.current) return
    clearLockRef.current = true
    try {
      setIsClearCartLoading(true)
      const response = await clearUserCart()

      if (response?.message === "success") {
        toast.success(dict.toasts.bagCleared, { position: "top-center" })
      }
      setProducts([])
      setCartData(null)
      syncCartData(null)
      setClearDialogOpen(false)
      await handleCart()
    } catch (error) {
      toast.error(
        localizeServerMessage(
          (error as Error)?.message,
          locale,
          dict.toasts.clearBagFailed
        ),
        { position: "top-center" }
      )
    } finally {
      setIsClearCartLoading(false)
      clearLockRef.current = false
    }
  }

  useEffect(() => {
    getUserCart()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (isLoading) {
    return (
      <main className="min-h-[75vh] flex flex-col items-center justify-center p-6 bg-background text-foreground gap-4">
        <Spinner className="w-6 h-6 text-brass" />
        <p className="type-label text-muted-foreground">
          {dict.cart.syncing}
        </p>
      </main>
    )
  }

  if (products.length === 0) {
    return (
      <main className="min-h-[80vh] flex items-center justify-center px-5 py-20 bg-background text-foreground">
        <div className="max-w-xl w-full border border-border bg-card p-8 sm:p-12 text-center space-y-7">
          <div className="w-16 h-16 mx-auto border border-border bg-background flex items-center justify-center text-muted-foreground">
            <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
          </div>

          <div className="space-y-2.5">
            <p className="type-eyebrow text-brass">{dict.cart.emptyEyebrow}</p>
            <h1 className="type-h2 sm:text-4xl">{dict.cart.emptyHeading}</h1>
            <p className="type-secondary leading-relaxed max-w-md mx-auto">
              {dict.cart.emptyBody}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Button
              asChild
              className="w-full sm:w-auto rounded-[2px] h-11 px-8 type-button cursor-pointer gap-2"
            >
              <LocaleLink href="/products">
                <span>{dict.common.exploreCatalog}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </LocaleLink>
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full sm:w-auto rounded-[2px] h-11 px-7 type-button cursor-pointer"
            >
              <LocaleLink href="/categories">
                {dict.common.browseDepartments}
              </LocaleLink>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-border text-start">
            <div className="space-y-1">
              <Truck className="w-4 h-4 text-brass" />
              <p className="text-xs font-semibold">{dict.cart.pillarDispatchTitle}</p>
              <p className="type-caption text-muted-foreground">
                {dict.cart.pillarDispatchSub}
              </p>
            </div>
            <div className="space-y-1">
              <ShieldCheck className="w-4 h-4 text-brass" />
              <p className="text-xs font-semibold">{dict.cart.pillarBrandsTitle}</p>
              <p className="type-caption text-muted-foreground">
                {dict.cart.pillarBrandsSub}
              </p>
            </div>
            <div className="space-y-1">
              <RotateCcw className="w-4 h-4 text-brass" />
              <p className="text-xs font-semibold">{dict.cart.pillarReturnsTitle}</p>
              <p className="type-caption text-muted-foreground">
                {dict.cart.pillarReturnsSub}
              </p>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const computedSubtotal = products.reduce(
    (sum, item) => sum + (item.price || 0) * (item.count || 1),
    0
  )
  // Server-authoritative totalCartPrice is always used as the primary order total
  const authoritativeTotal =
    typeof cartData?.totalCartPrice === "number" && Number.isFinite(cartData.totalCartPrice)
      ? cartData.totalCartPrice
      : computedSubtotal
  const itemCount =
    products.reduce((sum, item) => sum + (item.count || 1), 0) || noOfCartItems
  const resolvedCartId = cart?.cartId || cartData?._id || ""

  return (
    <main className="min-h-screen bg-background text-foreground pb-24">
      {/* Breadcrumb & Encryption Bar */}
      <div className="border-b border-border bg-card/50 py-3.5">
        <div className="editorial-container flex items-center justify-between type-label text-muted-foreground">
          <nav className="flex items-center gap-2">
            <LocaleLink href="/" className="hover:text-foreground transition-colors">
              {dict.common.home}
            </LocaleLink>
            <span>/</span>
            <LocaleLink href="/products" className="hover:text-foreground transition-colors">
              {dict.nav.catalog}
            </LocaleLink>
            <span>/</span>
            <span className="text-foreground font-medium">
              {dict.cart.breadcrumbBag}
            </span>
          </nav>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-success">
            <Lock className="w-3.5 h-3.5" />
            <span>{dict.cart.encryptedLabel}</span>
          </span>
        </div>
      </div>

      <div className="editorial-container pt-10 space-y-8">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-1.5 text-start">
            <p className="type-eyebrow text-brass">
              {dict.cart.bagEyebrow} {"//"} {itemCount}{" "}
              {pickPluralForm(
                itemCount,
                dict.common.itemsSingular,
                dict.common.itemsPlural,
                locale
              )}
            </p>
            <h1 className="type-h1">{dict.cart.heading}</h1>
          </div>

          <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-destructive type-label rounded-[2px] gap-1.5 cursor-pointer self-start sm:self-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{dict.cart.clearAll}</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[400px] rounded-[2px] border border-border bg-background p-6">
              <DialogHeader className="space-y-2 text-start">
                <DialogTitle className="type-h2 text-2xl">
                  {dict.cart.clearTitle}
                </DialogTitle>
                <DialogDescription className="type-secondary leading-relaxed">
                  {dict.cart.clearBodyPrefix} {itemCount}{" "}
                  {dict.cart.clearBodySuffix}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-2 pt-4">
                <DialogClose asChild>
                  <Button
                    variant="outline"
                    className="rounded-[2px] h-10 type-button cursor-pointer"
                  >
                    {dict.cart.keepItems}
                  </Button>
                </DialogClose>
                <Button
                  onClick={handleClearCart}
                  disabled={isClearCartLoading}
                  variant="destructive"
                  className="rounded-[2px] h-10 type-button cursor-pointer"
                >
                  {isClearCartLoading ? <Spinner className="w-3.5 h-3.5 me-1.5" /> : null}
                  <span>{dict.cart.confirmClear}</span>
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* 12-Col Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Bag Items (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-3 px-4 py-3 border border-border bg-card text-xs">
              <Truck className="w-4 h-4 text-brass shrink-0" />
              <span className="text-muted-foreground">
                <strong className="text-foreground">
                  {dict.cart.freeDeliveryBannerStrong}
                </strong>{" "}
                {dict.cart.freeDeliveryBannerRest}
              </span>
            </div>

            <div className="space-y-4">
              {products.map((prod) => (
                <CartItem
                  key={prod.product._id}
                  setProducts={setProducts}
                  onCartUpdated={(next) => setCartData(next)}
                  product={prod}
                />
              ))}
            </div>
          </div>

          {/* Sticky Order Summary (4 cols) */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 border border-border bg-card p-6 sm:p-7 space-y-6 text-start">
            <div className="flex items-center justify-between pb-4 border-b border-border">
              <h2 className="type-h2 text-2xl">{dict.cart.orderSummaryTitle}</h2>
              <ShieldCheck className="w-4 h-4 text-brass" />
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">
                  {dict.cart.subtotalLabel} ({itemCount}{" "}
                  {pickPluralForm(
                    itemCount,
                    dict.common.itemsSingular,
                    dict.common.itemsPlural,
                    locale
                  )}
                  )
                </span>
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {formatLocalizedPrice(authoritativeTotal, locale)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">
                  {dict.cart.deliveryLabel}
                </span>
                <span className="font-mono uppercase tracking-[0.14em] text-success font-semibold">
                  {dict.cart.deliveryFree}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">
                  {dict.cart.taxesLabel}
                </span>
                <span className="font-mono text-muted-foreground">
                  {dict.cart.taxesIncluded}
                </span>
              </div>
            </div>

            {/* Authoritative Total */}
            <div className="pt-4 border-t border-border space-y-1">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground">
                  {dict.cart.totalLabel}
                </span>
                <span className="type-price text-2xl">
                  {formatLocalizedPrice(authoritativeTotal, locale)}
                </span>
              </div>
              <p className="type-caption text-muted-foreground text-end">
                {dict.cart.taxesNote}
              </p>
            </div>

            {/* Checkout Channels */}
            <div className="space-y-2.5 pt-2">
              {resolvedCartId && (
                <>
                  <Checkout
                    cartId={resolvedCartId}
                    totalCartPrice={authoritativeTotal}
                    itemCount={itemCount}
                  />
                  <CashCheckout
                    cartId={resolvedCartId}
                    totalCartPrice={authoritativeTotal}
                    itemCount={itemCount}
                  />
                </>
              )}

              <Button
                asChild
                variant="ghost"
                className="w-full rounded-[2px] h-10 type-label text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <LocaleLink
                  href="/products"
                  className="inline-flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  <span>{dict.cart.continueExploring}</span>
                </LocaleLink>
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
