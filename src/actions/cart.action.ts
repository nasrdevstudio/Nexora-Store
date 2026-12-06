"use server"

import { headers } from "next/headers"
import { CartI } from "@/interfaces/cart"
import { Order } from "@/interfaces/order"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { getAllowedAppOrigin } from "@/lib/env"
import { normalizeProductImages } from "@/lib/images"
import { routemisrRequest, RouteMisrApiError } from "@/lib/routemisr-client"
import { isValidObjectId } from "@/lib/validators"
import { CheckoutFormValues, checkoutSchema } from "@/schema/checkout.schema"

interface StripeCheckoutResponse {
  status: string
  message?: string
  session?: {
    url?: string
    success_url?: string
    cancel_url?: string
  }
}

interface CashCheckoutResponse {
  status: string
  message?: string
  data?: Order
}

function normalizeCartPayload(cart: CartI): CartI {
  if (!cart?.data || !Array.isArray(cart.data.products)) {
    return cart
  }
  return {
    ...cart,
    data: {
      ...cart.data,
      products: cart.data.products.map((item) => ({
        ...item,
        product: item.product
          ? normalizeProductImages(item.product)
          : item.product,
      })),
    },
  }
}

export async function addToCart(productId: string) {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("You must be signed in to add items to your cart.")
  }
  if (!isValidObjectId(productId)) {
    throw new Error("Invalid product identifier.")
  }

  const data = await routemisrRequest<CartI>("/cart", {
    method: "POST",
    token: ctx.token,
    body: { productId: productId.trim() },
  })
  return normalizeCartPayload(data)
}

export async function getLoggedUserCart(): Promise<CartI> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("UNAUTHORIZED: You are not signed in.")
  }

  try {
    const data = await routemisrRequest<CartI>("/cart", {
      method: "GET",
      token: ctx.token,
    })
    return normalizeCartPayload(data)
  } catch (error) {
    // RouteMisr returns 404 when a user has never created a cart yet or just completed checkout
    if (error instanceof RouteMisrApiError && error.code === "NOT_FOUND") {
      return {
        status: "success",
        numOfCartItems: 0,
        cartId: "",
        data: {
          _id: "",
          cartOwner: ctx.userId,
          products: [],
          createdAt: "",
          updatedAt: "",
          __v: 0,
          totalCartPrice: 0,
        },
      }
    }
    throw error
  }
}

export async function deleteCartProduct(productId: string): Promise<CartI> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("UNAUTHORIZED: You are not signed in.")
  }
  if (!isValidObjectId(productId)) {
    throw new Error("Invalid product identifier.")
  }

  const data = await routemisrRequest<CartI>(`/cart/${productId.trim()}`, {
    method: "DELETE",
    token: ctx.token,
  })
  return normalizeCartPayload(data)
}

export async function updateCartProductCount(
  productId: string,
  newCount: number
): Promise<CartI> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("UNAUTHORIZED: You are not signed in.")
  }
  if (!isValidObjectId(productId)) {
    throw new Error("Invalid product identifier.")
  }
  if (!Number.isInteger(newCount) || newCount < 1 || newCount > 99) {
    throw new Error("Quantity must be an integer between 1 and 99.")
  }

  const data = await routemisrRequest<CartI>(`/cart/${productId.trim()}`, {
    method: "PUT",
    token: ctx.token,
    body: { count: newCount },
  })
  return normalizeCartPayload(data)
}

export async function clearUserCart(): Promise<{ message: string }> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("UNAUTHORIZED: You are not signed in.")
  }

  return routemisrRequest<{ message: string }>("/cart", {
    method: "DELETE",
    token: ctx.token,
  })
}

async function verifyCheckoutPreconditions(
  formData: CheckoutFormValues,
  cartId: string
): Promise<CheckoutFormValues> {
  if (!isValidObjectId(cartId)) {
    throw new Error("Invalid shopping cart reference.")
  }

  const parsed = checkoutSchema.safeParse(formData)
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message || "Please enter a valid delivery address."
    )
  }

  const liveCart = await getLoggedUserCart()
  const liveCartId = liveCart?.cartId || liveCart?.data?._id
  const liveItems = liveCart?.data?.products || []

  if (!liveCartId || liveItems.length === 0) {
    throw new Error("Your shopping cart is empty. Add items before checking out.")
  }
  if (liveCartId !== cartId.trim()) {
    throw new Error(
      "Your shopping cart was updated in another tab. Refreshing cart state."
    )
  }

  return parsed.data
}

/**
 * Initiates a Stripe checkout session with server-validated address, live cart verification,
 * and a strictly server-derived return URL (no client origin injection).
 */
export async function checkoutUser(
  formData: CheckoutFormValues,
  cartId: string
): Promise<StripeCheckoutResponse> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("UNAUTHORIZED: Please sign in to complete checkout.")
  }

  const validatedAddress = await verifyCheckoutPreconditions(formData, cartId)
  const returnUrl = getAllowedAppOrigin(await headers())

  return routemisrRequest<StripeCheckoutResponse>(
    `/orders/checkout-session/${cartId.trim()}?url=${encodeURIComponent(returnUrl)}`,
    {
      method: "POST",
      token: ctx.token,
      body: validatedAddress,
    }
  )
}

/**
 * Places a Cash on Delivery order after server-side validation and live cart verification.
 */
export async function checkoutCashUser(
  formData: CheckoutFormValues,
  cartId: string
): Promise<CashCheckoutResponse> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("UNAUTHORIZED: Please sign in to place an order.")
  }

  const validatedAddress = await verifyCheckoutPreconditions(formData, cartId)

  return routemisrRequest<CashCheckoutResponse>(`/orders/${cartId.trim()}`, {
    method: "POST",
    token: ctx.token,
    body: validatedAddress,
  })
}
