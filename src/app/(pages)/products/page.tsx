import React from "react"
import type { Metadata } from "next"
import { ProductI } from "@/interfaces/product"
import { allCategoriesI } from "@/interfaces/allcategories"
import { BrandsI } from "@/interfaces/allbrands"
import { getAllBrands, getAllCategories, getProducts } from "@/services/productServices"
import ProductCatalogClient from "@/components/products/ProductCatalogClient"
import { pickPluralForm } from "@/i18n/config"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getServerTranslations()
  return buildPageMetadata({
    path: "/products",
    title: dict.catalog.pageTitle,
    description: dict.catalog.pageDescription,
    locale,
  })
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string
    category?: string
    brand?: string
    sort?: string
    sale?: string
  }>
}) {
  const [{ locale, dict }, resolvedParams, productsRes, categoriesRes, brandsRes] =
    await Promise.all([
      getServerTranslations(),
      searchParams,
      getProducts().catch(() => ({ data: [] })),
      getAllCategories().catch(() => ({ data: [] })),
      getAllBrands().catch(() => ({ data: [] })),
    ])

  const products: ProductI[] = Array.isArray(productsRes?.data) ? productsRes.data : []
  const categories: allCategoriesI[] = Array.isArray(categoriesRes?.data)
    ? categoriesRes.data
    : []
  const brands: BrandsI[] = Array.isArray(brandsRes?.data) ? brandsRes.data : []

  const activeCategoryCount = categories.filter((c) =>
    products.some((p) => p.category?._id === c._id)
  ).length

  return (
    <main className="min-h-screen bg-background text-foreground pb-24">
      {/* Editorial Masthead */}
      <header className="border-b border-border bg-card/60 py-12 sm:py-16">
        <div className="editorial-container">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 text-start max-w-2xl">
              <p className="type-eyebrow text-brass">{dict.catalog.eyebrow}</p>
              <h1 className="type-h1 tracking-tight">{dict.catalog.heading}</h1>
              <p className="type-body text-muted-foreground">
                {dict.catalog.subtitlePrefix} {products.length}{" "}
                {dict.catalog.subtitleMid}
              </p>
            </div>

            <div className="flex items-center gap-6 type-label text-muted-foreground border-t lg:border-t-0 pt-4 lg:pt-0 border-border">
              <div>
                <span className="text-foreground font-semibold tabular-nums">
                  {products.length}
                </span>{" "}
                {pickPluralForm(
                  products.length,
                  dict.common.pieceCapital,
                  dict.common.piecesCapital,
                  locale
                )}
              </div>
              <span className="text-border">|</span>
              <div>
                <span className="text-foreground font-semibold tabular-nums">
                  {activeCategoryCount}
                </span>{" "}
                {dict.catalog.activeDepartments}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Catalog Workspace */}
      <section className="editorial-container pt-8 sm:pt-10">
        <ProductCatalogClient
          initialProducts={products}
          categories={categories}
          brands={brands}
          initialQuery={resolvedParams.q || ""}
          initialCategory={resolvedParams.category || "all"}
          initialBrand={resolvedParams.brand || "all"}
          initialSort={resolvedParams.sort || "featured"}
          initialSaleOnly={
            resolvedParams.sale === "1" || resolvedParams.sale === "true"
          }
        />
      </section>
    </main>
  )
}
