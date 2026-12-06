"use client"

import React, { useState } from "react"
import { Share2, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import AddCartButton from "@/components/products/addToCartBtn"
import AddWishlistButton from "@/components/products/addToWishlistBtn"
import { useLanguage } from "@/provider/language-provider"

interface ProductInteractiveActionsProps {
  productId: string
  productTitle: string
  isOutOfStock?: boolean
}

export default function ProductInteractiveActions({
  productId,
  productTitle,
  isOutOfStock = false,
}: ProductInteractiveActionsProps) {
  const [copied, setCopied] = useState(false)
  const { dict } = useLanguage()

  const handleShare = async () => {
    const currentUrl = typeof window !== "undefined" ? window.location.href : ""

    if (navigator.share) {
      try {
        await navigator.share({
          title: productTitle,
          text: `${productTitle} — NEXORA`,
          url: currentUrl,
        })
        return
      } catch {
        // Fallback to clipboard copy
      }
    }

    try {
      await navigator.clipboard.writeText(currentUrl)
      setCopied(true)
      toast.success(dict.product.shareSuccess, { position: "top-center" })
      setTimeout(() => setCopied(false), 3000)
    } catch {
      toast.error(dict.product.shareError, { position: "top-center" })
    }
  }

  return (
    <div className="flex items-center gap-2.5 pt-2">
      <div className="flex-1">
        <AddCartButton
          prodId={productId}
          variant="editorial"
          disabled={isOutOfStock}
        />
      </div>
      <AddWishlistButton prodId={productId} variant="button" />
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={handleShare}
        className="cursor-pointer size-12 rounded-[2px] border-border bg-card text-foreground hover:border-foreground transition-colors p-0 shrink-0"
        title={dict.common.shareTitle}
        aria-label={dict.common.shareTitle}
      >
        {copied ? (
          <Check className="w-4 h-4 text-success" />
        ) : (
          <Share2 className="w-4 h-4" strokeWidth={1.6} />
        )}
      </Button>
    </div>
  )
}
