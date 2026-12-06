import React from "react"
import type { Metadata } from "next"
import { getAllCategories, getProducts } from "@/services/productServices"
import { allCategoriesI } from "@/interfaces/allcategories"
import { ProductI } from "@/interfaces/product"
import CategoryCard from "@/components/categories/CategoryCard"
import {
  buildPageMetadata,
  getServerTranslations,
} from "@/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getServerTranslations()
  return buildPageMetadata({
    path: "/categories",
    title: dict.categories.pageTitle,
    description: dict.categories.pageDescription,
    locale,
  })
}

export default async function CategoriesPage() {
  const [{ dict }, categoryRes, productsRes] = await Promise.all([
    getServerTranslations(),
    getAllCategories().catch(() => ({ data: [] })),
    getProducts().catch(() => ({ data: [] })),
  ])

  const categories: allCategoriesI[] = Array.isArray(categoryRes?.data)
    ? categoryRes.data
    : []
  const products: ProductI[] = Array.isArray(productsRes?.data)
    ? productsRes.data
    : []

  const counts = new Map<string, number>()
  for (const p of products) {
    if (p.category?._id) {
      counts.set(p.category._id, (counts.get(p.category._id) || 0) + 1)
    }
  }

  const activeCategories = categories.filter((c) => (counts.get(c._id) || 0) > 0)
  const additionalCategories = categories.filter((c) => (counts.get(c._id) || 0) === 0)

  return (
    <main className="min-h-screen bg-background text-foreground pb-24">
      {/* Masthead */}
      <header className="border-b border-border bg-card/60 py-12 sm:py-16">
        <div className="editorial-container flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 text-start max-w-2xl">
            <p className="type-eyebrow text-brass">{dict.categories.eyebrow}</p>
            <h1 className="type-h1">{dict.categories.heading}</h1>
            <p className="type-secondary leading-relaxed">
              {dict.categories.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-6 type-label text-muted-foreground border-t lg:border-t-0 pt-4 lg:pt-0 border-border">
            <div>
              <span className="text-foreground font-semibold tabular-nums">
                {activeCategories.length}
              </span>{" "}
              {dict.categories.activeCollections}
            </div>
            <span className="text-border">|</span>
            <div>
              <span className="text-foreground font-semibold tabular-nums">
                {categories.length}
              </span>{" "}
              {dict.categories.totalDepartments}
            </div>
          </div>
        </div>
      </header>

      <div className="editorial-container pt-10 sm:pt-14 space-y-16">
        {/* Active Collections */}
        {activeCategories.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-baseline justify-between border-b border-border pb-3">
              <h2 className="type-h2">{dict.categories.activeHeading}</h2>
              <span className="type-label text-brass tabular-nums">
                {activeCategories.length} {dict.categories.liveSuffix}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeCategories.map((category, idx) => (
                <CategoryCard
                  key={category._id}
                  category={category}
                  productCount={counts.get(category._id) || 0}
                  priority={idx < 3}
                />
              ))}
            </div>
          </section>
        )}

        {/* Additional Departments */}
        {additionalCategories.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-baseline justify-between border-b border-border pb-3">
              <h2 className="type-h2 text-muted-foreground">
                {dict.categories.extendedHeading}
              </h2>
              <span className="type-label text-muted-foreground tabular-nums">
                {additionalCategories.length} {dict.categories.departmentsSuffix}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {additionalCategories.map((category) => (
                <CategoryCard
                  key={category._id}
                  category={category}
                  productCount={0}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
