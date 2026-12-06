"use client"
import { getLoggedUserWishlist } from "@/actions/wishlist.action"
import { WishlistContextI } from "@/interfaces/wishlistcontext"
import { WishlistResponseI } from "@/interfaces/wishlistresponse"
import { useSession } from "next-auth/react"
import React, { createContext, useCallback, useEffect, useState } from "react"

export const wishlistContext = createContext<WishlistContextI>({
  count: 0,
  wishlistIds: [],
  handleWishlist: () => {},
  isLoadingWishlist: false,
  hasHydratedWishlist: false,
})

export default function WishlistContextProvider({ children }: { children: React.ReactNode }) {
  const [count, setCount] = useState(0)
  const [wishlistIds, setWishlistIds] = useState<string[]>([])
  const [isLoadingWishlist, setIsLoadingWishlist] = useState(false)
  const [hasHydratedWishlist, setHasHydratedWishlist] = useState(false)
  const { data: session, status } = useSession()
  const isAuthenticated = status === "authenticated" && Boolean(session?.user)

  const handleWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setCount(0)
      setWishlistIds([])
      setHasHydratedWishlist(false)
      return
    }

    try {
      setIsLoadingWishlist(true)
      const data: WishlistResponseI = await getLoggedUserWishlist()
      if (data?.status === "success") {
        const items = Array.isArray(data.data) ? data.data : []
        const ids = items.map((item) => item._id).filter(Boolean)
        const total = typeof data.count === "number" ? data.count : items.length
        setWishlistIds(ids)
        setCount(total)
      } else if (typeof data?.count === "number") {
        setCount(data.count)
        setWishlistIds([])
      } else {
        setCount(0)
        setWishlistIds([])
      }
    } catch (error) {
      console.error(error)
      setCount(0)
      setWishlistIds([])
    } finally {
      setIsLoadingWishlist(false)
      setHasHydratedWishlist(true)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (status !== "loading") {
      handleWishlist()
    }
  }, [status, handleWishlist])

  const effectiveLoadingWishlist =
    isLoadingWishlist || (isAuthenticated && !hasHydratedWishlist)

  return (
    <wishlistContext.Provider
      value={{
        count,
        wishlistIds,
        handleWishlist,
        isLoadingWishlist: effectiveLoadingWishlist,
        hasHydratedWishlist,
      }}
    >
      {children}
    </wishlistContext.Provider>
  )
}
