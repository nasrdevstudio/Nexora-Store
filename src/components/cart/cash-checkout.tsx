"use client"

import { CheckoutDialog } from "@/components/cart/CheckoutDialog"

interface CashCheckoutProps {
  cartId: string
  totalCartPrice?: number
  itemCount?: number
}

export function CashCheckout({
  cartId,
  totalCartPrice = 0,
  itemCount = 0,
}: CashCheckoutProps) {
  return (
    <CheckoutDialog
      method="cash"
      cartId={cartId}
      totalCartPrice={totalCartPrice}
      itemCount={itemCount}
    />
  )
}
