"use client"

import { CheckoutDialog } from "@/components/cart/CheckoutDialog"

interface CheckoutProps {
  cartId: string
  totalCartPrice?: number
  itemCount?: number
}

export function Checkout({
  cartId,
  totalCartPrice = 0,
  itemCount = 0,
}: CheckoutProps) {
  return (
    <CheckoutDialog
      method="card"
      cartId={cartId}
      totalCartPrice={totalCartPrice}
      itemCount={itemCount}
    />
  )
}
