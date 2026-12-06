import React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Star,
  StarHalf,
  Truck,
} from "lucide-react"
import { getProducts, getSpecificProduct } from "@/services/productServices"
import { ProductI } from "@/interfaces/product"
import { Button } from "@/components/ui/button"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import ProductCard from "@/components/products/ProductCard"
import ProductImageGallery from "@/components/products/ProductImageGallery"
import ProductInteractiveActions from "@/components/products/ProductInteractiveActions"
import ProductDetailsTabs from "@/components/products/ProductDetailsTabs"
import {
  getDiscountPercent,
  getEffectivePrice,
  hasValidDiscount,
  isFashionCategory,
} from "@/lib/pricing"
import {
  formatLocalizedPrice,
  localizePath,
  translateCategoryName,
} from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductDescription,
  localizeProductTitle,
} from "@/i18n/catalog-localization"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ productId: string }>
}): Promise<Metadata> {
  const [{ locale, dict }, { productId }] = await Promise.all([
    getServerTranslations(),
    params,
  ])
  const data = await getSpecificProduct(productId).catch(() => null)
  const product: ProductI | null = data?.data || null
  if (!product) {
    return { title: dict.product.notFoundTitle }
  }
  const localizedTitle = localizeProductTitle(product, locale)
  const localizedDescription = localizeProductDescription(product, locale)
  const baseMeta = await buildPageMetadata({
    path: `/products/${productId}`,
    title: localizedTitle,
    description:
      localizedDescription.slice(0, 155) || `${localizedTitle} — NEXORA`,
    locale,
  })
  return {
    ...baseMeta,
    openGraph: {
      ...baseMeta.openGraph,
      images: product.imageCover ? [{ url: product.imageCover }] : undefined,
    },
  }
}

export default async function ProductDetails({
  params,
}: {
  params: Promise<{ productId: string }>
}) {
  const [{ locale, dict }, { productId }] = await Promise.all([
    getServerTranslations(),
    params,
  ])
  const data = await getSpecificProduct(productId).catch(() => null)
  const productData: ProductI | null = data?.data || null

  if (!productData) {
    return (
      <main className="min-h-[75vh] flex items-center justify-center p-8 bg-background text-foreground">
        <div className="max-w-md w-full border border-border bg-card p-10 text-center space-y-5">
          <p className="type-eyebrow text-brass">{dict.product.notFoundTitle}</p>
          <h1 className="type-h1">{dict.product.notFoundTitle}</h1>
          <p className="type-body text-muted-foreground">
            {dict.product.notFoundSubtitle}
          </p>
          <Button
            asChild
            variant="outline"
            className="rounded-[2px] h-11 px-6 type-button cursor-pointer"
          >
            <Link
              href={localizePath("/products", locale)}
              className="inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{dict.common.exploreCatalog}</span>
            </Link>
          </Button>
        </div>
      </main>
    )
  }

  const allProductsData = await getProducts().catch(() => ({ data: [] }))
  const allProducts: ProductI[] = Array.isArray(allProductsData?.data)
    ? allProductsData.data
    : []
  const relatedProducts = allProducts
    .filter(
      (p) => p.category?._id === productData.category?._id && p._id !== productData._id
    )
    .slice(0, 4)

  const discounted = hasValidDiscount(productData.price, productData.priceAfterDiscount)
  const effectivePrice = getEffectivePrice(productData)
  const discountPct = getDiscountPercent(
    productData.price,
    productData.priceAfterDiscount
  )
  const fashion = isFashionCategory(productData.category?.name)
  const isOutOfStock = (productData.quantity ?? 0) <= 0
  const localizedCatName = translateCategoryName(productData.category?.name, locale)
  const localizedTitle = localizeProductTitle(productData, locale)
  const localizedDescription = localizeProductDescription(productData, locale)
  const localizedBrandName = localizeBrandName(productData.brand?.name, locale)

  const images = [
    productData.imageCover,
    ...(productData.images || []).filter(
      (img) => img && img !== productData.imageCover
    ),
  ].filter(Boolean)

  const renderStars = (rating = 0) => {
    return [...Array(5)].map((_, index) => {
      const starValue = index + 1
      if (rating >= starValue) {
        return <Star key={index} className="w-3.5 h-3.5 text-brass fill-brass" />
      }
      if (rating >= starValue - 0.5) {
        return (
          <StarHalf
            key={index}
            className="w-3.5 h-3.5 text-brass fill-brass rtl:-scale-x-100"
          />
        )
      }
      return <Star key={index} className="w-3.5 h-3.5 text-muted-foreground/30" />
    })
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: localizedTitle,
    image: images,
    description: localizedDescription,
    sku: productData._id,
    brand: productData.brand?.name
      ? { "@type": "Brand", name: localizedBrandName }
      : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "EGP",
      price: effectivePrice,
      availability:
        productData.quantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb Bar */}
      <div className="border-b border-border bg-card/50 py-3.5">
        <div className="editorial-container">
          <Breadcrumb>
            <BreadcrumbList className="type-label">
              <BreadcrumbItem>
                <BreadcrumbLink
                  href={localizePath("/", locale)}
                  className="hover:text-foreground transition-colors"
                >
                  {dict.common.home}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink
                  href={localizePath("/products", locale)}
                  className="hover:text-foreground transition-colors"
                >
                  {dict.product.catalogBreadcrumb}
                </BreadcrumbLink>
              </BreadcrumbItem>
              {productData.category && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      href={localizePath(
                        `/categories/${productData.category._id}`,
                        locale
                      )}
                      className="hover:text-foreground transition-colors"
                    >
                      {localizedCatName}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                </>
              )}
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="text-foreground font-medium line-clamp-1 max-w-[180px] sm:max-w-md">
                  {localizedTitle}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      {/* Main 12-Col Showcase */}
      <main className="editorial-container pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Gallery (7 cols) */}
          <div className="lg:col-span-7">
            <ProductImageGallery
              images={images}
              title={localizedTitle}
              isFashion={fashion}
            />
          </div>

          {/* Sticky Product Dossier (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6 text-start">
            {/* Brand & Department Eyebrows */}
            <div className="flex flex-wrap items-center gap-2.5 type-eyebrow">
              {productData.brand?.name && (
                <Link
                  href={localizePath(`/brands/${productData.brand._id}`, locale)}
                  className="px-2.5 py-1 border border-border bg-card text-brass hover:border-foreground transition-colors"
                >
                  {localizedBrandName}
                </Link>
              )}
              {productData.category?.name && (
                <Link
                  href={localizePath(
                    `/categories/${productData.category._id}`,
                    locale
                  )}
                  className="px-2.5 py-1 border border-border bg-muted/40 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {localizedCatName}
                </Link>
              )}
              {discounted && (
                <span className="px-2.5 py-1 bg-destructive-surface text-destructive-foreground">
                  {dict.common.saveBadge} <bdi dir="ltr">{discountPct}%</bdi>
                </span>
              )}
            </div>

            {/* Localized Product Title */}
            <h1 className="type-h1 text-foreground">{localizedTitle}</h1>

            {/* Rating & Delivery Telemetry */}
            <div className="flex flex-wrap items-center gap-4 type-caption text-muted-foreground pb-4 border-b border-border">
              {(productData.ratingsAverage ?? 0) > 0 ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {renderStars(productData.ratingsAverage)}
                  </div>
                  <span className="text-foreground font-semibold tabular-nums">
                    {productData.ratingsAverage.toFixed(1)}
                  </span>
                  <span className="tabular-nums">
                    ({productData.ratingsQuantity} {dict.product.reviewsSuffix})
                  </span>
                </div>
              ) : (
                <span className="type-eyebrow text-brass">
                  {dict.product.newArrival}
                </span>
              )}

              <span className="text-border">|</span>

              <span className="tabular-nums">
                <strong className="text-foreground">{productData.sold || 0}</strong>{" "}
                {dict.product.deliveredSuffix}
              </span>
            </div>

            {/* Pricing Plaque */}
            <div className="p-5 border border-border bg-card space-y-2">
              <p className="type-eyebrow text-muted-foreground">
                {dict.product.officialPrice}
              </p>
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="type-price text-3xl sm:text-4xl tracking-tight text-foreground">
                  {formatLocalizedPrice(effectivePrice, locale)}
                </span>
                {discounted && (
                  <span className="type-price text-base font-normal text-muted-foreground line-through">
                    {formatLocalizedPrice(productData.price, locale)}
                  </span>
                )}
              </div>
              <p className="type-caption text-muted-foreground">
                {dict.product.vatNote}
              </p>
            </div>

            {/* Stock Indicator */}
            <div className="flex items-center justify-between type-caption">
              {!isOutOfStock ? (
                <span className="inline-flex items-center gap-2 text-success font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span className="tabular-nums">
                    {dict.product.inStockPrefix} ({productData.quantity}{" "}
                    {dict.product.unitsReady})
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 text-destructive font-medium">
                  <span className="w-2 h-2 rounded-full bg-destructive" />
                  <span>{dict.product.currentlySoldOut}</span>
                </span>
              )}
              <span className="text-muted-foreground">{dict.product.dispatch24h}</span>
            </div>

            {/* Actions */}
            <ProductInteractiveActions
              productId={productData._id}
              productTitle={localizedTitle}
              isOutOfStock={isOutOfStock}
            />

            {/* Short Description */}
            {localizedDescription && (
              <p className="type-body text-muted-foreground pt-2 border-t border-border/70 line-clamp-4 whitespace-pre-line">
                {localizedDescription}
              </p>
            )}

            {/* Service Pillars */}
            <div className="grid grid-cols-3 gap-px bg-border border border-border pt-0">
              <div className="bg-card p-3.5 text-center space-y-1">
                <Truck className="w-4 h-4 text-brass mx-auto" strokeWidth={1.6} />
                <p className="text-xs sm:text-[13px] font-semibold text-foreground">
                  {dict.product.pillarDeliveryTitle}
                </p>
                <p className="type-caption text-muted-foreground">
                  {dict.product.pillarDeliverySub}
                </p>
              </div>
              <div className="bg-card p-3.5 text-center space-y-1">
                <RotateCcw className="w-4 h-4 text-brass mx-auto" strokeWidth={1.6} />
                <p className="text-xs sm:text-[13px] font-semibold text-foreground">
                  {dict.product.pillarReturnsTitle}
                </p>
                <p className="type-caption text-muted-foreground">
                  {dict.product.pillarReturnsSub}
                </p>
              </div>
              <div className="bg-card p-3.5 text-center space-y-1">
                <ShieldCheck className="w-4 h-4 text-brass mx-auto" strokeWidth={1.6} />
                <p className="text-xs sm:text-[13px] font-semibold text-foreground">
                  {dict.product.pillarAuthTitle}
                </p>
                <p className="type-caption text-muted-foreground">
                  {dict.product.pillarAuthSub}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Extended Dossier Tabs */}
        <ProductDetailsTabs product={productData} />

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 pt-12 border-t border-border space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5 text-start">
                <p className="type-eyebrow text-brass">
                  {dict.product.relatedEyebrow}
                </p>
                <h2 className="type-h2 tracking-tight">
                  {dict.product.relatedTitlePrefix} {localizedCatName}
                </h2>
              </div>
              <Link
                href={localizePath(
                  `/categories/${productData.category._id}`,
                  locale
                )}
                className="editorial-link type-label text-foreground hover:text-brass transition-colors gap-1.5 self-start sm:self-auto"
              >
                <span>{dict.common.viewAll}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item._id} product={item} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
