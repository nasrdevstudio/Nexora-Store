"use server"

import { WishlistResponseI } from "@/interfaces/wishlistresponse"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { normalizeProductImages } from "@/lib/images"
import { routemisrRequest } from "@/lib/routemisr-client"
import { isValidObjectId } from "@/lib/validators"

interface WishlistMutationResponse {
  status: string
  message: string
  data: string[]
}

export async function addToWishlist(
  productId: string
): Promise<WishlistMutationResponse> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("You must be signed in to add a piece to wishlist.")
  }
  if (!isValidObjectId(productId)) {
    throw new Error("Invalid product identifier.")
  }

  return routemisrRequest<WishlistMutationResponse>("/wishlist", {
    method: "POST",
    token: ctx.token,
    body: { productId: productId.trim() },
  })
}

export async function removeFromWishlist(
  productId: string
): Promise<WishlistMutationResponse> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("UNAUTHORIZED: You are not signed in.")
  }
  if (!isValidObjectId(productId)) {
    throw new Error("Invalid product identifier.")
  }

  return routemisrRequest<WishlistMutationResponse>(
    `/wishlist/${productId.trim()}`,
    {
      method: "DELETE",
      token: ctx.token,
    }
  )
}

export async function getLoggedUserWishlist(): Promise<WishlistResponseI> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("UNAUTHORIZED: You are not signed in.")
  }

  const data = await routemisrRequest<WishlistResponseI>("/wishlist", {
    method: "GET",
    token: ctx.token,
  })

  if (Array.isArray(data?.data)) {
    data.data = data.data.map((item) =>
      item && typeof item === "object" ? normalizeProductImages(item) : item
    )
  }

  return data
}
