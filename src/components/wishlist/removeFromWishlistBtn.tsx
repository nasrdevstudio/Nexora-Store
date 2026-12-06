"use client"

import React, { useContext, useState } from "react"
import { X } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { removeFromWishlist } from "@/actions/wishlist.action"
import { wishlistContext } from "@/provider/wishlist-provider"
import { useLanguage } from "@/provider/language-provider"

export default function RemoveWishlistButton({ prodId }: { prodId: string }) {
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { handleWishlist } = useContext(wishlistContext)
  const { dict } = useLanguage()

  async function handleRemove(productId: string) {
    try {
      setIsLoading(true)
      const response = await removeFromWishlist(productId)

      if (response?.status === "success") {
        toast.success(dict.toasts.wishlistRemoved, {
          position: "top-center",
        })
        router.refresh()
        await handleWishlist()
      }
    } catch {
      toast.error(dict.toasts.wishlistRemoveFailed, {
        position: "top-center",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button
      type="button"
      disabled={isLoading}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        handleRemove(prodId)
      }}
      variant="ghost"
      size="icon"
      className="size-10 sm:size-8 rounded-[2px] bg-background/90 backdrop-blur-sm border border-border/80 text-muted-foreground hover:text-destructive hover:border-destructive/50 transition-colors cursor-pointer"
      aria-label={dict.common.removeFromWishlist}
      title={dict.common.removeFromWishlist}
    >
      {isLoading ? <Spinner className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
    </Button>
  )
}
