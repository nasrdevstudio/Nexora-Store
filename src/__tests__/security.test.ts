import { NextRequest } from "next/server"
import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  createAsyncSubmitGuard,
  isValidObjectId,
  sanitizeRelativeCallbackUrl,
} from "@/lib/validators"
import { getAllowedAppOrigin, getAuthSecret } from "@/lib/env"

const mockGetToken = vi.fn()
vi.mock("next-auth/jwt", () => ({
  getToken: (...args: unknown[]) => mockGetToken(...args),
}))

import { middleware } from "@/middleware"

describe("Security Controls, Validators & Middleware", () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    process.env = { ...originalEnv }
    vi.unstubAllEnvs()
    vi.clearAllMocks()
  })

  it("validates MongoDB ObjectIds strictly and blocks path traversal", () => {
    expect(isValidObjectId("6408e92a6406cd15828e8f30")).toBe(true)
    expect(isValidObjectId(" ../users ")).toBe(false)
    expect(isValidObjectId("6408e92a6406cd15828e8f30/admin")).toBe(false)
    expect(isValidObjectId("short")).toBe(false)
  })

  it("blocks open redirect callback URLs while preserving safe internal paths", () => {
    expect(sanitizeRelativeCallbackUrl("/account/addresses?tab=saved")).toBe(
      "/account/addresses?tab=saved"
    )
    expect(sanitizeRelativeCallbackUrl("//evil.example.com")).toBe("/account")
    expect(sanitizeRelativeCallbackUrl("https://evil.example.com/phish")).toBe("/account")
    expect(sanitizeRelativeCallbackUrl("javascript:alert(1)")).toBe("/account")
    expect(sanitizeRelativeCallbackUrl("/\\evil.example.com")).toBe("/account")
  })

  it("fails closed in production when NEXTAUTH_SECRET is unset and never returns legacy hardcoded secret", () => {
    vi.stubEnv("NODE_ENV", "production")
    delete process.env.NEXTAUTH_SECRET
    delete process.env.AUTH_SECRET

    expect(() => getAuthSecret()).toThrow(/NEXTAUTH_SECRET/i)

    process.env.NEXTAUTH_SECRET = "test_secret_configured_for_unit_tests_32chars"
    const configured = getAuthSecret()
    expect(configured).toBe("test_secret_configured_for_unit_tests_32chars")
    expect(configured).not.toContain("nexora_store_super_secret")
  })

  it("derives trusted app origin from NEXTAUTH_URL and rejects spoofed host headers", () => {
    process.env.NEXTAUTH_URL = "https://store.nexora.example/callback"
    const maliciousHeaders = new Headers({
      host: "attacker.example/evil@redirect",
    })
    expect(getAllowedAppOrigin(maliciousHeaders)).toBe("https://store.nexora.example")

    delete process.env.NEXTAUTH_URL
    expect(getAllowedAppOrigin(maliciousHeaders)).toBe("http://localhost:3000")

    const validHeaders = new Headers({ host: "nexora.example" })
    expect(getAllowedAppOrigin(validHeaders)).toBe("https://nexora.example")
  })

  it("prevents duplicate async execution with createAsyncSubmitGuard", async () => {
    const guard = createAsyncSubmitGuard()
    let calls = 0
    const slowTask = () =>
      guard.run(async () => {
        calls++
        await new Promise((r) => setTimeout(r, 20))
        return "done"
      })

    const [first, second] = await Promise.all([slowTask(), slowTask()])
    expect(calls).toBe(1)
    expect(first).toBe("done")
    expect(second).toBeUndefined()
  })

  it("protects private routes and redirects expired tokens in middleware", async () => {
    process.env.NEXTAUTH_SECRET = "unit-test-secret"
    mockGetToken.mockResolvedValue(null)

    const unauthAccount = await middleware(new NextRequest("http://localhost:3000/account"))
    expect(unauthAccount.status).toBe(307)
    expect(unauthAccount.headers.get("location")).toBe(
      "http://localhost:3000/login?callbackUrl=%2Faccount"
    )

    const unauthOrderDetail = await middleware(
      new NextRequest("http://localhost:3000/allorders/6408e92a6406cd15828e8f30")
    )
    expect(unauthOrderDetail.status).toBe(307)
    expect(unauthOrderDetail.headers.get("location")).toContain(
      "/login?callbackUrl=%2Fallorders%2F6408e92a6406cd15828e8f30"
    )

    // Expired embedded RouteMisr token triggers expired=1 redirect
    mockGetToken.mockResolvedValue({
      token: "stale.jwt.token",
      tokenExp: Math.floor(Date.now() / 1000) - 60,
    })
    const expiredCart = await middleware(new NextRequest("http://localhost:3000/cart"))
    expect(expiredCart.status).toBe(307)
    expect(expiredCart.headers.get("location")).toBe(
      "http://localhost:3000/login?callbackUrl=%2Fcart&expired=1"
    )

    // Valid authenticated user visiting /login redirects to /account
    mockGetToken.mockResolvedValue({
      token: "valid.jwt.token",
      tokenExp: Math.floor(Date.now() / 1000) + 3600,
    })
    const authLogin = await middleware(new NextRequest("http://localhost:3000/login"))
    expect(authLogin.status).toBe(307)
    expect(authLogin.headers.get("location")).toBe("http://localhost:3000/account")
  })

  it("rewrites /ar storefront routes with locale cookie and preserves /ar prefix across auth redirects", async () => {
    process.env.NEXTAUTH_SECRET = "unit-test-secret"
    mockGetToken.mockResolvedValue(null)

    const arCatalog = await middleware(
      new NextRequest("http://localhost:3000/ar/products?sort=price")
    )
    expect(arCatalog.status).toBe(200)
    expect(arCatalog.headers.get("x-middleware-rewrite")).toBe(
      "http://localhost:3000/products?sort=price"
    )
    expect(arCatalog.cookies.get("nexora_locale")?.value).toBe("ar")

    const unauthArAccount = await middleware(
      new NextRequest("http://localhost:3000/ar/account")
    )
    expect(unauthArAccount.status).toBe(307)
    expect(unauthArAccount.headers.get("location")).toBe(
      "http://localhost:3000/ar/login?callbackUrl=%2Far%2Faccount"
    )

    mockGetToken.mockResolvedValue({
      token: "valid.jwt.token",
      tokenExp: Math.floor(Date.now() / 1000) + 3600,
    })
    const authArLogin = await middleware(
      new NextRequest("http://localhost:3000/ar/login")
    )
    expect(authArLogin.status).toBe(307)
    expect(authArLogin.headers.get("location")).toBe("http://localhost:3000/ar/account")
  })
})
