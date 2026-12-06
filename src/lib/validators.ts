export const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/

/** Accepts standard Egyptian mobile numbers: 01012345678, +201012345678, 201012345678 */
export const EGYPT_PHONE_REGEX = /^(?:(?:\+20|20)1|01)[0125][0-9]{8}$/

export function isValidObjectId(value: unknown): value is string {
  return typeof value === "string" && OBJECT_ID_REGEX.test(value.trim())
}

/**
 * Ensures redirect callback targets remain strictly relative same-origin paths.
 * Rejects protocol-relative URLs (//evil.com), explicit schemes, backslashes, or control characters.
 */
export function sanitizeRelativeCallbackUrl(
  candidate: string | null | undefined,
  fallback = "/account"
): string {
  if (!candidate || typeof candidate !== "string") {
    return fallback
  }
  const trimmed = candidate.trim()
  if (!trimmed.startsWith("/")) {
    return fallback
  }
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\") || trimmed.includes("\\")) {
    return fallback
  }
  if (/[\r\n\t\0]/.test(trimmed)) {
    return fallback
  }
  try {
    const parsed = new URL(trimmed, "http://localhost")
    if (parsed.origin !== "http://localhost") {
      return fallback
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`
  } catch {
    return fallback
  }
}

/**
 * Lightweight re-entrant async lock for preventing duplicate form submissions or mutations.
 */
export function createAsyncSubmitGuard() {
  let locked = false

  return {
    isLocked: () => locked,
    async run<T>(task: () => Promise<T>): Promise<T | undefined> {
      if (locked) {
        return undefined
      }
      locked = true
      try {
        return await task()
      } finally {
        locked = false
      }
    },
  }
}
