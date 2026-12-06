"use client"
import { getLoggedUserCart } from "@/actions/cart.action"
import { CartDataI, CartI, CartProductI } from "@/interfaces/cart"
import { CartContextI } from "@/interfaces/cartcontext"
import { useSession } from "next-auth/react"
import React, { createContext, useCallback, useEffect, useState } from "react"

export const cartContext = createContext<CartContextI>({
  noOfCartItems: 0,
  handleCart: () => {},
  isLoading: false,
  hasHydrated: false,
  cartItems: [],
  totalCartPrice: 0,
  cartId: null,
  isDrawerOpen: false,
  setDrawerOpen: () => {},
  openCartDrawer: () => {},
  syncCartData: () => {},
})

export default function CartContextProvider({ children }: { children: React.ReactNode }) {
  const [noOfCartItems, setNoOfCartItems] = useState(0)
  const [cartItems, setCartItems] = useState<CartProductI[]>([])
  const [totalCartPrice, setTotalCartPrice] = useState(0)
  const [cartId, setCartId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [hasHydrated, setHasHydrated] = useState(false)
  const [isDrawerOpen, setDrawerOpen] = useState(false)
  const { data: session, status } = useSession()
  const isAuthenticated = status === "authenticated" && Boolean(session?.user)

  const syncCartData = useCallback((data: CartDataI | null, resolvedCartId?: string) => {
    if (!data) {
      setCartItems([])
      setTotalCartPrice(0)
      setNoOfCartItems(0)
      if (resolvedCartId !== undefined) setCartId(resolvedCartId || null)
      return
    }
    const products = Array.isArray(data.products) ? data.products : []
    const itemCount = products.reduce((acc, prod) => acc + (prod.count || 1), 0)
    const computedTotal = products.reduce(
      (acc, prod) => acc + (prod.price || 0) * (prod.count || 1),
      0
    )
    setCartItems(products)
    setTotalCartPrice(data.totalCartPrice ?? computedTotal)
    setNoOfCartItems(itemCount)
    setHasHydrated(true)
    if (resolvedCartId) {
      setCartId(resolvedCartId)
    } else if (data._id) {
      setCartId(data._id)
    }
  }, [])

  const handleCart = useCallback(async () => {
    if (!isAuthenticated) {
      setNoOfCartItems(0)
      setCartItems([])
      setTotalCartPrice(0)
      setCartId(null)
      setHasHydrated(false)
      return
    }

    try {
      setIsLoading(true)
      const data: CartI = await getLoggedUserCart()
      if (data?.status === "success" && data?.data) {
        const products = Array.isArray(data.data.products) ? data.data.products : []
        const count =
          typeof data.numOfCartItems === "number"
            ? data.numOfCartItems
            : products.reduce((accu, prod) => (prod.count || 1) + accu, 0)
        setCartItems(products)
        setTotalCartPrice(data.data.totalCartPrice ?? 0)
        setCartId(data.cartId || data.data._id || null)
        setNoOfCartItems(count)
      } else if (typeof data?.numOfCartItems === "number") {
        setNoOfCartItems(data.numOfCartItems)
        setCartItems([])
        setTotalCartPrice(0)
      } else {
        setNoOfCartItems(0)
        setCartItems([])
        setTotalCartPrice(0)
        setCartId(null)
      }
    } catch (error) {
      console.error(error)
      setNoOfCartItems(0)
      setCartItems([])
      setTotalCartPrice(0)
    } finally {
      setIsLoading(false)
      setHasHydrated(true)
    }
  }, [isAuthenticated])

  const openCartDrawer = useCallback(() => {
    setDrawerOpen(true)
    if (isAuthenticated) {
      handleCart()
    }
  }, [isAuthenticated, handleCart])

  useEffect(() => {
    if (status !== "loading") {
      handleCart()
    }
  }, [status, handleCart])

  const effectiveLoading = isLoading || (isAuthenticated && !hasHydrated)

  return (
    <cartContext.Provider
      value={{
        noOfCartItems,
        handleCart,
        isLoading: effectiveLoading,
        hasHydrated,
        cartItems,
        totalCartPrice,
        cartId,
        isDrawerOpen,
        setDrawerOpen,
        openCartDrawer,
        syncCartData,
      }}
    >
      {children}
    </cartContext.Provider>
  )
}
