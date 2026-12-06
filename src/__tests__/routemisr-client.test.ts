import { afterEach, describe, expect, it, vi } from "vitest"
import { RouteMisrApiError, routemisrRequest } from "@/lib/routemisr-client"

describe("routemisrRequest HTTP client", () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
    vi.restoreAllMocks()
  })

  it("handles empty 401 bodies cleanly without JSON SyntaxError", async () => {
    global.fetch = vi.fn().mockResolvedValue(new Response("", { status: 401 }))

    await expect(
      routemisrRequest("/addresses", { method: "GET", token: "expired-jwt", retries: 0 })
    ).rejects.toMatchObject({
      name: "RouteMisrApiError",
      status: 401,
      code: "UNAUTHORIZED",
      isUnauthorized: true,
    })
  })

  it("handles non-JSON 502 HTML error pages cleanly", async () => {
    global.fetch = vi
      .fn()
      .mockResolvedValue(new Response("<html>502 Bad Gateway</html>", { status: 502 }))

    await expect(
      routemisrRequest("/cart", { method: "GET", token: "valid-jwt", retries: 0 })
    ).rejects.toBeInstanceOf(RouteMisrApiError)
  })

  it("retries transient 503 only on GET and never retries POST mutations", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("Unavailable", { status: 503 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: "success", data: [] }), { status: 200 })
      )

    global.fetch = fetchMock
    const getResult = await routemisrRequest<{ status: string }>("/addresses", {
      method: "GET",
      token: "valid-jwt",
    })
    expect(getResult.status).toBe("success")
    expect(fetchMock).toHaveBeenCalledTimes(2)

    const [, firstInit] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(firstInit.cache).toBe("no-store")
    expect((firstInit.headers as Record<string, string>).token).toBe("valid-jwt")

    // Now test POST does NOT retry on 503
    const postFetchMock = vi
      .fn()
      .mockResolvedValue(new Response("Unavailable", { status: 503 }))
    global.fetch = postFetchMock

    await expect(
      routemisrRequest("/orders/1234", {
        method: "POST",
        token: "valid-jwt",
        body: { shippingAddress: {} },
      })
    ).rejects.toBeInstanceOf(RouteMisrApiError)
    expect(postFetchMock).toHaveBeenCalledTimes(1)
  })

  it("extracts RouteMisr validation field errors on 400 responses", async () => {
    global.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          message: "fail",
          errors: {
            param: "email",
            msg: "Email already registered",
          },
        }),
        { status: 409 }
      )
    )

    try {
      await routemisrRequest("/users/updateMe", {
        method: "PUT",
        token: "valid-jwt",
        body: { email: "taken@example.com" },
      })
      expect.unreachable("Should have thrown")
    } catch (err) {
      expect(err).toBeInstanceOf(RouteMisrApiError)
      const apiErr = err as RouteMisrApiError
      expect(apiErr.message).toBe("Email already registered")
      expect(apiErr.fieldErrors).toEqual({ email: "Email already registered" })
    }
  })
})
