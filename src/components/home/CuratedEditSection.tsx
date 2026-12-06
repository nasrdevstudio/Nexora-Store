"use client"

import React, { useMemo, useState } from "react"
import { ArrowRight } from "lucide-react"
import { ProductI } from "@/interfaces/product"
import ProductCard from "@/components/products/ProductCard"
import { hasValidDiscount } from "@/lib/pricing"
import { curateDefaultOrder } from "@/lib/curate"
import { Reveal } from "@/components/motion/Reveal"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/provider/language-provider"
import { LocaleLink } from "@/components/common/LocaleLink"

interface CuratedEditSectionProps {
  products: ProductI[]
}

type EditTab = "all" | "women" | "men" | "electronics" | "offers"

export function CuratedEditSection({ products }: CuratedEditSectionProps) {
  const { dict } = useLanguage()
  const [activeTab, setActiveTab] = useState<EditTab>("all")

  const tabs: { id: EditTab; label: string }[] = [
    { id: "all", label: dict.home.curatedTabAll },
    { id: "women", label: dict.home.curatedTabWomen },
    { id: "men", label: dict.home.curatedTabMen },
    { id: "electronics", label: dict.home.curatedTabElectronics },
    { id: "offers", label: dict.home.curatedTabOffers },
  ]

  const displayedProducts = useMemo(() => {
    const curated = curateDefaultOrder(products)

    if (activeTab === "women") {
      return curated.filter((p) => p.category?.name === "Women's Fashion").slice(0, 8)
    }
    if (activeTab === "men") {
      return curated.filter((p) => p.category?.name === "Men's Fashion").slice(0, 8)
    }
    if (activeTab === "electronics") {
      return curated.filter((p) => p.category?.name === "Electronics").slice(0, 8)
    }
    if (activeTab === "offers") {
      return curated.filter((p) => hasValidDiscount(p.price, p.priceAfterDiscount)).slice(0, 8)
    }

    // Deduplicate titles across "All Highlights" so 8 cards show 8 distinct silhouettes
    const seenTitles = new Set<string>()
    const highlights: ProductI[] = []
    for (const item of curated) {
      const key = (item.title || "").trim().toLowerCase()
      if (!seenTitles.has(key)) {
        seenTitles.add(key)
        highlights.push(item)
      }
      if (highlights.length >= 8) break
    }
    return highlights
  }, [products, activeTab])

  return (
    <section className="py-20 sm:py-24 border-b border-border bg-background">
      <div className="editorial-container space-y-10">
        {/* Header + Filter Tabs */}
        <Reveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-border pb-6">
            <div className="space-y-2 text-start">
              <p className="type-eyebrow text-brass">{dict.home.curatedEyebrow}</p>
              <h2 className="type-h2 tracking-tight text-foreground">
                {dict.home.curatedTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {tabs.map((tab) => {
                const active = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={active}
                    className={cn(
                      "px-4 py-2 type-label whitespace-nowrap border transition-colors cursor-pointer shrink-0",
                      active
                        ? "bg-foreground text-background border-foreground"
                        : "bg-card text-muted-foreground border-border hover:border-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>
        </Reveal>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayedProducts.map((product, index) => (
            <Reveal key={`${activeTab}-${product._id}`} delay={(index % 4) * 60}>
              <ProductCard product={product} priority={index < 4} />
            </Reveal>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="pt-4 flex justify-center">
          <LocaleLink
            href={activeTab === "offers" ? "/products?sale=1" : "/products"}
            className="inline-flex items-center gap-3 px-8 py-3.5 border border-foreground text-foreground hover:bg-foreground hover:text-background type-button transition-colors"
          >
            <span>
              {dict.home.curatedBottomCtaPrefix} ({products.length})
            </span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </LocaleLink>
        </div>
      </div>
    </section>
  )
}
