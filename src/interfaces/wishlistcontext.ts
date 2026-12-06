export interface WishlistContextI {
  count: number
  wishlistIds: string[]
  handleWishlist: () => Promise<void> | void
  isLoadingWishlist: boolean
  hasHydratedWishlist: boolean
}
