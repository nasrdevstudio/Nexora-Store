"use client"

import React from "react"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { BrandsI } from "@/interfaces/allbrands"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/provider/language-provider"
import { pickPluralForm } from "@/i18n/config"
import { localizeBrandName } from "@/i18n/catalog-localization"
import { LocaleLink } from "@/components/common/LocaleLink"

interface BrandCardProps {
  brand: BrandsI
  productCount?: number
  priority?: boolean
  className?: string
}

export default function BrandCard({
  brand,
  productCount,
  priority = false,
  className = "",
}: BrandCardProps) {
  const { locale, dict } = useLanguage()
  const displayName = localizeBrandName(brand.name, locale)

  return (
    <article
      className={cn(
        "group border border-border/80 bg-card hover:border-foreground transition-colors duration-300 flex flex-col h-full",
        className
      )}
    >
      <LocaleLink href={`/brands/${brand._id}`} className="flex-1 flex flex-col">
        <div className="relative w-full aspect-[4/3] overflow-hidden bg-white border-b border-border/60 p-6 flex items-center justify-center">
          <Image
            fill
            src={brand.image}
            alt={displayName}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className="object-contain p-5 group-hover:scale-[1.04] transition-transform duration-500 ease-out"
          />
          {typeof productCount === "number" && productCount > 0 && (
            <span className="absolute top-3 start-3 px-2 py-0.5 bg-[#141311] text-[#FAF8F4] type-eyebrow tabular-nums">
              {productCount}{" "}
              {pickPluralForm(
                productCount,
                dict.brands.itemsSingular,
                dict.brands.itemsPlural,
                locale
              )}
            </span>
          )}
        </div>

        <div className="p-4 sm:p-5 flex items-center justify-between gap-2 text-start">
          <div className="min-w-0">
            <p className="type-eyebrow text-muted-foreground">
              {dict.brands.brandCardLabel}
            </p>
            <h3 className="type-h3 text-foreground group-hover:text-brass transition-colors truncate mt-0.5">
              {displayName}
            </h3>
          </div>
          <ArrowUpRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 rtl:-scale-x-100" />
        </div>
      </LocaleLink>
    </article>
  )
}
