import { CartDataI, CartProductI } from "./cart"

export interface CartContextI {
  noOfCartItems: number
  handleCart: () => Promise<void> | void
  isLoading: boolean
  hasHydrated: boolean
  cartItems: CartProductI[]
  totalCartPrice: number
  cartId: string | null
  isDrawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  openCartDrawer: () => void
  syncCartData: (data: CartDataI | null) => void
}
