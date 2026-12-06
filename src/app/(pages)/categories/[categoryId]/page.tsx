import React from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Package } from "lucide-react"
import { getAllCategories, getProducts, getSpecificCategory } from "@/services/productServices"
import { CategoryItemI } from "@/interfaces/categoryitem"
import { ProductI } from "@/interfaces/product"
import { allCategoriesI } from "@/interfaces/allcategories"
import { Button } from "@/components/ui/button"
import ProductCard from "@/components/products/ProductCard"
import { localizePath, pickPluralForm, translateCategoryName } from "@/i18n/config"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoryId: string }>
}): Promise<Metadata> {
  const [{ categoryId }, { locale, dict }] = await Promise.all([
    params,
    getServerTranslations(),
  ])
  const data = await getSpecificCategory(categoryId).catch(() => null)
  const category: CategoryItemI | null = data?.data || null
  const displayName = category?.name
    ? translateCategoryName(category.name, locale)
    : dict.categories.departmentCardLabel
  const description =
    locale === "ar"
      ? `استكشف منتجات قسم ${displayName} المختارة في NEXORA.`
      : `Explore curated ${displayName} products at NEXORA.`

  return buildPageMetadata({
    path: `/categories/${categoryId}`,
    title: displayName,
    description,
    locale,
  })
}

export default async function CategoryItem({
  params,
}: {
  params: Promise<{ categoryId: string }>
}) {
  const [{ categoryId }, { locale, dict }] = await Promise.all([
    params,
    getServerTranslations(),
  ])

  const [categoryRes, allProductsRes, allCategoriesRes] = await Promise.all([
    getSpecificCategory(categoryId).catch(() => null),
    getProducts().catch(() => ({ data: [] })),
    getAllCategories().catch(() => ({ data: [] })),
  ])

  const categoryData: CategoryItemI | null = categoryRes?.data || null
  const displayCategoryName = categoryData?.name
    ? translateCategoryName(categoryData.name, locale)
    : dict.categories.departmentCardLabel
  const allProducts: ProductI[] = Array.isArray(allProductsRes?.data)
    ? allProductsRes.data
    : []
  const allCategories: allCategoriesI[] = Array.isArray(allCategoriesRes?.data)
    ? allCategoriesRes.data
    : []

  const filteredCategoryProducts = categoryData
    ? allProducts.filter((p) => p.category?._id === categoryData._id)
    : []

  const suggestedCategories = allCategories.filter((c) =>
    allProducts.some((p) => p.category?._id === c._id)
  )

  return (
    <main className="min-h-screen bg-background text-foreground pb-24">
      {/* Department Hero Header */}
      <header className="border-b border-border bg-card/60 py-12 sm:py-16">
        <div className="editorial-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex items-start sm:items-center gap-5">
              {categoryData?.image && (
                <div className="relative w-20 h-24 sm:w-24 sm:h-28 border border-border bg-plinth shrink-0 overflow-hidden">
                  <Image
                    src={categoryData.image}
                    alt={displayCategoryName}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="space-y-2 text-start">
                <div className="flex items-center gap-2 type-eyebrow text-muted-foreground">
                  <Link
                    href={localizePath("/categories", locale)}
                    className="hover:text-foreground transition-colors"
                  >
                    {dict.categories.allDepartmentsBtn}
                  </Link>
                  <span>/</span>
                  <span className="text-brass">{displayCategoryName}</span>
                </div>
                <h1 className="type-h1">{displayCategoryName}</h1>
                <p className="type-secondary max-w-xl">
                  {dict.categories.detailSubtitle}
                </p>
              </div>
            </div>

            <div className="type-label text-muted-foreground border-t md:border-t-0 pt-4 md:pt-0 border-border">
              <span className="text-foreground font-semibold tabular-nums">
                {filteredCategoryProducts.length}
              </span>{" "}
              {pickPluralForm(
                filteredCategoryProducts.length,
                dict.categories.piecesListedSingular,
                dict.categories.piecesListedPlural,
                locale
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <section className="editorial-container pt-10 sm:pt-12">
        {filteredCategoryProducts.length === 0 ? (
          <div className="max-w-xl mx-auto py-16 px-6 border border-border bg-card text-center space-y-6">
            <div className="w-14 h-14 mx-auto border border-border bg-background flex items-center justify-center text-muted-foreground">
              <Package className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div className="space-y-2">
              <p className="type-eyebrow text-brass">
                {dict.categories.emptyEyebrow}
              </p>
              <h2 className="type-h2">{dict.categories.emptyHeading}</h2>
              <p className="type-secondary leading-relaxed">
                {displayCategoryName} {dict.categories.emptyBodySuffix}
              </p>
            </div>

            {suggestedCategories.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {suggestedCategories.map((cat) => (
                  <Link
                    key={cat._id}
                    href={localizePath(`/categories/${cat._id}`, locale)}
                    className="px-3.5 py-1.5 border border-border bg-background hover:border-foreground text-xs font-medium transition-colors"
                  >
                    {translateCategoryName(cat.name, locale)}
                  </Link>
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <Button
                asChild
                variant="outline"
                className="rounded-[2px] h-11 px-6 type-button cursor-pointer"
              >
                <Link
                  href={localizePath("/categories", locale)}
                  className="inline-flex items-center gap-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  <span>{dict.categories.allDepartmentsBtn}</span>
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
                  <span>{dict.categories.browseFullCatalog}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCategoryProducts.map((product, index) => (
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
