import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mockGetAuthenticatedUserContext = vi.fn()
const mockHeaders = vi.fn()

vi.mock("@/lib/auth", () => ({
  getAuthenticatedUserContext: (...args: unknown[]) =>
    mockGetAuthenticatedUserContext(...args),
}))

vi.mock("next/headers", () => ({
  headers: () => mockHeaders(),
}))

import { getUserOrderById, getUserOrders } from "@/actions/order.action"
import { checkoutCashUser, checkoutUser, updateCartProductCount } from "@/actions/cart.action"
import {
  addUserAddress,
  deleteUserAddress,
  getUserAddressById,
  getUserAddresses,
} from "@/actions/address.action"
import { registerAccount, updateUserProfile } from "@/actions/account.action"
import { changePassword, forgotPassword, resetPassword, verifyResetCode } from "@/actions/password.action"

const VALID_USER_ID = "6408e92a6406cd15828e8f30"
const VALID_CART_ID = "6408e92a6406cd15828e8f31"
const VALID_ADDRESS_ID = "6408e92a6406cd15828e8f32"
const VALID_ORDER_ID = "6408e92a6406cd15828e8f33"
const OTHER_ORDER_ID = "6408e92a6406cd15828e8f99"

describe("Server Actions — IDOR Prevention, Checkout Integrity & Account APIs", () => {
  const originalFetch = global.fetch
  const originalNextAuthUrl = process.env.NEXTAUTH_URL

  beforeEach(() => {
    vi.clearAllMocks()
    process.env.NEXTAUTH_URL = "https://store.nexora.example"
    mockHeaders.mockResolvedValue(new Headers({ host: "evil.example" }))
    mockGetAuthenticatedUserContext.mockResolvedValue({
      token: "verified.user.jwt",
      userId: VALID_USER_ID,
      name: "Nadia Hassan",
      email: "nadia@example.com",
      role: "user",
    })
  })

  afterEach(() => {
    global.fetch = originalFetch
    process.env.NEXTAUTH_URL = originalNextAuthUrl
  })

  it("derives order ownership strictly from verified session JWT (IDOR blocked)", async () => {
    const ordersPayload = [
      {
        _id: VALID_ORDER_ID,
        id: 101,
        totalOrderPrice: 1200,
        shippingPrice: 0,
        taxPrice: 0,
        paymentMethodType: "cash",
        isPaid: false,
        isDelivered: false,
        createdAt: "2026-02-01T10:00:00.000Z",
        updatedAt: "2026-02-01T10:00:00.000Z",
        cartItems: [],
        shippingAddress: { details: "Cairo", city: "Cairo", phone: "01012345678" },
        user: { _id: VALID_USER_ID, name: "Nadia", email: "nadia@example.com" },
      },
    ]
    const fetchMock = vi
      .fn()
      .mockImplementation(async () => new Response(JSON.stringify(ordersPayload), { status: 200 }))
    global.fetch = fetchMock

    const orders = await getUserOrders()
    expect(orders).toHaveLength(1)
    expect(String(fetchMock.mock.calls[0][0])).toContain(`/orders/user/${VALID_USER_ID}`)

    // Accessing an order not owned by the user returns null
    const unauthorizedOrder = await getUserOrderById(OTHER_ORDER_ID)
    expect(unauthorizedOrder).toBeNull()

    // Owned order is returned cleanly
    const ownedOrder = await getUserOrderById(VALID_ORDER_ID)
    expect(ownedOrder?._id).toBe(VALID_ORDER_ID)

    // Unauthenticated call throws
    mockGetAuthenticatedUserContext.mockResolvedValueOnce(null)
    await expect(getUserOrders()).rejects.toThrow(/UNAUTHORIZED/i)
  })

  it("validates checkout payloads server-side, verifies live cart, and enforces trusted Stripe return URL", async () => {
    const fetchMock = vi
      .fn()
      // First call inside verifyCheckoutPreconditions -> getLoggedUserCart()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: "success",
            numOfCartItems: 1,
            cartId: VALID_CART_ID,
            data: {
              _id: VALID_CART_ID,
              cartOwner: VALID_USER_ID,
              products: [{ count: 1, id: "item1", price: 500, product: { _id: "p1" } }],
              totalCartPrice: 500,
            },
          }),
          { status: 200 }
        )
      )
      // Second call -> POST /orders/checkout-session/:cartId?url=...
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: "success",
            session: { url: "https://checkout.stripe.com/pay/cs_test_123" },
          }),
          { status: 200 }
        )
      )

    global.fetch = fetchMock

    const stripeRes = await checkoutUser(
      {
        shippingAddress: {
          details: "14 El-Tahrir St, Apt 4B",
          city: "Cairo",
          phone: "01012345678",
        },
      },
      VALID_CART_ID
    )

    expect(stripeRes.status).toBe("success")
    const checkoutCallUrl = String(fetchMock.mock.calls[1][0])
    expect(checkoutCallUrl).toContain(
      `?url=${encodeURIComponent("https://store.nexora.example")}`
    )

    // Reject invalid address payload server-side
    await expect(
      checkoutCashUser(
        {
          shippingAddress: {
            details: "14",
            city: "C",
            phone: "invalid-phone",
          },
        },
        VALID_CART_ID
      )
    ).rejects.toThrow(/at least 5 characters/i)

    // Reject cartId mismatch with live user cart
    global.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: "success",
          numOfCartItems: 1,
          cartId: VALID_CART_ID,
          data: {
            _id: VALID_CART_ID,
            products: [{ count: 1, id: "item1", price: 500, product: { _id: "p1" } }],
          },
        }),
        { status: 200 }
      )
    )
    const OTHER_CART_ID = "6408e92a6406cd15828e8fff"
    await expect(
      checkoutCashUser(
        {
          shippingAddress: {
            details: "14 El-Tahrir St, Apt 4B",
            city: "Cairo",
            phone: "01012345678",
          },
        },
        OTHER_CART_ID
      )
    ).rejects.toThrow(/updated/i)

    // Reject invalid cart quantity bounds
    await expect(updateCartProductCount(VALID_CART_ID, 0)).rejects.toThrow(/between 1 and 99/i)
  })

  it("handles Address Book CRUD (GET list, GET :id, POST, DELETE) and invalid ObjectIds", async () => {
    const addressesPayload = {
      status: "success",
      data: [
        {
          _id: VALID_ADDRESS_ID,
          name: "Home",
          details: "14 El-Tahrir St",
          city: "Cairo",
          phone: "01012345678",
        },
      ],
    }
    global.fetch = vi
      .fn()
      .mockImplementation(
        async () => new Response(JSON.stringify(addressesPayload), { status: 200 })
      )

    const listRes = await getUserAddresses()
    expect(listRes.ok).toBe(true)
    expect(listRes.data).toHaveLength(1)

    const invalidGet = await getUserAddressById("bad-id")
    expect(invalidGet.ok).toBe(false)

    const addRes = await addUserAddress({
      name: "Office",
      details: "Smart Village B12",
      city: "Giza",
      phone: "01112345678",
    })
    expect(addRes.ok).toBe(true)

    const delRes = await deleteUserAddress(VALID_ADDRESS_ID)
    expect(delRes.ok).toBe(true)
  })

  it("handles profile update, duplicate registration, and password recovery actions", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          message: "success",
          user: { name: "Nadia Updated", email: "nadia@example.com", role: "user" },
        }),
        { status: 200 }
      )
    )

    const profileRes = await updateUserProfile({
      name: "Nadia Updated",
      email: "nadia@example.com",
      phone: "01012345678",
    })
    expect(profileRes.ok).toBe(true)
    expect(profileRes.data?.name).toBe("Nadia Updated")

    global.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({ statusMsg: "fail", message: "Account Already Exists" }),
        { status: 409 }
      )
    )
    const dupReg = await registerAccount({
      name: "Nadia",
      email: "nadia@example.com",
      password: "Password123",
      rePassword: "Password123",
      phone: "01012345678",
    })
    expect(dupReg.ok).toBe(false)
    expect(dupReg.message).toMatch(/already exists/i)

    global.fetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ statusMsg: "success", message: "Reset code sent" }), {
          status: 200,
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: "Success" }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ token: "new.jwt.token" }), { status: 200 })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "success" }), { status: 200 })
      )

    await expect(forgotPassword("nadia@example.com")).resolves.toMatchObject({
      statusMsg: "success",
    })
    await expect(verifyResetCode("123456")).resolves.toMatchObject({
      status: "Success",
    })
    await expect(resetPassword("nadia@example.com", "NewPass99")).resolves.toMatchObject({
      token: "new.jwt.token",
    })
    await expect(
      changePassword("OldPass11", "NewPass22", "NewPass22")
    ).resolves.toMatchObject({ message: "success" })
  })
})
