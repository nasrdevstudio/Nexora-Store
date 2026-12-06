import React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowRight, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getLoggedUserWishlist } from "@/actions/wishlist.action"
import { WishlistProductI } from "@/interfaces/wishlistproduct"
import ProductCard from "@/components/products/ProductCard"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { AccountShell } from "@/components/account/AccountShell"
import { localizePath, pickPluralForm } from "@/i18n/config"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getServerTranslations()
  return buildPageMetadata({
    path: "/wishlist",
    title: dict.wishlist.pageTitle,
    description: dict.wishlist.pageDescription,
    locale,
  })
}

export default async function WishlistPage() {
  const [{ locale, dict }, ctx] = await Promise.all([
    getServerTranslations(),
    getAuthenticatedUserContext(),
  ])
  if (!ctx) {
    const callback = encodeURIComponent(localizePath("/wishlist", locale))
    redirect(`${localizePath("/login", locale)}?callbackUrl=${callback}`)
  }

  let wishlistProducts: WishlistProductI[] = []

  try {
    const wishlistData = await getLoggedUserWishlist()
    wishlistProducts = Array.isArray(wishlistData?.data) ? wishlistData.data : []
  } catch (error) {
    console.error(error)
  }

  const isEmpty = wishlistProducts.length === 0

  return (
    <AccountShell
      eyebrow={dict.wishlist.eyebrow}
      title={dict.wishlist.heading}
      subtitle={dict.wishlist.subtitle}
      memberName={ctx.name}
      memberEmail={ctx.email}
      headerAction={
        <div className="type-label text-muted-foreground">
          <span className="text-foreground font-semibold tabular-nums">
            {wishlistProducts.length}
          </span>{" "}
          {pickPluralForm(
            wishlistProducts.length,
            dict.wishlist.countSingular,
            dict.wishlist.countPlural,
            locale
          )}
        </div>
      }
    >
      {isEmpty ? (
        <div className="py-16 px-6 border border-border bg-card text-center space-y-6">
          <div className="w-14 h-14 mx-auto border border-border bg-background flex items-center justify-center text-muted-foreground">
            <Heart className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="type-h2">{dict.wishlist.emptyTitle}</h2>
            <p className="type-secondary leading-relaxed">
              {dict.wishlist.emptyBody}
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
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {wishlistProducts.map((product, index) => (
            <ProductCard
              key={product._id}
              product={product}
              variant="wishlist"
              priority={index < 3}
            />
          ))}
        </div>
      )}
    </AccountShell>
  )
}
