import { getToken } from "next-auth/jwt"
import { NextRequest, NextResponse } from "next/server"
import { getAuthSecret } from "@/lib/env"
import { sanitizeRelativeCallbackUrl } from "@/lib/validators"
import {
  getLocaleFromPathname,
  LOCALE_COOKIE_NAME,
  LOCALE_HEADER_NAME,
  localizePath,
  PATHNAME_HEADER_NAME,
  stripLocalePrefix,
} from "@/i18n/config"

const AUTH_PAGES = new Set([
  "/login",
  "/register",
  "/forgotpassword",
  "/verifycode",
  "/resetpassword",
])

function isProtectedPath(pathname: string): boolean {
  return (
    pathname === "/account" ||
    pathname.startsWith("/account/") ||
    pathname === "/allorders" ||
    pathname.startsWith("/allorders/") ||
    pathname === "/cart" ||
    pathname === "/wishlist" ||
    pathname === "/changepassword"
  )
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const locale = getLocaleFromPathname(pathname)
  const strippedPath = stripLocalePrefix(pathname)

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(LOCALE_HEADER_NAME, locale)
  requestHeaders.set(PATHNAME_HEADER_NAME, strippedPath)

  const needsAuthCheck =
    isProtectedPath(strippedPath) || AUTH_PAGES.has(strippedPath)

  if (needsAuthCheck) {
    const secret = getAuthSecret()
    const isHttps =
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https"

    const token = await getToken({
      req: request,
      secret,
      secureCookie: isHttps,
    })

    const isExpiredToken = Boolean(
      token &&
        (token.isExpired ||
          !token.token ||
          (typeof token.tokenExp === "number" &&
            Date.now() >= token.tokenExp * 1000))
    )
    const isAuthenticated = Boolean(token && !isExpiredToken)

    if (isAuthenticated && AUTH_PAGES.has(strippedPath)) {
      const target = localizePath("/account", locale)
      return NextResponse.redirect(new URL(target, request.url))
    }

    if (!isAuthenticated && isProtectedPath(strippedPath)) {
      const loginPath = localizePath("/login", locale)
      const loginUrl = new URL(loginPath, request.url)
      const defaultFallback = localizePath("/account", locale)
      const safeCallback = sanitizeRelativeCallbackUrl(
        `${pathname}${search}`,
        defaultFallback
      )
      loginUrl.searchParams.set("callbackUrl", safeCallback)
      if (isExpiredToken) {
        loginUrl.searchParams.set("expired", "1")
      }
      return NextResponse.redirect(loginUrl)
    }
  }

  if (locale === "ar") {
    const rewriteUrl = new URL(`${strippedPath}${search}`, request.url)
    const response = NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    })
    response.cookies.set(LOCALE_COOKIE_NAME, "ar", {
      path: "/",
      sameSite: "lax",
    })
    return response
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  })
  response.cookies.set(LOCALE_COOKIE_NAME, "en", {
    path: "/",
    sameSite: "lax",
  })
  return response
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon\\.svg|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff2?|css|js|map)$).*)",
  ],
}
