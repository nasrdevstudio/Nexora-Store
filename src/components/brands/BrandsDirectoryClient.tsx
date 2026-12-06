"use client"

import React, { useMemo, useState } from "react"
import { Search, X } from "lucide-react"
import { BrandsI } from "@/interfaces/allbrands"
import { Input } from "@/components/ui/input"
import BrandCard from "@/components/brands/BrandCard"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/provider/language-provider"
import { localizeBrandName } from "@/i18n/catalog-localization"

interface BrandsDirectoryClientProps {
  brands: BrandsI[]
  brandCounts: Record<string, number>
}

export default function BrandsDirectoryClient({
  brands,
  brandCounts,
}: BrandsDirectoryClientProps) {
  const { dict } = useLanguage()
  const [query, setQuery] = useState("")
  const [activeOnly, setActiveOnly] = useState(false)

  const filtered = useMemo(() => {
    let list = [...brands]
    if (activeOnly) {
      list = list.filter((b) => (brandCounts[b._id] || 0) > 0)
    }
    if (query.trim()) {
      const q = query.toLowerCase().trim()
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          localizeBrandName(b.name, "ar").toLowerCase().includes(q)
      )
    }
    return list.sort((a, b) => (brandCounts[b._id] || 0) - (brandCounts[a._id] || 0))
  }, [brands, brandCounts, query, activeOnly])

  return (
    <div className="space-y-8">
      {/* Search & Filter Strip */}
      <div className="border border-border bg-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted-foreground absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.brands.searchPlaceholder}
            aria-label={dict.brands.searchPlaceholder}
            className="ps-10 pe-9 h-10 rounded-[2px] bg-background border-border text-sm shadow-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={dict.catalog.clearSearchAria}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveOnly(false)}
            className={cn(
              "px-3.5 py-2 type-label border transition-colors cursor-pointer",
              !activeOnly
                ? "bg-foreground text-background border-foreground"
                : "bg-background text-muted-foreground border-border hover:text-foreground"
            )}
          >
            {dict.brands.allBrandsTab} ({brands.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveOnly(true)}
            className={cn(
              "px-3.5 py-2 type-label border transition-colors cursor-pointer",
              activeOnly
                ? "bg-foreground text-background border-foreground"
                : "bg-background text-muted-foreground border-border hover:text-foreground"
            )}
          >
            {dict.brands.liveStockTab}
          </button>
        </div>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="py-16 border border-dashed border-border bg-card/50 text-center space-y-2">
          <p className="type-h3">{dict.brands.noBrandsTitle}</p>
          <p className="type-secondary">
            {dict.brands.noBrandsBodyPrefix} {brands.length}{" "}
            {dict.brands.noBrandsBodySuffix}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
          {filtered.map((brand, idx) => (
            <BrandCard
              key={brand._id}
              brand={brand}
              productCount={brandCounts[brand._id] || 0}
              priority={idx < 8}
            />
          ))}
        </div>
      )}
    </div>
  )
}
