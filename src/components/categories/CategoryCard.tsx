"use client"

import React from "react"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { allCategoriesI } from "@/interfaces/allcategories"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/provider/language-provider"
import { pickPluralForm, translateCategoryName } from "@/i18n/config"
import { LocaleLink } from "@/components/common/LocaleLink"

interface CategoryCardProps {
  category: allCategoriesI
  productCount?: number
  priority?: boolean
  className?: string
}

export default function CategoryCard({
  category,
  productCount,
  priority = false,
  className = "",
}: CategoryCardProps) {
  const { locale, dict } = useLanguage()
  const localizedName = translateCategoryName(category.name, locale)

  return (
    <article
      className={cn(
        "group border border-border/80 bg-card hover:border-foreground transition-colors duration-300 flex flex-col h-full",
        className
      )}
    >
      <LocaleLink href={`/categories/${category._id}`} className="flex-1 flex flex-col">
        <div className="relative w-full aspect-[4/3] overflow-hidden bg-plinth border-b border-border/60">
          <Image
            fill
            src={category.image}
            alt={localizedName}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            priority={priority}
            className="object-cover object-[50%_20%] group-hover:scale-[1.04] transition-transform duration-500 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent opacity-70 group-hover:opacity-50 transition-opacity" />

          {typeof productCount === "number" && (
            <span className="absolute top-3 start-3 px-2.5 py-1 bg-background/90 backdrop-blur-sm border border-border type-eyebrow text-foreground tabular-nums">
              {productCount}{" "}
              {pickPluralForm(
                productCount,
                dict.common.piecesSingular,
                dict.common.piecesPlural,
                locale
              )}
            </span>
          )}
        </div>

        <div className="p-5 flex items-center justify-between gap-3 text-start">
          <div>
            <p className="type-eyebrow text-muted-foreground">
              {dict.categories.departmentCardLabel}
            </p>
            <h3 className="type-h3 text-foreground group-hover:text-brass transition-colors mt-0.5">
              {localizedName}
            </h3>
          </div>
          <span className="w-8 h-8 border border-border flex items-center justify-center text-muted-foreground group-hover:border-foreground group-hover:bg-foreground group-hover:text-background transition-colors shrink-0">
            <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
          </span>
        </div>
      </LocaleLink>
    </article>
  )
}
