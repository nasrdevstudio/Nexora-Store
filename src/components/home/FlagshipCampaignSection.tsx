import React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { ProductI } from "@/interfaces/product"
import { getEffectivePrice } from "@/lib/pricing"
import { normalizeProductImageUrl } from "@/lib/images"
import { Reveal } from "@/components/motion/Reveal"
import { formatLocalizedPrice, localizePath } from "@/i18n/config"
import {
  localizeBrandName,
  localizeProductTitle,
} from "@/i18n/catalog-localization"
import { getServerTranslations } from "@/i18n/server"

interface FlagshipCampaignSectionProps {
  leadProduct: ProductI | undefined
  supportingProducts: ProductI[]
  electronicsCategoryId?: string
}

export async function FlagshipCampaignSection({
  leadProduct,
  supportingProducts,
  electronicsCategoryId,
}: FlagshipCampaignSectionProps) {
  if (!leadProduct) return null

  const { locale, dict } = await getServerTranslations()
  const cards = supportingProducts.slice(0, 3)
  const leadImage = normalizeProductImageUrl(leadProduct.imageCover)

  return (
    <section className="py-20 sm:py-28 bg-[#12110F] text-[#FAF8F4] border-b border-white/10">
      <div className="editorial-container space-y-14">
        {/* Top 12-Col Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Narrative Start (5 cols) */}
          <Reveal className="lg:col-span-5 space-y-7 text-start">
            <div className="space-y-3">
              <p className="type-eyebrow text-[#C9A472]">
                {dict.home.campaignEyebrow}
              </p>
              <h2 className="type-h1 tracking-tight text-[#FAF8F4]">
                {dict.home.campaignTitleLine1}
                <br />
                <em className="italic font-normal text-[#C9A472]">
                  {dict.home.campaignTitleAccent}
                </em>
                <br />
                {dict.home.campaignTitleLine2}
              </h2>
            </div>

            <p className="type-body text-[#A29B91] max-w-md">
              {dict.home.campaignBody}
            </p>

            <div className="pt-2 border-t border-white/15 space-y-4">
              <div className="flex items-baseline justify-between gap-4">
                <div className="min-w-0">
                  <p className="type-eyebrow text-[#C9A472]">
                    {dict.home.campaignFeaturedPrefix} ·{" "}
                    {localizeBrandName(leadProduct.brand?.name, locale)}
                  </p>
                  <p className="type-h3 text-[#FAF8F4] line-clamp-2 leading-snug mt-0.5">
                    {localizeProductTitle(leadProduct, locale)}
                  </p>
                </div>
                <span className="type-price text-sm text-[#FAF8F4] shrink-0">
                  {formatLocalizedPrice(getEffectivePrice(leadProduct), locale)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={localizePath(`/products/${leadProduct._id}`, locale)}
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#FAF8F4] text-[#12110F] hover:bg-[#C9A472] hover:text-[#12110F] type-button transition-colors"
                >
                  <span>{dict.home.campaignPrimaryCta}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                </Link>
                <Link
                  href={localizePath(
                    electronicsCategoryId
                      ? `/categories/${electronicsCategoryId}`
                      : "/products",
                    locale
                  )}
                  className="inline-flex items-center gap-2 px-5 py-3 border border-white/25 text-[#FAF8F4] hover:border-[#C9A472] hover:text-[#C9A472] type-button transition-colors"
                >
                  <span>{dict.home.campaignSecondaryCta}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Studio Pedestal End (7 cols) */}
          <Reveal className="lg:col-span-7" delay={100}>
            <Link
              href={localizePath(`/products/${leadProduct._id}`, locale)}
              className="group block relative aspect-[16/11] w-full bg-[#F3F0EA] border border-white/15 overflow-hidden"
            >
              {leadImage && (
                <Image
                  src={leadImage}
                  alt={localizeProductTitle(leadProduct, locale)}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-contain p-8 sm:p-14 mix-blend-multiply group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                />
              )}
              <div className="absolute top-4 start-4 px-3 py-1 bg-[#12110F] text-[#FAF8F4] type-eyebrow">
                {localizeBrandName(leadProduct.brand?.name, locale)}
              </div>
              <div className="absolute bottom-4 end-4 px-3 py-1.5 bg-[#12110F]/90 text-[#C9A472] type-eyebrow inline-flex items-center gap-1.5">
                <span>{dict.home.campaignImageBadge}</span>
                <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" />
              </div>
            </Link>
          </Reveal>
        </div>

        {/* Supporting 3-Piece Tech Row */}
        {cards.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-white/10">
            {cards.map((item, idx) => {
              const cardImg = normalizeProductImageUrl(item.imageCover)
              return (
                <Reveal key={item._id} delay={idx * 70}>
                  <Link
                    href={localizePath(`/products/${item._id}`, locale)}
                    className="group flex items-center gap-4 p-4 border border-white/10 bg-white/[0.02] hover:border-[#C9A472]/60 transition-colors text-start"
                  >
                    <div className="relative w-20 h-20 bg-[#F3F0EA] shrink-0 overflow-hidden">
                      {cardImg && (
                        <Image
                          src={cardImg}
                          alt={localizeProductTitle(item, locale)}
                          fill
                          sizes="80px"
                          className="object-contain p-2 mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="type-eyebrow text-[#C9A472]">
                        {localizeBrandName(item.brand?.name, locale)}
                      </p>
                      <h3 className="type-product-title text-[#FAF8F4] line-clamp-2 group-hover:text-[#C9A472] transition-colors">
                        {localizeProductTitle(item, locale)}
                      </h3>
                      <p className="type-price text-xs text-[#A29B91]">
                        {formatLocalizedPrice(getEffectivePrice(item), locale)}
                      </p>
                    </div>
                  </Link>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
