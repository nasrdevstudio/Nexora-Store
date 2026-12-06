"use client"

import React, { useCallback, useEffect, useState } from "react"
import useEmblaCarousel from "embla-carousel-react"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { ProductI } from "@/interfaces/product"
import ProductCard from "@/components/products/ProductCard"
import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/motion/Reveal"
import { useLanguage } from "@/provider/language-provider"
import { LocaleLink } from "@/components/common/LocaleLink"

interface OffersCarouselSectionProps {
  offerProducts: ProductI[]
}

export function OffersCarouselSection({ offerProducts }: OffersCarouselSectionProps) {
  const { isRTL, dict } = useLanguage()

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    slidesToScroll: 1,
    containScroll: "trimSnaps",
    direction: isRTL ? "rtl" : "ltr",
  })

  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setCanPrev(emblaApi.canScrollPrev())
    setCanNext(emblaApi.canScrollNext())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    emblaApi.reInit({
      align: "start",
      slidesToScroll: 1,
      containScroll: "trimSnaps",
      direction: isRTL ? "rtl" : "ltr",
    })
  }, [emblaApi, isRTL])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on("select", onSelect)
    emblaApi.on("reInit", onSelect)
    return () => {
      emblaApi.off("select", onSelect)
      emblaApi.off("reInit", onSelect)
    }
  }, [emblaApi, onSelect])

  if (!offerProducts || offerProducts.length === 0) return null

  return (
    <section className="py-20 sm:py-24 border-b border-border bg-card/50">
      <div className="editorial-container space-y-10">
        {/* Header + Carousel Controls */}
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-border pb-6">
            <div className="space-y-2 text-start">
              <p className="type-eyebrow text-brass">{dict.home.offersEyebrow}</p>
              <h2 className="type-h2 tracking-tight text-foreground">
                {dict.home.offersTitle}
              </h2>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <LocaleLink
                href="/products?sale=1"
                className="editorial-link type-label text-foreground hover:text-brass transition-colors me-2"
              >
                {dict.common.viewAll} ({offerProducts.length})
              </LocaleLink>
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={!canPrev}
                onClick={() => emblaApi?.scrollPrev()}
                aria-label={dict.home.offersPrevAria}
                className="w-10 h-10 rounded-[2px] border-border hover:border-foreground cursor-pointer disabled:opacity-30"
              >
                <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                disabled={!canNext}
                onClick={() => emblaApi?.scrollNext()}
                aria-label={dict.home.offersNextAria}
                className="w-10 h-10 rounded-[2px] border-border hover:border-foreground cursor-pointer disabled:opacity-30"
              >
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Button>
            </div>
          </div>
        </Reveal>

        {/* Embla Track */}
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex -ms-6">
            {offerProducts.map((product) => (
              <div
                key={product._id}
                className="ps-6 shrink-0 basis-full sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
