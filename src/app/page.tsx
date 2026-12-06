import React from "react"
import type { Metadata } from "next"
import { getAllBrands, getAllCategories, getProducts } from "@/services/productServices"
import { ProductI } from "@/interfaces/product"
import { allCategoriesI } from "@/interfaces/allcategories"
import { BrandsI } from "@/interfaces/allbrands"
import { hasValidDiscount } from "@/lib/pricing"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"
import { HeroShowcase } from "@/components/home/HeroShowcase"
import { BrandTicker } from "@/components/home/BrandTicker"
import { EditorialDepartments } from "@/components/home/EditorialDepartments"
import { CuratedEditSection } from "@/components/home/CuratedEditSection"
import { FlagshipCampaignSection } from "@/components/home/FlagshipCampaignSection"
import { OffersCarouselSection } from "@/components/home/OffersCarouselSection"
import { BrandStandardsSection } from "@/components/home/BrandStandardsSection"
import { FeaturedHousesSection } from "@/components/home/FeaturedHousesSection"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getServerTranslations()
  return buildPageMetadata({
    path: "/",
    title: dict.seo.defaultTitle,
    description: dict.seo.description,
    locale,
  })
}

export default async function Home() {
  const [productsRes, categoriesRes, brandsRes] = await Promise.all([
    getProducts().catch(() => ({ data: [] })),
    getAllCategories().catch(() => ({ data: [] })),
    getAllBrands().catch(() => ({ data: [] })),
  ])

  const products: ProductI[] = Array.isArray(productsRes?.data) ? productsRes.data : []
  const categories: allCategoriesI[] = Array.isArray(categoriesRes?.data)
    ? categoriesRes.data
    : []
  const brands: BrandsI[] = Array.isArray(brandsRes?.data) ? brandsRes.data : []

  // Aggregate real product counts per category and brand
  const categoryCounts: Record<string, number> = {}
  const brandCounts: Record<string, number> = {}
  for (const p of products) {
    if (p.category?._id) {
      categoryCounts[p.category._id] = (categoryCounts[p.category._id] || 0) + 1
    }
    if (p.brand?._id) {
      brandCounts[p.brand._id] = (brandCounts[p.brand._id] || 0) + 1
    }
  }

  // Deterministic 3-piece cross-category Hero Spotlight selection
  const heroCandidateWomen =
    products.find(
      (p) =>
        p.category?.name === "Women's Fashion" &&
        hasValidDiscount(p.price, p.priceAfterDiscount) &&
        p.images?.length > 1
    ) || products.find((p) => p.category?.name === "Women's Fashion")

  const heroCandidateElectronics =
    products.find(
      (p) =>
        p.category?.name === "Electronics" &&
        p.title.toLowerCase().includes("eos") &&
        p.images?.length > 1
    ) ||
    products.find((p) => p.category?.name === "Electronics" && p.price >= 3000)

  const heroCandidateMen =
    products.find(
      (p) =>
        p.category?.name === "Men's Fashion" &&
        p.price >= 2000 &&
        p.images?.length > 1
    ) || products.find((p) => p.category?.name === "Men's Fashion")

  const spotlightProducts = [
    heroCandidateMen,
    heroCandidateElectronics,
    heroCandidateWomen,
  ].filter((p): p is ProductI => Boolean(p))

  // Flagship Electronics Campaign selection
  const electronicsProducts = products.filter(
    (p) => p.category?.name === "Electronics"
  )
  const campaignLead =
    electronicsProducts.find((p) => p.title.toLowerCase().includes("eos")) ||
    electronicsProducts[0]
  const campaignSupporting = electronicsProducts
    .filter((p) => p._id !== campaignLead?._id)
    .sort((a, b) => (b.sold || 0) - (a.sold || 0))
    .slice(0, 3)

  const electronicsCategory = categories.find(
    (c) => c.name.toLowerCase() === "electronics"
  )

  // Real discounted offers
  const offerProducts = products
    .filter((p) => hasValidDiscount(p.price, p.priceAfterDiscount))
    .sort((a, b) => (b.sold || 0) - (a.sold || 0))

  // Active brands for ticker (fall back to first 14 if needed)
  const activeBrands = brands.filter((b) => (brandCounts[b._id] || 0) > 0)
  const tickerBrands = activeBrands.length >= 6 ? activeBrands : brands

  return (
    <main className="min-h-screen bg-background text-foreground">
      <HeroShowcase
        spotlightProducts={
          spotlightProducts.length > 0 ? spotlightProducts : products.slice(0, 3)
        }
        totalProducts={products.length}
        totalBrands={brands.length}
      />

      <BrandTicker brands={tickerBrands} />

      <EditorialDepartments
        categories={categories}
        categoryCounts={categoryCounts}
      />

      <CuratedEditSection products={products} />

      <FlagshipCampaignSection
        leadProduct={campaignLead}
        supportingProducts={campaignSupporting}
        electronicsCategoryId={electronicsCategory?._id}
      />

      <OffersCarouselSection offerProducts={offerProducts} />

      <BrandStandardsSection />

      <FeaturedHousesSection brands={brands} brandCounts={brandCounts} />
    </main>
  )
}
