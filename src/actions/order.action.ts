"use server"

import { Order } from "@/interfaces/order"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { normalizeProductImageUrl } from "@/lib/images"
import { routemisrRequest } from "@/lib/routemisr-client"
import { isValidObjectId } from "@/lib/validators"

function normalizeOrderImages(order: Order): Order {
  return {
    ...order,
    cartItems: Array.isArray(order.cartItems)
      ? order.cartItems.map((item) => ({
          ...item,
          product: {
            ...item.product,
            imageCover:
              normalizeProductImageUrl(item.product?.imageCover) ||
              item.product?.imageCover ||
              "",
          },
        }))
      : [],
  }
}

/**
 * Fetches orders strictly for the currently authenticated user.
 * Never accepts a client-supplied userId parameter (prevents IDOR).
 */
export async function getUserOrders(): Promise<Order[]> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("UNAUTHORIZED: Please sign in to view your orders.")
  }

  const data = await routemisrRequest<Order[] | { data?: Order[] }>(
    `/orders/user/${ctx.userId}`,
    {
      method: "GET",
      token: ctx.token,
    }
  )

  const rawOrders = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : []

  return rawOrders
    .map(normalizeOrderImages)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
}

/**
 * Retrieves a single order strictly scoped to the authenticated user's own orders.
 * Returns null for malformed IDs or orders belonging to other users.
 */
export async function getUserOrderById(orderId: string): Promise<Order | null> {
  const trimmed = orderId?.trim() || ""
  if (!isValidObjectId(trimmed) && !/^\d+$/.test(trimmed)) {
    return null
  }

  const orders = await getUserOrders()
  return (
    orders.find(
      (order) => order._id === trimmed || String(order.id) === trimmed
    ) || null
  )
}
