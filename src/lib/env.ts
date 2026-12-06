export const DEFAULT_API_BASE_URL = "https://ecommerce.routemisr.com/api/v1"

const globalForAuthSecret = globalThis as typeof globalThis & {
  __nexoraEphemeralAuthSecret?: string
  __nexoraWarnedMissingSecret?: boolean
}

function generateEphemeralSecret(): string {
  const bytes = new Uint8Array(32)
  globalThis.crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

/**
 * Returns the validated RouteMisr API base URL, falling back to DEFAULT_API_BASE_URL.
 */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!configured) {
    return DEFAULT_API_BASE_URL
  }

  const normalized = configured.replace(/\/+$/, "")
  if (
    normalized.startsWith("https://") ||
    normalized.startsWith("http://localhost") ||
    normalized.startsWith("http://127.0.0.1")
  ) {
    return normalized
  }

  return DEFAULT_API_BASE_URL
}

/**
 * Resolves the NextAuth JWT signing secret.
 * Never embeds a hardcoded public literal; fails fast in production when missing.
 */
export function getAuthSecret(): string {
  const configured =
    process.env.NEXTAUTH_SECRET?.trim() || process.env.AUTH_SECRET?.trim()

  if (configured) {
    return configured
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "NEXTAUTH_SECRET (or AUTH_SECRET) environment variable is required in production."
    )
  }

  if (!globalForAuthSecret.__nexoraEphemeralAuthSecret) {
    globalForAuthSecret.__nexoraEphemeralAuthSecret = generateEphemeralSecret()
  }

  if (!globalForAuthSecret.__nexoraWarnedMissingSecret) {
    globalForAuthSecret.__nexoraWarnedMissingSecret = true
    console.warn(
      "[NEXORA] NEXTAUTH_SECRET is not set; using an ephemeral process secret for non-production. Set NEXTAUTH_SECRET in .env.local."
    )
  }

  return globalForAuthSecret.__nexoraEphemeralAuthSecret
}

const VALID_HOST_HEADER_REGEX = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/

/**
 * Derives the trusted application origin for Stripe checkout redirects strictly server-side.
 * Never accepts arbitrary client-supplied origin strings.
 */
export function getAllowedAppOrigin(headerList?: {
  get(name: string): string | null
}): string {
  const configuredUrl = process.env.NEXTAUTH_URL?.trim()
  if (configuredUrl) {
    try {
      const parsed = new URL(configuredUrl)
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin
      }
    } catch {
      // Fall through to validated host header check if NEXTAUTH_URL is malformed
    }
  }

  const rawHost = headerList?.get("host")?.trim()
  if (rawHost && VALID_HOST_HEADER_REGEX.test(rawHost)) {
    const isLocalHost =
      rawHost.startsWith("localhost") || rawHost.startsWith("127.0.0.1")
    const proto = isLocalHost ? "http" : "https"
    return `${proto}://${rawHost}`
  }

  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    process.env.VERCEL_URL?.trim()
  if (vercelHost && VALID_HOST_HEADER_REGEX.test(vercelHost)) {
    return `https://${vercelHost}`
  }

  return "http://localhost:3000"
}
