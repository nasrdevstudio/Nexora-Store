"use client"

import React, { useContext, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { ShoppingBag, Check } from "lucide-react"
import { toast } from "sonner"
import { addToCart } from "@/actions/cart.action"
import { cartContext } from "@/provider/cart-provider"
import { useLanguage } from "@/provider/language-provider"
import { localizeServerMessage } from "@/i18n/server-messages"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

interface AddCartButtonProps {
  prodId: string
  variant?: "default" | "overlay" | "editorial"
  disabled?: boolean
  label?: string
  openDrawerOnSuccess?: boolean
  className?: string
}

export default function AddCartButton({
  prodId,
  variant = "default",
  disabled = false,
  label,
  openDrawerOnSuccess = true,
  className = "",
}: AddCartButtonProps) {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { locale, dict, localizeHref } = useLanguage()
  const [isLoading, setIsLoading] = useState(false)
  const [justAdded, setJustAdded] = useState(false)
  const { handleCart, openCartDrawer } = useContext(cartContext)

  const resolvedLabel = label ?? dict.common.addToBag

  async function addProductToCart(productId: string) {
    if (disabled || isLoading) return
    if (status !== "authenticated" || !session?.user) {
      toast.error(dict.toasts.signInRequiredBag, {
        position: "top-center",
      })
      router.push(localizeHref("/login"))
      return
    }
    try {
      setIsLoading(true)
      const response = await addToCart(productId)

      if (response?.status === "success") {
        setJustAdded(true)
        setTimeout(() => setJustAdded(false), 1800)
        toast.success(dict.toasts.addedToBag, {
          position: "top-center",
        })
        await handleCart()
        if (openDrawerOnSuccess) {
          openCartDrawer()
        }
      } else {
        toast.error(
          localizeServerMessage(
            response?.message,
            locale,
            dict.toasts.addToBagFailed
          ),
          { position: "top-center" }
        )
      }
    } catch {
      toast.error(dict.toasts.signInRequiredBag, {
        position: "top-center",
      })
      router.push(localizeHref("/login"))
    } finally {
      setIsLoading(false)
    }
  }

  const variantClasses =
    variant === "overlay"
      ? "w-full h-10 rounded-none bg-foreground/95 text-background hover:bg-foreground type-button backdrop-blur-sm"
      : variant === "editorial"
        ? "w-full h-12 rounded-[2px] bg-foreground text-background hover:bg-foreground/90 type-button"
        : "w-full h-11 sm:h-10 rounded-[2px] border border-border bg-card text-foreground hover:bg-foreground hover:text-background hover:border-foreground type-button"

  return (
    <Button
      type="button"
      disabled={isLoading || disabled}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        addProductToCart(prodId)
      }}
      className={cn(
        "cursor-pointer transition-all duration-200 gap-2 shadow-none",
        variantClasses,
        className
      )}
    >
      {isLoading ? (
        <Spinner className="w-3.5 h-3.5" />
      ) : justAdded ? (
        <>
          <Check className="w-3.5 h-3.5" />
          <span>{dict.common.addedToBag}</span>
        </>
      ) : (
        <>
          <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>{disabled ? dict.common.outOfStock : resolvedLabel}</span>
        </>
      )}
    </Button>
  )
}
