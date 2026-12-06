"use client"

import React, { useContext, useEffect, useState } from "react"
import { Heart } from "lucide-react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { addToWishlist, removeFromWishlist } from "@/actions/wishlist.action"
import { wishlistContext } from "@/provider/wishlist-provider"
import { useLanguage } from "@/provider/language-provider"
import { cn } from "@/lib/utils"

interface AddWishlistButtonProps {
  prodId: string
  className?: string
  variant?: "floating" | "button"
}

export default function AddWishlistButton({
  prodId,
  className = "",
  variant = "floating",
}: AddWishlistButtonProps) {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { dict, localizeHref } = useLanguage()
  const { wishlistIds, handleWishlist } = useContext(wishlistContext)
  const persistedSaved = wishlistIds.includes(prodId)

  const [isLoading, setIsLoading] = useState(false)
  const [optimisticSaved, setOptimisticSaved] = useState(persistedSaved)

  useEffect(() => {
    setOptimisticSaved(persistedSaved)
  }, [persistedSaved])

  async function toggleWishlist(productId: string) {
    if (isLoading) return
    if (status !== "authenticated" || !session?.user) {
      toast.error(dict.toasts.signInRequiredWishlist, {
        position: "top-center",
      })
      router.push(localizeHref("/login"))
      return
    }
    const nextState = !optimisticSaved
    try {
      setIsLoading(true)
      setOptimisticSaved(nextState)

      const response = nextState
        ? await addToWishlist(productId)
        : await removeFromWishlist(productId)

      if (response?.status === "success") {
        toast.success(
          nextState ? dict.toasts.wishlistSaved : dict.toasts.wishlistRemoved,
          { position: "top-center" }
        )
        await handleWishlist()
      } else {
        setOptimisticSaved(!nextState)
      }
    } catch {
      setOptimisticSaved(!nextState)
      toast.error(dict.toasts.signInRequiredWishlist, {
        position: "top-center",
      })
      router.push(localizeHref("/login"))
    } finally {
      setIsLoading(false)
    }
  }

  const baseClasses =
    variant === "floating"
      ? "size-10 sm:size-8 rounded-[2px] bg-background/90 backdrop-blur-sm border border-border/80 text-foreground hover:border-foreground transition-all cursor-pointer p-0 shrink-0"
      : "size-12 rounded-[2px] border border-border bg-card text-foreground hover:border-foreground transition-colors cursor-pointer p-0 shrink-0"

  const label = optimisticSaved
    ? dict.common.removeFromWishlist
    : dict.common.saveToWishlist

  return (
    <Button
      type="button"
      disabled={isLoading}
      variant="ghost"
      size="icon"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleWishlist(prodId)
      }}
      className={cn(baseClasses, className)}
      title={label}
      aria-label={label}
      aria-pressed={optimisticSaved}
    >
      {isLoading ? (
        <Spinner className="w-3.5 h-3.5" />
      ) : (
        <Heart
          strokeWidth={1.6}
          className={cn(
            "w-4 h-4 transition-colors",
            optimisticSaved ? "fill-destructive text-destructive" : "text-foreground"
          )}
        />
      )}
    </Button>
  )
}
