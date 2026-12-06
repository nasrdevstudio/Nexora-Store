import React from "react"
import type { Metadata } from "next"
import { getAllBrands, getProducts } from "@/services/productServices"
import { BrandsI } from "@/interfaces/allbrands"
import { ProductI } from "@/interfaces/product"
import BrandsDirectoryClient from "@/components/brands/BrandsDirectoryClient"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getServerTranslations()
  return buildPageMetadata({
    path: "/brands",
    title: dict.brands.pageTitle,
    description: dict.brands.pageDescription,
    locale,
  })
}

export default async function BrandsPage() {
  const [{ dict }, brandsRes, productsRes] = await Promise.all([
    getServerTranslations(),
    getAllBrands().catch(() => ({ data: [] })),
    getProducts().catch(() => ({ data: [] })),
  ])

  const brands: BrandsI[] = Array.isArray(brandsRes?.data) ? brandsRes.data : []
  const products: ProductI[] = Array.isArray(productsRes?.data)
    ? productsRes.data
    : []

  const brandCounts: Record<string, number> = {}
  for (const p of products) {
    if (p.brand?._id) {
      brandCounts[p.brand._id] = (brandCounts[p.brand._id] || 0) + 1
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground pb-24">
      <header className="border-b border-border bg-card/60 py-12 sm:py-16">
        <div className="editorial-container flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 text-start max-w-2xl">
            <p className="type-eyebrow text-brass">{dict.brands.eyebrow}</p>
            <h1 className="type-h1">{dict.brands.heading}</h1>
            <p className="type-secondary leading-relaxed">
              {dict.brands.subtitle}
            </p>
          </div>

          <div className="type-label text-muted-foreground border-t lg:border-t-0 pt-4 lg:pt-0 border-border">
            <span className="text-foreground font-semibold tabular-nums">
              {brands.length}
            </span>{" "}
            {dict.brands.registeredBrands}
          </div>
        </div>
      </header>

      <section className="editorial-container pt-10 sm:pt-12">
        <BrandsDirectoryClient brands={brands} brandCounts={brandCounts} />
      </section>
    </main>
  )
}
