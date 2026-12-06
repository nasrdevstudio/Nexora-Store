import React from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { BrandsI } from "@/interfaces/allbrands"
import BrandCard from "@/components/brands/BrandCard"
import { Reveal } from "@/components/motion/Reveal"
import { localizePath } from "@/i18n/config"
import { getServerTranslations } from "@/i18n/server"

interface FeaturedHousesSectionProps {
  brands: BrandsI[]
  brandCounts: Record<string, number>
}

export async function FeaturedHousesSection({
  brands,
  brandCounts,
}: FeaturedHousesSectionProps) {
  const { locale, dict } = await getServerTranslations()

  const activeHouses = brands
    .filter((b) => (brandCounts[b._id] || 0) > 0)
    .sort((a, b) => (brandCounts[b._id] || 0) - (brandCounts[a._id] || 0))
    .slice(0, 8)

  if (activeHouses.length === 0) return null

  return (
    <section className="py-20 sm:py-24 bg-background">
      <div className="editorial-container space-y-10">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-border pb-6">
            <div className="space-y-2 text-start">
              <p className="type-eyebrow text-brass">{dict.home.brandsEyebrow}</p>
              <h2 className="type-h2 tracking-tight text-foreground">
                {dict.home.brandsTitle}
              </h2>
            </div>

            <Link
              href={localizePath("/brands", locale)}
              className="editorial-link type-label text-foreground hover:text-brass transition-colors gap-2 self-start sm:self-auto"
            >
              <span>
                {dict.home.brandsExploreAllPrefix} {brands.length}{" "}
                {dict.home.brandsExploreAllSuffix}
              </span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6">
          {activeHouses.map((brand, idx) => (
            <Reveal key={brand._id} delay={(idx % 4) * 60}>
              <BrandCard
                brand={brand}
                productCount={brandCounts[brand._id] || 0}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
