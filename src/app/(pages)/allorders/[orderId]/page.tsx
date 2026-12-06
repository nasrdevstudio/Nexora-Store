import React from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  CreditCard,
  MapPin,
  PackageX,
  Truck,
  User,
} from "lucide-react"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { getUserOrderById } from "@/actions/order.action"
import { AccountShell } from "@/components/account/AccountShell"
import { Button } from "@/components/ui/button"
import {
  formatLocalizedDate,
  formatLocalizedPrice,
  localizePath,
  translateCategoryName,
} from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductTitle,
} from "@/i18n/catalog-localization"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"
import { normalizeProductImageUrl } from "@/lib/images"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ orderId: string }>
}): Promise<Metadata> {
  const [{ orderId }, { locale, dict }] = await Promise.all([
    params,
    getServerTranslations(),
  ])
  return buildPageMetadata({
    path: `/allorders/${orderId}`,
    title: dict.orders.detailTitle,
    description: dict.orders.pageSubtitle,
    locale,
  })
}

interface OrderDetailsPageProps {
  params: Promise<{ orderId: string }>
}

export default async function OrderDetailsPage({
  params,
}: OrderDetailsPageProps) {
  const [{ orderId }, { locale, dict }, ctx] = await Promise.all([
    params,
    getServerTranslations(),
    getAuthenticatedUserContext(),
  ])
  if (!ctx) {
    const callback = encodeURIComponent(
      localizePath(`/allorders/${orderId}`, locale)
    )
    redirect(`${localizePath("/login", locale)}?callbackUrl=${callback}`)
  }

  let order = null
  try {
    order = await getUserOrderById(orderId)
  } catch (error) {
    console.error(error)
  }

  if (!order) {
    return (
      <AccountShell
        eyebrow={`${dict.nav.clientHub} // ${dict.orders.detailTitle}`}
        title={dict.orders.detailTitle}
        subtitle={dict.orders.pageSubtitle}
        memberName={ctx.name}
        memberEmail={ctx.email}
      >
        <div className="border border-border bg-card p-10 sm:p-14 text-center space-y-5">
          <div className="w-14 h-14 mx-auto border border-border bg-background flex items-center justify-center text-muted-foreground">
            <PackageX className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="type-h2">{dict.orders.notAvailableTitle}</h2>
            <p className="type-secondary leading-relaxed">
              {dict.orders.notAvailableBody}
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            className="rounded-[2px] h-11 px-7 type-button gap-2"
          >
            <Link href={localizePath("/allorders", locale)}>
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{dict.orders.backToOrdersBtn}</span>
            </Link>
          </Button>
        </div>
      </AccountShell>
    )
  }

  const itemsSubtotal = order.cartItems.reduce(
    (sum, item) => sum + (item.price || 0) * (item.count || 1),
    0
  )

  return (
    <AccountShell
      eyebrow={`${dict.orders.detailEyebrowPrefix} #${order._id.slice(-8).toUpperCase()}`}
      title={dict.orders.detailTitle}
      subtitle={`${dict.orders.detailPlacedPrefix} ${formatLocalizedDate(
        order.createdAt,
        locale,
        "long"
      )}`}
      memberName={ctx.name}
      memberEmail={ctx.email}
      headerAction={
        <Button
          asChild
          variant="outline"
          size="sm"
          className="rounded-[2px] h-10 px-4 type-label gap-2"
        >
          <Link href={localizePath("/allorders", locale)}>
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{dict.orders.allOrdersBtn}</span>
          </Link>
        </Button>
      }
    >
      <div className="space-y-6 text-start">
        {/* Status & Meta Banner */}
        <section className="border border-border bg-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="space-y-1">
            <p className="type-eyebrow text-muted-foreground">
              {dict.orders.orderReferenceLabel}
            </p>
            <p className="text-sm font-semibold text-foreground break-all text-start">
              <bdi dir="ltr" className="font-mono">
                #{order._id.slice(-8).toUpperCase()}
              </bdi>
            </p>
            {typeof order.id === "number" && (
              <p className="type-caption text-muted-foreground">
                {dict.orders.refIdPrefix}:{" "}
                <bdi dir="ltr" className="font-mono">
                  {order.id}
                </bdi>
              </p>
            )}
          </div>

          <div className="space-y-1">
            <p className="type-eyebrow text-muted-foreground">
              {dict.orders.fulfillmentStatusLabel}
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold">
              {order.isDelivered ? (
                <>
                  <Check className="w-3.5 h-3.5 text-success" />
                  <span className="text-success">{dict.orders.statusDelivered}</span>
                </>
              ) : order.isPaid ? (
                <>
                  <Truck className="w-3.5 h-3.5 text-brass" />
                  <span className="text-brass">{dict.orders.statusPreparing}</span>
                </>
              ) : (
                <>
                  <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>{dict.orders.pendingDispatch}</span>
                </>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <p className="type-eyebrow text-muted-foreground">
              {dict.orders.paymentSettlementLabel}
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold">
              <CreditCard className="w-3.5 h-3.5 text-brass" />
              <span>
                {order.paymentMethodType === "card"
                  ? dict.orders.methodCard
                  : dict.orders.methodCash}{" "}
                ·{" "}
                {order.isPaid
                  ? dict.orders.paidTag
                  : dict.orders.onDeliveryTag}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <p className="type-eyebrow text-muted-foreground">
              {dict.orders.lastUpdatedLabel}
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-foreground">
              <Calendar className="w-3.5 h-3.5 text-brass" />
              <span>
                {formatLocalizedDate(
                  order.updatedAt || order.createdAt,
                  locale,
                  "short"
                )}
              </span>
            </div>
          </div>
        </section>

        {/* Line Items Table */}
        <section className="border border-border bg-card">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="type-h2 text-2xl">
              {dict.orders.itemizedHeading} ({order.cartItems.length})
            </h2>
            <span className="type-eyebrow text-muted-foreground">
              {dict.orders.serverVerifiedPrices}
            </span>
          </div>

          <div className="divide-y divide-border p-6">
            {order.cartItems.map((item) => {
              const coverImage = normalizeProductImageUrl(item.product.imageCover)
              const lineTotal = (item.price || 0) * (item.count || 1)
              return (
                <div
                  key={item._id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <Link
                      href={localizePath(`/products/${item.product._id}`, locale)}
                      className="relative w-16 h-20 shrink-0 bg-plinth border border-border/60 overflow-hidden"
                    >
                      {coverImage && (
                        <Image
                          src={coverImage}
                          alt={localizeProductTitle(item.product, locale)}
                          fill
                          sizes="64px"
                          className="object-contain p-1.5"
                        />
                      )}
                    </Link>
                    <div className="min-w-0 space-y-1">
                      <p className="type-eyebrow text-brass">
                        {item.product.brand?.name
                          ? localizeBrandName(item.product.brand.name, locale)
                          : translateCategoryName(item.product.category?.name, locale)}
                      </p>
                      <Link
                        href={localizePath(`/products/${item.product._id}`, locale)}
                        className="text-sm font-medium text-foreground hover:text-brass transition-colors line-clamp-2"
                      >
                        {localizeProductTitle(item.product, locale)}
                      </Link>
                      <p className="text-xs font-mono text-muted-foreground tabular-nums">
                        {formatLocalizedPrice(item.price, locale)} &times;{" "}
                        {item.count}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-end shrink-0">
                    <p className="type-price text-sm">
                      {formatLocalizedPrice(lineTotal, locale)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Bottom Summary & Destination Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Delivery & Recipient */}
          <section className="border border-border bg-card p-6 space-y-4">
            <h3 className="type-h2 text-2xl border-b border-border pb-3">
              {dict.orders.deliveryCoordinatesHeading}
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brass shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-medium text-foreground text-sm">
                    {order.shippingAddress?.details ||
                      dict.orders.addressUnavailable}
                  </p>
                  <p className="font-mono text-muted-foreground">
                    {order.shippingAddress?.city} ·{" "}
                    <bdi dir="ltr" className="font-mono">
                      {order.shippingAddress?.phone}
                    </bdi>
                  </p>
                </div>
              </div>

              {order.user && (
                <div className="flex items-start gap-2.5 pt-3 border-t border-border/70">
                  <User className="w-4 h-4 text-brass shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-medium text-foreground">
                      {order.user.name || ctx.name}
                    </p>
                    <p className="text-muted-foreground text-start">
                      <bdi dir="ltr" className="font-mono">
                        {order.user.email || ctx.email}
                      </bdi>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Financial Totals */}
          <section className="border border-border bg-card p-6 space-y-4">
            <h3 className="type-h2 text-2xl border-b border-border pb-3">
              {dict.orders.financialBreakdownHeading}
            </h3>
            <div className="space-y-2.5 text-xs font-mono">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {dict.orders.itemsSubtotalLabel}
                </span>
                <span className="tabular-nums text-foreground">
                  {formatLocalizedPrice(itemsSubtotal, locale)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {dict.orders.courierShippingLabel}
                </span>
                <span className="tabular-nums text-foreground">
                  {order.shippingPrice > 0
                    ? formatLocalizedPrice(order.shippingPrice, locale)
                    : dict.orders.shippingFree}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {dict.orders.taxesVatLabel}
                </span>
                <span className="tabular-nums text-foreground">
                  {order.taxPrice > 0
                    ? formatLocalizedPrice(order.taxPrice, locale)
                    : dict.orders.vatIncluded}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-border">
                <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  {dict.orders.totalSettled}
                </span>
                <span className="type-price text-xl">
                  {formatLocalizedPrice(order.totalOrderPrice, locale)}
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AccountShell>
  )
}
