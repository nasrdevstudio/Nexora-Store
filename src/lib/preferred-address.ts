const STORAGE_PREFIX = "nexora_preferred_addr_"

function getStorageKey(userId?: string | null): string {
  return `${STORAGE_PREFIX}${userId?.trim() || "default"}`
}

export function getPreferredAddressId(userId?: string | null): string | null {
  if (typeof window === "undefined") return null
  try {
    const value = window.localStorage.getItem(getStorageKey(userId))
    return value && value.trim().length > 0 ? value.trim() : null
  } catch {
    return null
  }
}

export function setPreferredAddressId(
  userId: string | null | undefined,
  addressId: string | null
): void {
  if (typeof window === "undefined") return
  try {
    const key = getStorageKey(userId)
    if (!addressId) {
      window.localStorage.removeItem(key)
    } else {
      window.localStorage.setItem(key, addressId)
    }
  } catch {
    // Ignore localStorage failures in restricted browsing modes
  }
}
