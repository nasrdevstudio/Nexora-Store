import React from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  CreditCard,
  MapPin,
  Package,
  Truck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { getUserOrders } from "@/actions/order.action"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { Order } from "@/interfaces/order"
import {
  formatLocalizedDate,
  formatLocalizedPrice,
  localizePath,
  pickPluralForm,
  translateCategoryName,
} from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductTitle,
} from "@/i18n/catalog-localization"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"
import { normalizeProductImageUrl } from "@/lib/images"
import { AccountShell } from "@/components/account/AccountShell"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getServerTranslations()
  return buildPageMetadata({
    path: "/allorders",
    title: dict.orders.pageTitle,
    description: dict.orders.pageSubtitle,
    locale,
  })
}

export default async function OrdersPage() {
  const [{ locale, dict }, ctx] = await Promise.all([
    getServerTranslations(),
    getAuthenticatedUserContext(),
  ])
  if (!ctx) {
    const callback = encodeURIComponent(localizePath("/allorders", locale))
    redirect(`${localizePath("/login", locale)}?callbackUrl=${callback}`)
  }

  let orders: Order[] = []

  try {
    orders = await getUserOrders()
  } catch (error) {
    console.error(error)
  }

  const getOrderStatus = (order: Order) => {
    if (order.isDelivered) {
      return {
        label: dict.orders.statusDelivered,
        className: "border-success/40 bg-success/10 text-success",
        icon: Check,
      }
    }
    if (order.isPaid) {
      return {
        label: dict.orders.statusPreparing,
        className: "border-brass/40 bg-brass/10 text-brass",
        icon: Truck,
      }
    }
    return {
      label: dict.orders.statusPending,
      className: "border-border bg-muted text-muted-foreground",
      icon: Clock,
    }
  }

  return (
    <AccountShell
      eyebrow={dict.orders.eyebrow}
      title={dict.orders.pageTitle}
      subtitle={dict.orders.pageSubtitle}
      memberName={ctx.name}
      memberEmail={ctx.email}
      headerAction={
        <div className="type-label text-muted-foreground">
          <span className="text-foreground font-semibold tabular-nums">
            {orders.length}
          </span>{" "}
          {pickPluralForm(
            orders.length,
            dict.orders.ordersPlacedSingular,
            dict.orders.ordersPlacedPlural,
            locale
          )}
        </div>
      }
    >
      {orders.length === 0 ? (
        <div className="py-16 px-6 border border-border bg-card text-center space-y-6">
          <div className="w-14 h-14 mx-auto border border-border bg-background flex items-center justify-center text-muted-foreground">
            <Package className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="type-h2">{dict.orders.emptyTitle}</h2>
            <p className="type-secondary leading-relaxed">
              {dict.orders.emptyBody}
            </p>
          </div>
          <Button
            asChild
            className="rounded-[2px] h-11 px-8 type-button cursor-pointer gap-2"
          >
            <Link href={localizePath("/products", locale)}>
              <span>{dict.common.exploreCatalog}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const status = getOrderStatus(order)
            const StatusIcon = status.icon
            return (
              <article
                key={order._id}
                className="border border-border bg-card overflow-hidden"
              >
                {/* Receipt Header */}
                <div className="px-6 py-5 border-b border-border bg-muted/25 flex flex-col md:flex-row md:items-center justify-between gap-4 text-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="font-mono text-sm sm:text-base font-semibold tracking-wider text-foreground">
                        {dict.orders.orderPrefix}{" "}
                        <bdi dir="ltr" className="font-mono">
                          #{order._id.slice(-8).toUpperCase()}
                        </bdi>
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 border type-eyebrow ${status.className}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        <span>{status.label}</span>
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 border type-eyebrow ${
                          order.isPaid
                            ? "border-success/40 bg-success/10 text-success"
                            : "border-border bg-background text-muted-foreground"
                        }`}
                      >
                        {order.isPaid
                          ? dict.orders.statusPaid
                          : dict.orders.statusAwaitingSettlement}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 type-caption text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-brass" />
                        <span>
                          {formatLocalizedDate(order.createdAt, locale, "short")}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-brass" />
                        <span>
                          {order.paymentMethodType === "card"
                            ? dict.orders.methodCard
                            : dict.orders.methodCash}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-brass" />
                        <span>{order.shippingAddress?.city}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-5">
                    <div className="text-start md:text-end">
                      <p className="type-eyebrow text-muted-foreground">
                        {dict.orders.totalSettled}
                      </p>
                      <p className="type-price text-xl sm:text-2xl mt-0.5">
                        {formatLocalizedPrice(order.totalOrderPrice, locale)}
                      </p>
                    </div>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-[2px] h-9 px-3.5 type-eyebrow gap-1.5 shrink-0"
                    >
                      <Link href={localizePath(`/allorders/${order._id}`, locale)}>
                        <span>{dict.orders.receiptBtn}</span>
                        <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Line Items Preview */}
                <div className="p-6 space-y-5">
                  <div className="divide-y divide-border/70">
                    {order.cartItems.map((item) => {
                      const coverImage = normalizeProductImageUrl(
                        item.product.imageCover
                      )
                      return (
                        <div
                          key={item._id}
                          className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0 text-start"
                        >
                          <Link
                            href={localizePath(`/products/${item.product._id}`, locale)}
                            className="relative w-14 h-18 shrink-0 bg-plinth border border-border/60 overflow-hidden"
                          >
                            {coverImage && (
                              <Image
                                src={coverImage}
                                alt={localizeProductTitle(item.product, locale)}
                                fill
                                sizes="56px"
                                className="object-contain p-1.5"
                              />
                            )}
                          </Link>

                          <div className="flex-1 min-w-0 space-y-1">
                            <p className="type-eyebrow text-brass">
                              {item.product.brand?.name
                                ? localizeBrandName(item.product.brand.name, locale)
                                : translateCategoryName(item.product.category?.name, locale)}
                            </p>
                            <Link
                              href={localizePath(`/products/${item.product._id}`, locale)}
                              className="text-sm font-medium text-foreground hover:text-brass transition-colors line-clamp-1 block"
                            >
                              {localizeProductTitle(item.product, locale)}
                            </Link>
                            <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground tabular-nums">
                              <span>
                                {dict.orders.qtyPrefix}: {item.count}
                              </span>
                              <span className="text-foreground font-semibold">
                                {formatLocalizedPrice(item.price, locale)}
                              </span>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Shipping Destination */}
                  <div className="p-4 border border-border bg-background flex items-start gap-3 text-start">
                    <MapPin className="w-4 h-4 text-brass shrink-0 mt-0.5" />
                    <div className="text-xs space-y-0.5">
                      <p className="type-eyebrow text-muted-foreground">
                        {dict.orders.deliveryDestination}
                      </p>
                      <p className="text-foreground font-medium">
                        {order.shippingAddress?.details}
                      </p>
                      <p className="text-muted-foreground type-caption">
                        {order.shippingAddress?.city} ·{" "}
                        <bdi dir="ltr" className="font-mono">
                          {order.shippingAddress?.phone}
                        </bdi>
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </AccountShell>
  )
}
