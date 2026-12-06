import React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  ArrowRight,
  Heart,
  KeyRound,
  MapPin,
  Package,
  ShieldCheck,
  UserCog,
} from "lucide-react"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { verifyCurrentToken } from "@/actions/account.action"
import { getUserAddresses } from "@/actions/address.action"
import { getUserOrders } from "@/actions/order.action"
import { getLoggedUserWishlist } from "@/actions/wishlist.action"
import { AccountShell } from "@/components/account/AccountShell"
import { Button } from "@/components/ui/button"
import {
  formatLocalizedDate,
  formatLocalizedPrice,
  localizePath,
  pickPluralForm,
} from "@/i18n/config"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getServerTranslations()
  return buildPageMetadata({
    path: "/account",
    title: dict.account.title,
    description: dict.account.subtitle,
    locale,
  })
}

export default async function AccountOverviewPage() {
  const [{ locale, dict }, ctx] = await Promise.all([
    getServerTranslations(),
    getAuthenticatedUserContext(),
  ])
  if (!ctx) {
    const callback = encodeURIComponent(localizePath("/account", locale))
    redirect(`${localizePath("/login", locale)}?callbackUrl=${callback}`)
  }

  const [ordersRes, addressesRes, wishlistRes, tokenCheckRes] =
    await Promise.allSettled([
      getUserOrders(),
      getUserAddresses(),
      getLoggedUserWishlist(),
      verifyCurrentToken(),
    ])

  const orders =
    ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value)
      ? ordersRes.value
      : []
  const addresses =
    addressesRes.status === "fulfilled" && Array.isArray(addressesRes.value.data)
      ? addressesRes.value.data
      : []
  const wishlistCount =
    wishlistRes.status === "fulfilled"
      ? typeof wishlistRes.value?.count === "number"
        ? wishlistRes.value.count
        : Array.isArray(wishlistRes.value?.data)
          ? wishlistRes.value.data.length
          : 0
      : 0
  const isTokenVerified =
    tokenCheckRes.status === "fulfilled" ? tokenCheckRes.value.valid : true

  const recentOrders = orders.slice(0, 3)
  const previewAddresses = addresses.slice(0, 2)

  return (
    <AccountShell
      eyebrow={dict.account.hubEyebrow}
      title={dict.account.title}
      subtitle={dict.account.subtitle}
      memberName={ctx.name}
      memberEmail={ctx.email}
      headerAction={
        <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-border bg-card type-label">
          <ShieldCheck
            className={`w-3.5 h-3.5 ${isTokenVerified ? "text-success" : "text-brass"}`}
          />
          <span>
            {isTokenVerified ? dict.account.verifiedSession : dict.account.activeSession}
          </span>
        </div>
      }
    >
      <div className="space-y-8 text-start">
        {/* KPI Metric Row */}
        <section
          aria-label={dict.account.metricsAria}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <Link
            href={localizePath("/allorders", locale)}
            className="group p-6 border border-border bg-card hover:border-foreground/50 transition-colors space-y-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="type-eyebrow">
                {dict.account.kpiOrdersTitle}
              </span>
              <Package className="w-4 h-4 text-brass" />
            </div>
            <p className="font-display text-4xl font-medium tabular-nums">
              {orders.length}
            </p>
            <p className="text-xs font-mono text-muted-foreground group-hover:text-foreground inline-flex items-center gap-1.5 transition-colors">
              <span>{dict.account.kpiOrdersCta}</span>
              <ArrowRight className="w-3 h-3 rtl:rotate-180" />
            </p>
          </Link>

          <Link
            href={localizePath("/account/addresses", locale)}
            className="group p-6 border border-border bg-card hover:border-foreground/50 transition-colors space-y-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="type-eyebrow">
                {dict.account.kpiAddressesTitle}
              </span>
              <MapPin className="w-4 h-4 text-brass" />
            </div>
            <p className="font-display text-4xl font-medium tabular-nums">
              {addresses.length}
            </p>
            <p className="text-xs font-mono text-muted-foreground group-hover:text-foreground inline-flex items-center gap-1.5 transition-colors">
              <span>{dict.account.kpiAddressesCta}</span>
              <ArrowRight className="w-3 h-3 rtl:rotate-180" />
            </p>
          </Link>

          <Link
            href={localizePath("/wishlist", locale)}
            className="group p-6 border border-border bg-card hover:border-foreground/50 transition-colors space-y-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="type-eyebrow">
                {dict.account.kpiWishlistTitle}
              </span>
              <Heart className="w-4 h-4 text-brass" />
            </div>
            <p className="font-display text-4xl font-medium tabular-nums">
              {wishlistCount}
            </p>
            <p className="text-xs font-mono text-muted-foreground group-hover:text-foreground inline-flex items-center gap-1.5 transition-colors">
              <span>{dict.account.kpiWishlistCta}</span>
              <ArrowRight className="w-3 h-3 rtl:rotate-180" />
            </p>
          </Link>
        </section>

        {/* Identity & Security Card */}
        <section className="border border-border bg-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="type-eyebrow text-brass">{dict.account.identityLabel}</p>
            <h2 className="type-h2">
              {ctx.name || dict.account.memberFallbackName}
            </h2>
            <p className="text-xs text-muted-foreground text-start">
              <bdi dir="ltr" className="font-mono">
                {ctx.email}
              </bdi>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              asChild
              variant="outline"
              className="rounded-[2px] h-10 px-4 type-label gap-2"
            >
              <Link href={localizePath("/account/profile", locale)}>
                <UserCog className="w-3.5 h-3.5 text-brass" />
                <span>{dict.account.editProfileBtn}</span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-[2px] h-10 px-4 type-label gap-2"
            >
              <Link href={localizePath("/changepassword", locale)}>
                <KeyRound className="w-3.5 h-3.5 text-brass" />
                <span>{dict.account.securityBtn}</span>
              </Link>
            </Button>
          </div>
        </section>

        {/* Recent Orders Preview */}
        <section className="border border-border bg-card">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-4">
            <div>
              <p className="type-eyebrow text-brass">
                {dict.account.recentActivityEyebrow}
              </p>
              <h2 className="type-h2 text-2xl">{dict.account.recentOrdersTitle}</h2>
            </div>
            <Link
              href={localizePath("/allorders", locale)}
              className="type-label text-foreground hover:text-brass inline-flex items-center gap-1.5 transition-colors"
            >
              <span>{dict.account.allOrdersLink}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-8 text-center space-y-4">
              <p className="type-secondary">{dict.account.noOrdersYet}</p>
              <Button
                asChild
                variant="outline"
                className="rounded-[2px] h-10 px-6 type-button"
              >
                <Link href={localizePath("/products", locale)}>
                  {dict.common.exploreCatalog}
                </Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-mono text-xs font-semibold tracking-wider">
                        {dict.orders.orderPrefix}{" "}
                        <bdi dir="ltr" className="font-mono">
                          #{order._id.slice(-8).toUpperCase()}
                        </bdi>
                      </span>
                      <span className="px-2 py-0.5 border border-border type-eyebrow text-muted-foreground">
                        {order.isDelivered
                          ? dict.orders.statusDelivered
                          : order.isPaid
                            ? dict.orders.statusPreparing
                            : dict.orders.statusPending}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-muted-foreground">
                      {formatLocalizedDate(order.createdAt, locale, "short")} ·{" "}
                      {order.cartItems.length}{" "}
                      {pickPluralForm(
                        order.cartItems.length,
                        dict.account.lineItemsSingular,
                        dict.account.lineItemsPlural,
                        locale
                      )}{" "}
                      ·{" "}
                      <span>
                        {order.paymentMethodType === "card"
                          ? dict.orders.methodCard
                          : dict.orders.methodCash}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="type-price text-sm">
                      {formatLocalizedPrice(order.totalOrderPrice, locale)}
                    </span>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-[2px] h-9 px-3.5 type-eyebrow"
                    >
                      <Link href={localizePath(`/allorders/${order._id}`, locale)}>
                        {dict.account.detailsBtn}
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Address Book Preview */}
        <section className="border border-border bg-card">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-4">
            <div>
              <p className="type-eyebrow text-brass">
                {dict.account.addressesPreviewEyebrow}
              </p>
              <h2 className="type-h2 text-2xl">{dict.account.savedAddressesTitle}</h2>
            </div>
            <Link
              href={localizePath("/account/addresses", locale)}
              className="type-label text-foreground hover:text-brass inline-flex items-center gap-1.5 transition-colors"
            >
              <span>{dict.account.manageAddressesLink}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>

          {previewAddresses.length === 0 ? (
            <div className="p-8 text-center space-y-4">
              <p className="type-secondary">{dict.account.noAddressesYet}</p>
              <Button
                asChild
                variant="outline"
                className="rounded-[2px] h-10 px-6 type-button"
              >
                <Link href={localizePath("/account/addresses", locale)}>
                  {dict.account.addFirstAddressBtn}
                </Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-border">
              {previewAddresses.map((addr) => (
                <div key={addr._id} className="p-5 sm:p-6 space-y-1.5 bg-card">
                  <p className="type-eyebrow text-brass">
                    {addr.name}
                  </p>
                  <p className="text-sm font-medium text-foreground">{addr.details}</p>
                  <p className="text-xs font-mono text-muted-foreground">
                    {addr.city} · <bdi dir="ltr" className="font-mono">{addr.phone}</bdi>
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AccountShell>
  )
}
