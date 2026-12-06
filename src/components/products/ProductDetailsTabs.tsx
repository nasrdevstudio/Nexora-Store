"use client"

import React, { useState } from "react"
import { CheckCircle2, Clock, RotateCcw, ShieldCheck } from "lucide-react"
import { ProductI } from "@/interfaces/product"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/provider/language-provider"
import { translateCategoryName } from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductDescription,
  localizeSubcategoryName,
} from "@/i18n/catalog-localization"

interface ProductDetailsTabsProps {
  product: ProductI
}

export default function ProductDetailsTabs({ product }: ProductDetailsTabsProps) {
  const { locale, dict } = useLanguage()
  const [activeTab, setActiveTab] = useState<"overview" | "specs" | "shipping">("overview")

  return (
    <div className="mt-16 pt-10 border-t border-border">
      {/* Hairline Tabs */}
      <div
        role="tablist"
        aria-label={dict.product.editorialNotes}
        className="flex items-center gap-6 sm:gap-8 border-b border-border overflow-x-auto no-scrollbar"
      >
        {[
          { id: "overview" as const, label: dict.product.tabsOverview },
          { id: "specs" as const, label: dict.product.tabsSpecs },
          { id: "shipping" as const, label: dict.product.tabsDelivery },
        ].map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "py-3.5 type-label border-b-2 -mb-px transition-colors cursor-pointer whitespace-nowrap",
                active
                  ? "border-brass text-foreground font-semibold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab Panels */}
      <div className="py-8">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 text-start space-y-4">
              <p className="type-body text-muted-foreground whitespace-pre-line">
                {localizeProductDescription(product, locale) ||
                  dict.product.defaultDescription}
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 text-start">
              <div className="p-4 border border-border bg-card flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-brass shrink-0 mt-0.5" />
                <div>
                  <h4 className="type-h4">{dict.product.provenanceTitle}</h4>
                  <p className="type-secondary text-muted-foreground mt-1">
                    {dict.product.provenanceBody}
                  </p>
                </div>
              </div>
              <div className="p-4 border border-border bg-card flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-brass shrink-0 mt-0.5" />
                <div>
                  <h4 className="type-h4">{dict.product.inspectionTitle}</h4>
                  <p className="type-secondary text-muted-foreground mt-1">
                    {dict.product.inspectionBody}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "specs" && (
          <div className="max-w-2xl border border-border bg-card divide-y divide-border text-start">
            <div className="flex items-center justify-between px-5 py-3.5 text-xs">
              <span className="type-label text-muted-foreground">
                {dict.product.specBrand}
              </span>
              <span className="font-semibold text-foreground">
                {localizeBrandName(product.brand?.name, locale)}
              </span>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5 text-xs">
              <span className="type-label text-muted-foreground">
                {dict.product.specDepartment}
              </span>
              <span className="font-semibold text-foreground">
                {translateCategoryName(product.category?.name, locale)}
              </span>
            </div>
            {product.subcategory?.length > 0 && (
              <div className="flex items-center justify-between px-5 py-3.5 text-xs">
                <span className="type-label text-muted-foreground">
                  {dict.product.specSubcategories}
                </span>
                <span className="font-semibold text-foreground">
                  {localizeSubcategoryName(product.subcategory[0]?.name, locale)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between px-5 py-3.5 text-xs">
              <span className="type-label text-muted-foreground">
                {dict.product.specSku}
              </span>
              <span dir="ltr" className="font-mono text-muted-foreground">
                {product._id}
              </span>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5 text-xs">
              <span className="type-label text-muted-foreground">
                {dict.product.specStock}
              </span>
              <span className="font-mono tabular-nums font-semibold text-foreground">
                {product.quantity > 0
                  ? `${product.quantity} ${dict.product.specUnitsSuffix}`
                  : dict.product.specOutOfStock}
              </span>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5 text-xs">
              <span className="type-label text-muted-foreground">
                {dict.product.specSold}
              </span>
              <span className="font-mono tabular-nums font-semibold text-foreground">
                {product.sold || 0}
              </span>
            </div>
          </div>
        )}

        {activeTab === "shipping" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border border border-border text-start">
            <div className="p-6 bg-card space-y-2.5">
              <Clock className="w-4 h-4 text-brass" />
              <h4 className="type-h3">{dict.product.deliveryCard1Title}</h4>
              <p className="type-secondary text-muted-foreground">
                {dict.product.deliveryCard1Body}
              </p>
            </div>
            <div className="p-6 bg-card space-y-2.5">
              <RotateCcw className="w-4 h-4 text-brass" />
              <h4 className="type-h3">{dict.product.deliveryCard2Title}</h4>
              <p className="type-secondary text-muted-foreground">
                {dict.product.deliveryCard2Body}
              </p>
            </div>
            <div className="p-6 bg-card space-y-2.5">
              <ShieldCheck className="w-4 h-4 text-brass" />
              <h4 className="type-h3">{dict.product.deliveryCard3Title}</h4>
              <p className="type-secondary text-muted-foreground">
                {dict.product.deliveryCard3Body}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
