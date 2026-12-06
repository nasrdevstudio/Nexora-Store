import React from "react"
import Link from "next/link"
import { BrandsI } from "@/interfaces/allbrands"
import { localizePath } from "@/i18n/config"
import { localizeBrandName } from "@/i18n/catalog-localization"
import { getServerTranslations } from "@/i18n/server"

interface BrandTickerProps {
  brands: BrandsI[]
}

export async function BrandTicker({ brands }: BrandTickerProps) {
  if (!brands || brands.length === 0) return null

  const { locale, dict } = await getServerTranslations()
  const row = brands.slice(0, 14)

  return (
    <section
      aria-label={dict.home.tickerAria}
      dir="ltr"
      className="border-b border-border bg-card overflow-hidden py-4"
    >
      <div className="animate-nexora-marquee items-center">
        {[0, 1].map((dup) => (
          <div
            key={dup}
            aria-hidden={dup === 1}
            className="flex items-center shrink-0"
          >
            {row.map((brand) => (
              <div key={`${dup}-${brand._id}`} className="flex items-center shrink-0">
                <Link
                  href={localizePath(`/brands/${brand._id}`, locale)}
                  dir={locale === "ar" ? "rtl" : "ltr"}
                  tabIndex={dup === 1 ? -1 : undefined}
                  className={
                    locale === "ar"
                      ? "px-6 sm:px-8 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
                      : "px-6 sm:px-8 text-[11px] font-mono uppercase tracking-[0.28em] text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
                  }
                >
                  {localizeBrandName(brand.name, locale)}
                </Link>
                <span dir="ltr" className="text-brass text-[9px]" aria-hidden="true">
                  ◆
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
