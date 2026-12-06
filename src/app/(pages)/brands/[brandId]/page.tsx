import React from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Package } from "lucide-react"
import { getProducts, getSpecificBrand } from "@/services/productServices"
import { BrandItemI } from "@/interfaces/branditem"
import { ProductI } from "@/interfaces/product"
import { Button } from "@/components/ui/button"
import ProductCard from "@/components/products/ProductCard"
import { localizePath, pickPluralForm } from "@/i18n/config"
import { localizeBrandName } from "@/i18n/catalog-localization"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ brandId: string }>
}): Promise<Metadata> {
  const [{ brandId }, { locale, dict }] = await Promise.all([
    params,
    getServerTranslations(),
  ])
  const data = await getSpecificBrand(brandId).catch(() => null)
  const brand: BrandItemI | null = data?.data || null
  const displayName = brand?.name
    ? localizeBrandName(brand.name, locale)
    : dict.brands.detailFallbackTitle
  const description =
    locale === "ar"
      ? `استكشف منتجات ${displayName} الأصلية على NEXORA.`
      : `Explore official ${displayName} products at NEXORA.`

  return buildPageMetadata({
    path: `/brands/${brandId}`,
    title: displayName,
    description,
    locale,
  })
}

export default async function BrandItem({
  params,
}: {
  params: Promise<{ brandId: string }>
}) {
  const [{ brandId }, { locale, dict }] = await Promise.all([
    params,
    getServerTranslations(),
  ])

  const [brandRes, allProductsRes] = await Promise.all([
    getSpecificBrand(brandId).catch(() => null),
    getProducts().catch(() => ({ data: [] })),
  ])

  const brandData: BrandItemI | null = brandRes?.data || null
  const displayBrandName = brandData?.name
    ? localizeBrandName(brandData.name, locale)
    : dict.brands.detailFallbackTitle
  const allProducts: ProductI[] = Array.isArray(allProductsRes?.data)
    ? allProductsRes.data
    : []
  const filteredBrandProducts = brandData
    ? allProducts.filter((p) => p.brand?._id === brandData._id)
    : []

  return (
    <main className="min-h-screen bg-background text-foreground pb-24">
      <header className="border-b border-border bg-card/60 py-12 sm:py-16">
        <div className="editorial-container flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-start sm:items-center gap-5">
            {brandData?.image && (
              <div className="relative w-24 h-20 border border-border bg-white p-2 shrink-0 overflow-hidden">
                <Image
                  src={brandData.image}
                  alt={displayBrandName}
                  fill
                  sizes="96px"
                  className="object-contain p-2"
                />
              </div>
            )}
            <div className="space-y-2 text-start">
              <div className="flex items-center gap-2 type-eyebrow text-muted-foreground">
                <Link
                  href={localizePath("/brands", locale)}
                  className="hover:text-foreground transition-colors"
                >
                  {dict.nav.brands}
                </Link>
                <span>/</span>
                <span className="text-brass">{displayBrandName}</span>
              </div>
              <h1 className="type-h1">{displayBrandName}</h1>
              <p className="type-secondary">{dict.brands.detailSubtitle}</p>
            </div>
          </div>

          <div className="type-label text-muted-foreground border-t md:border-t-0 pt-4 md:pt-0 border-border">
            <span className="text-foreground font-semibold tabular-nums">
              {filteredBrandProducts.length}
            </span>{" "}
            {pickPluralForm(
              filteredBrandProducts.length,
              dict.categories.piecesListedSingular,
              dict.categories.piecesListedPlural,
              locale
            )}
          </div>
        </div>
      </header>

      <section className="editorial-container pt-10 sm:pt-12">
        {filteredBrandProducts.length === 0 ? (
          <div className="max-w-xl mx-auto py-16 px-6 border border-border bg-card text-center space-y-6">
            <div className="w-14 h-14 mx-auto border border-border bg-background flex items-center justify-center text-muted-foreground">
              <Package className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div className="space-y-2">
              <p className="type-eyebrow text-brass">
                {dict.brands.emptyEyebrow}
              </p>
              <h2 className="type-h2">{dict.brands.emptyHeading}</h2>
              <p className="type-secondary leading-relaxed">
                {displayBrandName} {dict.brands.emptyBodySuffix}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <Button
                asChild
                variant="outline"
                className="rounded-[2px] h-11 px-6 type-button cursor-pointer"
              >
                <Link
                  href={localizePath("/brands", locale)}
                  className="inline-flex items-center gap-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  <span>{dict.brands.allBrandsBtn}</span>
                </Link>
              </Button>
              <Button
                asChild
                className="rounded-[2px] h-11 px-6 type-button cursor-pointer"
              >
                <Link
                  href={localizePath("/products", locale)}
                  className="inline-flex items-center gap-2"
                >
                  <span>{dict.common.exploreCatalog}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBrandProducts.map((product, index) => (
              <ProductCard
                key={product._id}
                product={product}
                priority={index < 4}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
