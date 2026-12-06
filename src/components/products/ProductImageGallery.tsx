"use client"

import React, { useEffect, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Expand } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { normalizeProductImageUrl } from "@/lib/images"
import { cn } from "@/lib/utils"
import { useLanguage } from "@/provider/language-provider"

interface ProductImageGalleryProps {
  images: string[]
  title: string
  isFashion?: boolean
}

export default function ProductImageGallery({
  images = [],
  title,
  isFashion = false,
}: ProductImageGalleryProps) {
  const { isRTL, dict } = useLanguage()
  const imageList = Array.isArray(images)
    ? images
        .map((img) => normalizeProductImageUrl(img))
        .filter((img): img is string => Boolean(img))
    : []
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const currentImage = imageList[selectedIndex] || imageList[0]

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? imageList.length - 1 : prev - 1))
  }

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === imageList.length - 1 ? 0 : prev + 1))
  }

  useEffect(() => {
    if (imageList.length <= 1) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        if (isRTL) handleNext()
        else handlePrev()
      }
      if (e.key === "ArrowRight") {
        if (isRTL) handlePrev()
        else handleNext()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageList.length, isRTL])

  if (!currentImage) return null

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Desktop Vertical Thumbnail Rail */}
        {imageList.length > 1 && (
          <div className="order-2 lg:order-1 lg:col-span-2 flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-y-auto lg:max-h-[600px] no-scrollbar pb-1">
            {imageList.map((img, idx) => {
              const selected = idx === selectedIndex
              return (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-label={`${dict.product.galleryViewAngleAria} ${idx + 1}`}
                  aria-pressed={selected}
                  className={cn(
                    "relative w-16 h-20 lg:w-full lg:h-24 shrink-0 bg-plinth border transition-colors cursor-pointer overflow-hidden",
                    selected
                      ? "border-foreground ring-1 ring-foreground"
                      : "border-border/80 opacity-70 hover:opacity-100 hover:border-foreground/50"
                  )}
                >
                  <Image
                    src={img}
                    alt={`${title} — ${idx + 1}`}
                    fill
                    sizes="96px"
                    className={
                      isFashion
                        ? "object-cover object-top mix-blend-multiply"
                        : "object-contain p-1.5 mix-blend-multiply"
                    }
                  />
                </button>
              )
            })}
          </div>
        )}

        {/* Primary Gallery Frame */}
        <div
          className={cn(
            "order-1 lg:order-2 relative aspect-[4/5] w-full bg-plinth border border-border overflow-hidden group",
            imageList.length > 1 ? "lg:col-span-10" : "lg:col-span-12"
          )}
        >
          <Image
            src={currentImage}
            alt={`${title} - ${selectedIndex + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 48vw"
            className={cn(
              "transition-transform duration-500 ease-out group-hover:scale-[1.03] mix-blend-multiply",
              isFashion ? "object-cover object-top" : "object-contain p-8 sm:p-12"
            )}
          />

          {/* Top Bar: Counter & Zoom Trigger */}
          <div className="absolute top-4 inset-x-4 flex items-center justify-between pointer-events-none z-10">
            {imageList.length > 1 ? (
              <span
                dir="ltr"
                className="px-2.5 py-1 bg-background/90 backdrop-blur-sm border border-border text-[10px] font-mono uppercase tracking-[0.16em] text-foreground tabular-nums"
              >
                {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                {String(imageList.length).padStart(2, "0")}
              </span>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label={dict.product.galleryZoomAria}
              title={dict.product.galleryZoomTitle}
              className="pointer-events-auto w-11 h-11 sm:w-9 sm:h-9 bg-background/90 backdrop-blur-sm border border-border text-foreground hover:bg-foreground hover:text-background flex items-center justify-center transition-colors cursor-pointer"
            >
              <Expand className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </button>
          </div>

          {/* Left / Right Controls */}
          {imageList.length > 1 && (
            <>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handlePrev}
                aria-label={dict.product.galleryPrevious}
                className="absolute start-3 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-9 sm:h-9 rounded-[2px] bg-background/90 backdrop-blur-sm border-border opacity-90 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity hover:bg-foreground hover:text-background cursor-pointer z-10"
              >
                <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleNext}
                aria-label={dict.product.galleryNext}
                className="absolute end-3 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-9 sm:h-9 rounded-[2px] bg-background/90 backdrop-blur-sm border-border opacity-90 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity hover:bg-foreground hover:text-background cursor-pointer z-10"
              >
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Lightbox Zoom Dialog */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="w-[95vw] max-w-5xl sm:max-w-5xl p-3 sm:p-5 rounded-[2px] border border-border bg-background">
          <DialogTitle className="sr-only">{title}</DialogTitle>
          <DialogDescription className="sr-only">
            {dict.product.galleryZoomTitle} — {title}
          </DialogDescription>
          <div className="relative h-[68vh] sm:h-[76vh] w-full bg-plinth border border-border overflow-hidden">
            <Image
              src={currentImage}
              alt={`${title} zoom view`}
              fill
              sizes="95vw"
              className="object-contain p-2 sm:p-4 mix-blend-multiply"
            />
          </div>
          {imageList.length > 1 && (
            <div className="flex items-center justify-between pt-2 type-caption text-muted-foreground">
              <span>
                {dict.product.galleryAnglePrefix} {selectedIndex + 1}{" "}
                {dict.product.galleryAngleOf} {imageList.length}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handlePrev}
                  className="rounded-[2px] h-8 px-3 cursor-pointer"
                >
                  {dict.product.galleryPrevious}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleNext}
                  className="rounded-[2px] h-8 px-3 cursor-pointer"
                >
                  {dict.product.galleryNext}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
