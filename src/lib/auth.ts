import { decode } from "next-auth/jwt"
import { cookies } from "next/headers"
import { jwtDecode } from "jwt-decode"
import { DecodedTokenI } from "@/interfaces/decodedtoken"
import { getAuthSecret } from "@/lib/env"
import { isValidObjectId } from "@/lib/validators"

export interface AuthenticatedUserContext {
  token: string
  userId: string
  name: string
  email: string
  role: string
  phone?: string
  exp?: number
}

async function readEncryptedSessionCookie(): Promise<string | undefined> {
  const myCookies = await cookies()

  const direct =
    myCookies.get("__Secure-next-auth.session-token")?.value ||
    myCookies.get("next-auth.session-token")?.value

  if (direct) {
    return direct
  }

  // Reassemble chunked session cookies (> 4KB)
  const prefix = myCookies.has("__Secure-next-auth.session-token.0")
    ? "__Secure-next-auth.session-token."
    : myCookies.has("next-auth.session-token.0")
      ? "next-auth.session-token."
      : null

  if (!prefix) {
    return undefined
  }

  let i = 0
  let chunks = ""
  while (myCookies.has(`${prefix}${i}`)) {
    chunks += myCookies.get(`${prefix}${i}`)?.value || ""
    i++
  }

  return chunks || undefined
}

/**
 * Verifies the HttpOnly NextAuth session cookie server-side and extracts the
 * authenticated RouteMisr bearer token + decoded customer identity.
 * Returns null when unauthenticated, malformed, or expired.
 */
export async function getAuthenticatedUserContext(): Promise<AuthenticatedUserContext | null> {
  const encryptedToken = await readEncryptedSessionCookie()
  if (!encryptedToken) {
    return null
  }

  try {
    const secret = getAuthSecret()
    const sessionJwt = await decode({ token: encryptedToken, secret })
    if (!sessionJwt || sessionJwt.isExpired) {
      return null
    }

    const rawToken =
      typeof sessionJwt.token === "string" ? sessionJwt.token.trim() : ""
    if (!rawToken) {
      return null
    }

    const decodedUpstream = jwtDecode<DecodedTokenI>(rawToken)
    if (!isValidObjectId(decodedUpstream.id)) {
      return null
    }

    if (
      typeof decodedUpstream.exp === "number" &&
      Date.now() >= decodedUpstream.exp * 1000
    ) {
      return null
    }

    return {
      token: rawToken,
      userId: decodedUpstream.id,
      name: sessionJwt.user?.name || decodedUpstream.name || "",
      email: sessionJwt.user?.email || "",
      role: sessionJwt.user?.role || decodedUpstream.role || "user",
      phone: sessionJwt.user?.phone,
      exp: decodedUpstream.exp,
    }
  } catch {
    return null
  }
}

export async function getUserToken(): Promise<string | undefined> {
  const ctx = await getAuthenticatedUserContext()
  return ctx?.token
}
