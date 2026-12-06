"use client"

import React, { useMemo, useState, useTransition } from "react"
import {
  ArrowUpDown,
  Check,
  Grid2X2,
  LayoutGrid,
  PackageOpen,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { ProductI } from "@/interfaces/product"
import { allCategoriesI } from "@/interfaces/allcategories"
import { BrandsI } from "@/interfaces/allbrands"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import ProductCard from "@/components/products/ProductCard"
import { getEffectivePrice, hasValidDiscount } from "@/lib/pricing"
import { curateDefaultOrder } from "@/lib/curate"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/provider/language-provider"
import { pickPluralForm, translateCategoryName } from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductTitle,
  matchesLocalizedProductQuery,
} from "@/i18n/catalog-localization"

type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "rating-desc"
  | "popular"
  | "name-asc"

type PriceBracket = "all" | "under-500" | "500-2000" | "2000-10000" | "above-10000"

interface ProductCatalogClientProps {
  initialProducts: ProductI[]
  categories: allCategoriesI[]
  brands: BrandsI[]
  initialQuery?: string
  initialCategory?: string
  initialBrand?: string
  initialSort?: string
  initialSaleOnly?: boolean
}

const VALID_SORTS = new Set<SortOption>([
  "featured",
  "popular",
  "price-asc",
  "price-desc",
  "rating-desc",
  "name-asc",
])

function isValidSort(val: string): val is SortOption {
  return VALID_SORTS.has(val as SortOption)
}

export default function ProductCatalogClient({
  initialProducts = [],
  categories = [],
  brands = [],
  initialQuery = "",
  initialCategory = "all",
  initialBrand = "all",
  initialSort = "featured",
  initialSaleOnly = false,
}: ProductCatalogClientProps) {
  const { locale, isRTL, dict } = useLanguage()
  const [, startTransition] = useTransition()

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory)
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrand)
  const [priceBracket, setPriceBracket] = useState<PriceBracket>("all")
  const [sortBy, setSortBy] = useState<SortOption>(
    isValidSort(initialSort) ? initialSort : "featured"
  )
  const [inStockOnly, setInStockOnly] = useState<boolean>(false)
  const [onSaleOnly, setOnSaleOnly] = useState<boolean>(initialSaleOnly)
  const [layoutMode, setLayoutMode] = useState<"3col" | "4col">("3col")
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  const sortLabels: Record<SortOption, string> = {
    featured: dict.catalog.sortFeatured,
    popular: dict.catalog.sortPopular,
    "price-asc": dict.catalog.sortPriceAsc,
    "price-desc": dict.catalog.sortPriceDesc,
    "rating-desc": dict.catalog.sortRating,
    "name-asc": dict.catalog.sortAlpha,
  }

  const priceBrackets: { id: PriceBracket; label: string }[] = [
    { id: "all", label: dict.catalog.allPrices },
    { id: "under-500", label: dict.catalog.under500 },
    { id: "500-2000", label: dict.catalog.bracket500To2000 },
    { id: "2000-10000", label: dict.catalog.bracket2000To10000 },
    { id: "above-10000", label: dict.catalog.bracketAbove10000 },
  ]

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>()
    initialProducts.forEach((p) => {
      const catId = p.category?._id
      if (catId) map.set(catId, (map.get(catId) || 0) + 1)
    })
    return map
  }, [initialProducts])

  const brandCounts = useMemo(() => {
    const map = new Map<string, number>()
    initialProducts.forEach((p) => {
      const brandId = p.brand?._id
      if (brandId) map.set(brandId, (map.get(brandId) || 0) + 1)
    })
    return map
  }, [initialProducts])

  const activeCategories = useMemo(
    () => categories.filter((c) => (categoryCounts.get(c._id) || 0) > 0),
    [categories, categoryCounts]
  )

  const activeBrands = useMemo(
    () => brands.filter((b) => (brandCounts.get(b._id) || 0) > 0),
    [brands, brandCounts]
  )

  const curatedBase = useMemo(
    () => curateDefaultOrder(initialProducts),
    [initialProducts]
  )

  const filteredProducts = useMemo(() => {
    let result = [...curatedBase]

    if (searchQuery.trim()) {
      result = result.filter((p) => matchesLocalizedProductQuery(p, searchQuery))
    }

    if (selectedCategory !== "all") {
      result = result.filter(
        (p) => p.category?._id === selectedCategory || p.category?.name === selectedCategory
      )
    }

    if (selectedBrand !== "all") {
      result = result.filter(
        (p) => p.brand?._id === selectedBrand || p.brand?.name === selectedBrand
      )
    }

    if (inStockOnly) {
      result = result.filter((p) => (p.quantity ?? 0) > 0)
    }

    if (onSaleOnly) {
      result = result.filter((p) => hasValidDiscount(p.price, p.priceAfterDiscount))
    }

    if (priceBracket === "under-500") {
      result = result.filter((p) => getEffectivePrice(p) < 500)
    } else if (priceBracket === "500-2000") {
      result = result.filter(
        (p) => getEffectivePrice(p) >= 500 && getEffectivePrice(p) <= 2000
      )
    } else if (priceBracket === "2000-10000") {
      result = result.filter(
        (p) => getEffectivePrice(p) > 2000 && getEffectivePrice(p) <= 10000
      )
    } else if (priceBracket === "above-10000") {
      result = result.filter((p) => getEffectivePrice(p) > 10000)
    }

    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b))
        break
      case "price-desc":
        result.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a))
        break
      case "rating-desc":
        result.sort((a, b) => (b.ratingsAverage || 0) - (a.ratingsAverage || 0))
        break
      case "popular":
        result.sort((a, b) => (b.sold || 0) - (a.sold || 0))
        break
      case "name-asc":
        result.sort((a, b) =>
          localizeProductTitle(a, locale).localeCompare(
            localizeProductTitle(b, locale),
            locale === "ar" ? "ar" : "en"
          )
        )
        break
      case "featured":
      default:
        break
    }

    return result
  }, [
    curatedBase,
    searchQuery,
    selectedCategory,
    selectedBrand,
    inStockOnly,
    onSaleOnly,
    priceBracket,
    sortBy,
    locale,
  ])

  const activeFiltersCount = useMemo(() => {
    let count = 0
    if (searchQuery.trim()) count++
    if (selectedCategory !== "all") count++
    if (selectedBrand !== "all") count++
    if (priceBracket !== "all") count++
    if (inStockOnly) count++
    if (onSaleOnly) count++
    if (sortBy !== "featured") count++
    return count
  }, [
    searchQuery,
    selectedCategory,
    selectedBrand,
    priceBracket,
    inStockOnly,
    onSaleOnly,
    sortBy,
  ])

  const handleResetFilters = () => {
    startTransition(() => {
      setSearchQuery("")
      setSelectedCategory("all")
      setSelectedBrand("all")
      setPriceBracket("all")
      setSortBy("featured")
      setInStockOnly(false)
      setOnSaleOnly(false)
    })
  }

  const activeCategoryObj = categories.find((c) => c._id === selectedCategory)
  const activeBrandObj = brands.find((b) => b._id === selectedBrand)

  const FilterPanelContent = (
    <div className="space-y-7 text-start">
      {/* Departments */}
      <div className="space-y-3">
        <p className="type-eyebrow text-brass">{dict.catalog.departmentLabel}</p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={cn(
              "w-full flex items-center justify-between py-2 px-2.5 text-xs transition-colors cursor-pointer",
              selectedCategory === "all"
                ? "bg-foreground text-background font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <span>{dict.catalog.allDepartments}</span>
            <span dir="ltr" className="font-mono text-[11px] tabular-nums">
              {initialProducts.length}
            </span>
          </button>
          {activeCategories.map((cat) => {
            const count = categoryCounts.get(cat._id) || 0
            const selected = selectedCategory === cat._id
            return (
              <button
                key={cat._id}
                type="button"
                onClick={() => setSelectedCategory(cat._id)}
                className={cn(
                  "w-full flex items-center justify-between py-2 px-2.5 text-xs transition-colors cursor-pointer",
                  selected
                    ? "bg-foreground text-background font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <span className="truncate">
                  {translateCategoryName(cat.name, locale)}
                </span>
                <span dir="ltr" className="font-mono text-[11px] tabular-nums">
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Brands */}
      <div className="space-y-3 pt-5 border-t border-border">
        <p className="type-eyebrow text-brass">{dict.catalog.officialBrandsLabel}</p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setSelectedBrand("all")}
            className={cn(
              "w-full flex items-center justify-between py-1.5 px-2.5 text-xs transition-colors cursor-pointer",
              selectedBrand === "all"
                ? "bg-foreground text-background font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <span>{dict.catalog.allBrands}</span>
            <span dir="ltr" className="font-mono text-[11px] tabular-nums">
              {activeBrands.length}
            </span>
          </button>
          {activeBrands.map((brand) => {
            const count = brandCounts.get(brand._id) || 0
            const selected = selectedBrand === brand._id
            return (
              <button
                key={brand._id}
                type="button"
                onClick={() => setSelectedBrand(brand._id)}
                className={cn(
                  "w-full flex items-center justify-between py-1.5 px-2.5 text-xs transition-colors cursor-pointer",
                  selected
                    ? "bg-foreground text-background font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <span className="truncate">
                  {localizeBrandName(brand.name, locale)}
                </span>
                <span dir="ltr" className="font-mono text-[11px] tabular-nums">
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Price Tiers */}
      <div className="space-y-3 pt-5 border-t border-border">
        <p className="type-eyebrow text-brass">{dict.catalog.priceTierLabel}</p>
        <div className="space-y-1">
          {priceBrackets.map((bracket) => {
            const selected = priceBracket === bracket.id
            return (
              <button
                key={bracket.id}
                type="button"
                onClick={() => setPriceBracket(bracket.id)}
                className={cn(
                  "w-full flex items-center justify-between py-1.5 px-2.5 text-xs transition-colors cursor-pointer",
                  selected
                    ? "bg-foreground text-background font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <span>{bracket.label}</span>
                {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Availability & Offers */}
      <div className="space-y-2.5 pt-5 border-t border-border">
        <p className="type-eyebrow text-brass">
          {dict.catalog.availabilityOffersLabel}
        </p>
        <button
          type="button"
          onClick={() => setInStockOnly(!inStockOnly)}
          aria-pressed={inStockOnly}
          className={cn(
            "w-full flex items-center justify-between py-2 px-2.5 border text-xs transition-colors cursor-pointer",
            inStockOnly
              ? "border-foreground bg-foreground text-background font-medium"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          )}
        >
          <span>{dict.catalog.inStockOnly}</span>
          {inStockOnly && <Check className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => setOnSaleOnly(!onSaleOnly)}
          aria-pressed={onSaleOnly}
          className={cn(
            "w-full flex items-center justify-between py-2 px-2.5 border text-xs transition-colors cursor-pointer",
            onSaleOnly
              ? "border-destructive-surface bg-destructive-surface text-destructive-foreground font-medium"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          )}
        >
          <span>{dict.catalog.selectedOffersOnly}</span>
          {onSaleOnly && <Check className="w-3.5 h-3.5" />}
        </button>
      </div>

      {activeFiltersCount > 0 && (
        <Button
          type="button"
          variant="outline"
          onClick={handleResetFilters}
          className="w-full rounded-[2px] h-10 type-button cursor-pointer gap-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>
            {dict.catalog.resetFilters} ({activeFiltersCount})
          </span>
        </Button>
      )}
    </div>
  )

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Desktop Sticky Filter Rail (3 cols) */}
      <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 border border-border bg-card p-6">
        {FilterPanelContent}
      </aside>

      {/* Main Catalog Area (9 cols) */}
      <div className="lg:col-span-9 space-y-6">
        <h2 className="sr-only">{dict.catalog.heading}</h2>
        {/* Top Utility Toolbar */}
        <div className="border border-border bg-card p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted-foreground absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={dict.catalog.searchPlaceholder}
                className="ps-10 pe-9 h-10 rounded-[2px] bg-background border-border text-sm shadow-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={dict.catalog.clearSearchAria}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              {/* Mobile Filter Drawer Trigger */}
              <Sheet open={mobileFilterOpen} onOpenChange={setMobileFilterOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    className="lg:hidden h-11 sm:h-10 px-4 rounded-[2px] border-border type-label gap-2 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{dict.catalog.filtersTitle}</span>
                    {activeFiltersCount > 0 && (
                      <span
                        dir="ltr"
                        className="px-1.5 py-0.5 bg-foreground text-background text-[10px] tabular-nums"
                      >
                        {activeFiltersCount}
                      </span>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side={isRTL ? "right" : "left"}
                  className="w-[300px] sm:w-[360px] bg-background text-foreground border-e border-border p-6 overflow-y-auto rounded-none"
                >
                  <SheetHeader className="p-0 pb-4 mb-5 border-b border-border text-start">
                    <SheetTitle className="type-h3">
                      {dict.catalog.filtersTitle}
                    </SheetTitle>
                  </SheetHeader>
                  {FilterPanelContent}
                </SheetContent>
              </Sheet>

              {/* Sort Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-11 sm:h-10 px-4 rounded-[2px] border-border gap-2 cursor-pointer text-xs font-medium"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5 text-brass" />
                    <span className="truncate max-w-[150px]">{sortLabels[sortBy]}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-52 rounded-[2px] p-1 border-border"
                >
                  <DropdownMenuLabel className="type-eyebrow text-muted-foreground text-start">
                    {dict.catalog.sortLabel}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {(Object.keys(sortLabels) as SortOption[]).map((option) => (
                    <DropdownMenuItem
                      key={option}
                      onClick={() => setSortBy(option)}
                      className="flex items-center justify-between text-xs cursor-pointer py-2 rounded-[2px]"
                    >
                      <span>{sortLabels[option]}</span>
                      {sortBy === option && <Check className="w-3.5 h-3.5 text-brass" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Grid Density Switch */}
              <div className="hidden xl:flex items-center border border-border bg-background p-0.5">
                <button
                  type="button"
                  onClick={() => setLayoutMode("3col")}
                  title={dict.catalog.grid3Aria}
                  aria-label={dict.catalog.grid3Aria}
                  className={cn(
                    "w-8 h-8 flex items-center justify-center transition-colors cursor-pointer",
                    layoutMode === "3col"
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Grid2X2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode("4col")}
                  title={dict.catalog.grid4Aria}
                  aria-label={dict.catalog.grid4Aria}
                  className={cn(
                    "w-8 h-8 flex items-center justify-center transition-colors cursor-pointer",
                    layoutMode === "4col"
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Quick Department Strip */}
          <div className="flex lg:hidden flex-wrap items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "px-3 py-2 type-label whitespace-nowrap border cursor-pointer",
                selectedCategory === "all"
                  ? "bg-foreground text-background border-foreground"
                  : "bg-background text-muted-foreground border-border"
              )}
            >
              {dict.common.all} ({initialProducts.length})
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setSelectedCategory(cat._id)}
                className={cn(
                  "px-3 py-2 type-label whitespace-nowrap border cursor-pointer",
                  selectedCategory === cat._id
                    ? "bg-foreground text-background border-foreground"
                    : "bg-background text-muted-foreground border-border"
                )}
              >
                {translateCategoryName(cat.name, locale)} (
                {categoryCounts.get(cat._id) || 0})
              </button>
            ))}
          </div>

          {/* Telemetry & Active Chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60 text-xs text-muted-foreground">
            <span className="type-caption tabular-nums">
              {dict.catalog.showingResultsPrefix}{" "}
              <strong className="text-foreground">{filteredProducts.length}</strong>{" "}
              {dict.catalog.showingResultsOf} {initialProducts.length}{" "}
              {pickPluralForm(
                initialProducts.length,
                dict.common.piecesSingular,
                dict.common.piecesPlural,
                locale
              )}
            </span>

            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {activeCategoryObj && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-background type-caption text-foreground hover:border-foreground cursor-pointer"
                  >
                    <span>{translateCategoryName(activeCategoryObj.name, locale)}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {activeBrandObj && (
                  <button
                    type="button"
                    onClick={() => setSelectedBrand("all")}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-background type-caption text-foreground hover:border-foreground cursor-pointer"
                  >
                    <span>{localizeBrandName(activeBrandObj.name, locale)}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {priceBracket !== "all" && (
                  <button
                    type="button"
                    onClick={() => setPriceBracket("all")}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-background type-caption text-foreground hover:border-foreground cursor-pointer"
                  >
                    <span>{priceBrackets.find((b) => b.id === priceBracket)?.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {inStockOnly && (
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-background type-caption text-foreground hover:border-foreground cursor-pointer"
                  >
                    <span>{dict.catalog.inStockOnly}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                {onSaleOnly && (
                  <button
                    type="button"
                    onClick={() => setOnSaleOnly(false)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-destructive/40 bg-destructive/10 type-caption text-destructive cursor-pointer"
                  >
                    <span>{dict.catalog.selectedOffersOnly}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="type-label text-brass hover:underline ms-1 cursor-pointer"
                >
                  {dict.catalog.resetFilters}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 px-6 border border-dashed border-border bg-card/50 text-center space-y-5">
            <div className="w-14 h-14 mx-auto border border-border bg-background flex items-center justify-center text-muted-foreground">
              <PackageOpen className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h2 className="type-h2">{dict.catalog.noMatchingTitle}</h2>
              <p className="type-body text-muted-foreground">
                {dict.catalog.noMatchingBody}
              </p>
            </div>
            <Button
              type="button"
              onClick={handleResetFilters}
              className="rounded-[2px] h-11 px-7 type-button cursor-pointer gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{dict.catalog.resetAllFilters}</span>
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-5 sm:gap-6",
              layoutMode === "4col"
                ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
            )}
          >
            {filteredProducts.map((product, index) => (
              <ProductCard key={product._id} product={product} priority={index < 6} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
