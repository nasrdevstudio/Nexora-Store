"use client"

import React, { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { ArrowRight, Package, Search, X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ProductI } from "@/interfaces/product"
import { allCategoriesI } from "@/interfaces/allcategories"
import { getEffectivePrice, isFashionCategory } from "@/lib/pricing"
import { normalizeProductImageUrl } from "@/lib/images"
import { useLanguage } from "@/provider/language-provider"
import { formatLocalizedPrice, translateCategoryName } from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductTitle,
  matchesLocalizedProductQuery,
} from "@/i18n/catalog-localization"
import { LocaleLink } from "@/components/common/LocaleLink"

interface SearchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function SearchResultThumbnail({
  product,
  title,
  fashion,
}: {
  product: ProductI
  title: string
  fashion: boolean
}) {
  const candidates = useMemo(() => {
    const list: string[] = []
    const cover = normalizeProductImageUrl(product.imageCover)
    if (cover) list.push(cover)
    if (Array.isArray(product.images)) {
      for (const img of product.images) {
        const normalized = normalizeProductImageUrl(img)
        if (normalized && !list.includes(normalized)) {
          list.push(normalized)
        }
      }
    }
    return list
  }, [product.imageCover, product.images])

  const [candidateIndex, setCandidateIndex] = useState(0)
  const currentSrc = candidates[candidateIndex]

  return (
    <div className="relative w-14 h-16 bg-plinth shrink-0 overflow-hidden flex items-center justify-center">
      {currentSrc ? (
        <Image
          key={currentSrc}
          src={currentSrc}
          alt={title}
          fill
          sizes="56px"
          unoptimized
          onError={() => setCandidateIndex((idx) => idx + 1)}
          className={
            fashion
              ? "object-cover object-top group-hover:scale-105 transition-transform duration-300"
              : "object-contain p-1.5 mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
          }
        />
      ) : (
        <Package className="w-5 h-5 text-muted-foreground/60" strokeWidth={1.5} />
      )}
    </div>
  )
}

export function SearchModal({ open, onOpenChange }: SearchModalProps) {
  const router = useRouter()
  const { locale, dict, localizeHref } = useLanguage()
  const [query, setQuery] = useState("")
  const [products, setProducts] = useState<ProductI[]>([])
  const [categories, setCategories] = useState<allCategoriesI[]>([])
  const [hasLoaded, setHasLoaded] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  useEffect(() => {
    if (!open || hasLoaded) return
    let cancelled = false
    setIsLoading(true)
    fetch("/api/catalog")
      .then((res) => res.json())
      .then((data: { products?: ProductI[]; categories?: allCategoriesI[] }) => {
        if (cancelled) return
        setProducts(Array.isArray(data.products) ? data.products : [])
        setCategories(Array.isArray(data.categories) ? data.categories : [])
        setHasLoaded(true)
      })
      .catch(() => {
        if (!cancelled) setHasLoaded(true)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, hasLoaded])

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    if (!trimmed) {
      return [...products].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 6)
    }
    return products
      .filter((p) => matchesLocalizedProductQuery(p, trimmed))
      .slice(0, 8)
  }, [products, query])

  const featuredDepartments = useMemo(() => {
    const activeNames = new Set(products.map((p) => p.category?._id).filter(Boolean))
    return categories.filter((c) => activeNames.has(c._id)).slice(0, 6)
  }, [categories, products])

  const handleCloseAndReset = () => {
    setQuery("")
    onOpenChange(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = query.trim()
    setQuery("")
    onOpenChange(false)
    const target = trimmed
      ? `/products?q=${encodeURIComponent(trimmed)}`
      : "/products"
    router.push(localizeHref(target))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-2xl p-0 gap-0 rounded-[2px] border border-border bg-background text-foreground shadow-2xl overflow-hidden top-[12%] translate-y-0"
      >
        <DialogTitle className="sr-only">{dict.search.dialogTitle}</DialogTitle>
        <DialogDescription className="sr-only">
          {dict.search.dialogDescription}
        </DialogDescription>

        {/* Search Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 px-5 py-4 border-b border-border bg-card"
        >
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <Input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.search.placeholder}
            className="ps-3.5 pe-3 h-10 rounded-[2px] bg-muted/40 dark:bg-input/35 border border-transparent focus-visible:border-border focus-visible:ring-0 focus-visible:outline-none shadow-none text-sm sm:text-base placeholder:text-muted-foreground/75"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={dict.catalog.clearSearchAria}
              className="p-1 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd
              dir="ltr"
              className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-muted-foreground border border-border bg-muted/40"
            >
              ESC
            </kbd>
          )}
        </form>

        {/* Body */}
        <div className="max-h-[65vh] overflow-y-auto p-5 space-y-6">
          {/* Quick Department Pills */}
          {featuredDepartments.length > 0 && (
            <div className="space-y-2.5 text-start">
              <p className="type-eyebrow text-muted-foreground">
                {dict.search.departmentsLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {featuredDepartments.map((cat) => (
                  <LocaleLink
                    key={cat._id}
                    href={`/categories/${cat._id}`}
                    onClick={handleCloseAndReset}
                    className="px-3 py-1.5 text-xs font-medium border border-border bg-card hover:border-foreground hover:bg-foreground hover:text-background transition-colors"
                  >
                    {translateCategoryName(cat.name, locale)}
                  </LocaleLink>
                ))}
              </div>
            </div>
          )}

          {/* Product Results */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="type-eyebrow text-muted-foreground">
                {query.trim()
                  ? `${dict.search.matchesPrefix} (${results.length})`
                  : dict.search.mostPopular}
              </p>
              <LocaleLink
                href={
                  query.trim()
                    ? `/products?q=${encodeURIComponent(query.trim())}`
                    : "/products"
                }
                onClick={handleCloseAndReset}
                className="text-xs font-medium text-brass hover:underline inline-flex items-center gap-1"
              >
                <span>{dict.search.viewAllLink}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </LocaleLink>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-2.5 border border-border/60 bg-card animate-pulse"
                  >
                    <div className="w-14 h-16 bg-muted shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-16 bg-muted" />
                      <div className="h-3.5 w-4/5 bg-muted" />
                      <div className="h-3 w-20 bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : results.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-border">
                <p className="text-sm font-medium text-foreground">
                  {dict.search.noMatchesPrefix} &ldquo;{query.trim()}&rdquo;
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {dict.search.noMatchesHint}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {results.map((product) => {
                  const fashion = isFashionCategory(product.category?.name)
                  const effective = getEffectivePrice(product)
                  return (
                    <LocaleLink
                      key={product._id}
                      href={`/products/${product._id}`}
                      onClick={handleCloseAndReset}
                      className="group flex items-center gap-3.5 p-2.5 border border-border/70 bg-card hover:border-foreground transition-colors"
                    >
                      <SearchResultThumbnail
                        product={product}
                        title={localizeProductTitle(product, locale)}
                        fashion={fashion}
                      />
                      <div className="min-w-0 flex-1 text-start">
                        <p className="type-eyebrow text-muted-foreground truncate">
                          {product.brand?.name
                            ? localizeBrandName(product.brand.name, locale)
                            : translateCategoryName(product.category?.name, locale)}
                        </p>
                        <p className="text-xs font-semibold text-foreground line-clamp-1 mt-0.5 group-hover:text-brass transition-colors">
                          {localizeProductTitle(product, locale)}
                        </p>
                        <p className="type-price text-xs text-foreground mt-1">
                          {formatLocalizedPrice(effective, locale)}
                        </p>
                      </div>
                    </LocaleLink>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
