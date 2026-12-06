"use client"

import React, { useEffect, useState } from "react"
import Image from "next/image"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { ProductI } from "@/interfaces/product"
import { Button } from "@/components/ui/button"
import {
  getDiscountPercent,
  getEffectivePrice,
  hasValidDiscount,
  isFashionCategory,
} from "@/lib/pricing"
import { formatCompactTitle } from "@/lib/curate"
import { normalizeProductImageUrl } from "@/lib/images"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/provider/language-provider"
import { formatLocalizedPrice, translateCategoryName } from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductTitle,
} from "@/i18n/catalog-localization"
import { LocaleLink } from "@/components/common/LocaleLink"

interface HeroShowcaseProps {
  spotlightProducts: ProductI[]
  totalProducts: number
  totalBrands: number
}

export function HeroShowcase({
  spotlightProducts,
  totalProducts,
  totalBrands,
}: HeroShowcaseProps) {
  const { locale, dict } = useLanguage()
  const items = spotlightProducts.slice(0, 3)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (items.length <= 1 || isPaused) return
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [items.length, isPaused])

  const activeItem = items[activeIndex] || items[0]
  if (!activeItem) return null

  const fashion = isFashionCategory(activeItem.category?.name)
  const discounted = hasValidDiscount(activeItem.price, activeItem.priceAfterDiscount)
  const effectivePrice = getEffectivePrice(activeItem)
  const discountPct = getDiscountPercent(activeItem.price, activeItem.priceAfterDiscount)
  const coverImage = normalizeProductImageUrl(activeItem.imageCover)
  const candidateSecondary = Array.isArray(activeItem.images)
    ? normalizeProductImageUrl(activeItem.images[1])
    : null
  const secondaryImage =
    candidateSecondary && candidateSecondary !== coverImage
      ? candidateSecondary
      : null

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative border-b border-border bg-background overflow-hidden"
    >
      <div className="editorial-container py-8 sm:py-10 lg:py-8 xl:py-12 lg:min-h-[min(calc(100svh-76px),780px)] flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center w-full">
          {/* Editorial Column (6 cols) */}
          <div className="lg:col-span-6 space-y-5 xl:space-y-7 text-start">
            {/* Issue / Telemetry Bar */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 type-label text-muted-foreground">
              <span className="inline-flex items-center gap-2 text-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-brass shrink-0" />
                <span>{dict.home.heroEdition}</span>
              </span>
              <span className="tabular-nums text-muted-foreground">
                {totalProducts} {dict.home.heroTelemetryProducts} · {totalBrands}{" "}
                {dict.home.heroTelemetryBrands}
              </span>
            </div>

            {/* Monumental Editorial Display Headline */}
            <div className="space-y-3 xl:space-y-4">
              <h1 className="type-display text-foreground">
                {dict.home.heroTitleLead}
                <br />
                <span className="text-muted-foreground/85">
                  {dict.home.heroTitleConnector}
                </span>{" "}
                <em className="italic font-normal text-brass">
                  {dict.home.heroTitleAccent}
                </em>
              </h1>

              <p className="type-body sm:text-base text-muted-foreground max-w-xl">
                {dict.home.heroSubtitle}
              </p>
            </div>

            {/* Architectural CTA Pair */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Button
                asChild
                className="rounded-[2px] h-11 sm:h-12 px-7 sm:px-8 type-button cursor-pointer gap-2.5"
              >
                <LocaleLink href="/products">
                  <span>{dict.home.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </LocaleLink>
              </Button>
              <Button
                asChild
                variant="outline"
                className="rounded-[2px] h-11 sm:h-12 px-7 type-button border-border hover:border-foreground cursor-pointer"
              >
                <LocaleLink href="/categories">{dict.home.heroSecondaryCta}</LocaleLink>
              </Button>
            </div>

            {/* 01 / 02 / 03 Spotlight Switcher */}
            {items.length > 1 && (
              <div className="pt-4 xl:pt-6 border-t border-border/80 space-y-2.5">
                <div className="flex items-center justify-between type-eyebrow text-muted-foreground">
                  <span>{dict.home.heroSpotlightLabel}</span>
                  <span dir="ltr" className="tabular-nums">
                    0{activeIndex + 1} / 0{items.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {items.map((item, idx) => {
                    const selected = idx === activeIndex
                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={cn(
                          "group text-start p-3 min-h-[56px] border transition-colors cursor-pointer relative",
                          selected
                            ? "border-foreground bg-card"
                            : "border-border/70 bg-transparent hover:border-foreground/50"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span dir="ltr" className="text-[10px] font-mono text-brass tabular-nums">
                            0{idx + 1}
                          </span>
                          <span className="type-eyebrow text-muted-foreground truncate">
                            {item.brand?.name
                              ? localizeBrandName(item.brand.name, locale)
                              : translateCategoryName(item.category?.name, locale)}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-foreground truncate">
                          {formatCompactTitle(localizeProductTitle(item, locale), 26)}
                        </p>
                        <span
                          className={cn(
                            "absolute inset-x-0 bottom-0 h-[2px] bg-brass transition-transform duration-300 origin-left rtl:origin-right",
                            selected ? "scale-x-100" : "scale-x-0"
                          )}
                        />
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Dual-Frame Gallery Composition (6 cols) */}
          <div className="lg:col-span-6 relative">
            <div className="relative max-w-xl mx-auto lg:ms-auto lg:me-0">
              {/* Primary Tall Gallery Frame */}
              <LocaleLink
                href={`/products/${activeItem._id}`}
                className="group block relative aspect-[4/5] lg:aspect-auto lg:h-[min(530px,calc(100svh-140px))] xl:h-[min(600px,calc(100svh-152px))] w-full bg-plinth border border-border overflow-hidden"
              >
                {coverImage && (
                  <Image
                    key={activeItem._id}
                    src={coverImage}
                    alt={localizeProductTitle(activeItem, locale)}
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 60vw, 45vw"
                    className={cn(
                      "transition-transform duration-700 ease-out group-hover:scale-[1.03]",
                      fashion
                        ? "object-cover object-top"
                        : "object-contain p-8 sm:p-12 mix-blend-multiply"
                    )}
                  />
                )}

                {/* Top Corner Editorial Tag */}
                <div className="absolute top-4 end-4 z-10 flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-background/95 backdrop-blur-sm border border-border type-eyebrow text-foreground">
                    {translateCategoryName(activeItem.category?.name, locale)}
                  </span>
                  {discounted && (
                    <span
                      dir="ltr"
                      className="px-2.5 py-1 bg-destructive-surface text-destructive-foreground type-eyebrow"
                    >
                      -{discountPct}%
                    </span>
                  )}
                </div>

                {/* Bottom Architectural Caption Plaque */}
                <div className="absolute inset-x-4 bottom-4 z-10 bg-background/95 backdrop-blur-md border border-border p-4 sm:p-5 flex items-end justify-between gap-4">
                  <div className="min-w-0 space-y-1 text-start">
                    <p className="type-eyebrow text-brass truncate">
                      {localizeBrandName(activeItem.brand?.name, locale)}
                    </p>
                    <h2 className="type-h3 text-foreground line-clamp-1">
                      {localizeProductTitle(activeItem, locale)}
                    </h2>
                    <div className="flex items-baseline gap-2.5 pt-0.5">
                      <span className="type-price text-sm text-foreground">
                        {formatLocalizedPrice(effectivePrice, locale)}
                      </span>
                      {discounted && (
                        <span className="type-caption text-muted-foreground line-through">
                          {formatLocalizedPrice(activeItem.price, locale)}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 type-eyebrow text-foreground border-b border-foreground pb-0.5 shrink-0 group-hover:text-brass group-hover:border-brass transition-colors">
                    <span>{dict.common.viewDetails}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                  </span>
                </div>
              </LocaleLink>

              {/* Secondary Overlapping Studio Inset (Desktop) */}
              {secondaryImage && (
                <LocaleLink
                  href={`/products/${activeItem._id}`}
                  aria-label={`${dict.home.heroAlternateViewAria}: ${localizeProductTitle(activeItem, locale)}`}
                  className="hidden sm:block absolute -start-6 top-12 w-28 md:w-32 aspect-[3/4] bg-plinth border border-border shadow-xl overflow-hidden z-20 hover:border-foreground transition-colors"
                >
                  <Image
                    src={secondaryImage}
                    alt={`${localizeProductTitle(activeItem, locale)} — ${dict.home.heroAlternateViewAria}`}
                    fill
                    sizes="128px"
                    className={
                      fashion
                        ? "object-cover object-top"
                        : "object-contain p-3 mix-blend-multiply"
                    }
                  />
                </LocaleLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
