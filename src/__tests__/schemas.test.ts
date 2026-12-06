import { describe, expect, it } from "vitest"
import { loginSchema, registerSchema } from "@/schema/auth.schema"
import { forgotPasswordSchema } from "@/schema/forgot-password.schema"
import { verifyCodeSchema } from "@/schema/verify-code.schema"
import { resetPasswordSchema } from "@/schema/reset-password.schema"
import { changePasswordSchema } from "@/schema/change-password.schema"
import { profileSchema } from "@/schema/profile.schema"
import { addressSchema } from "@/schema/address.schema"
import { checkoutSchema } from "@/schema/checkout.schema"

describe("Validation Schemas", () => {
  it("validates registerSchema and rejects malformed Egyptian phone + mismatched passwords", () => {
    const valid = registerSchema.safeParse({
      name: "  Alex Morgan ",
      email: "alex@example.com ",
      password: "Password123",
      rePassword: "Password123",
      phone: "01012345678",
    })
    expect(valid.success).toBe(true)

    const mismatch = registerSchema.safeParse({
      name: "Alex",
      email: "alex@example.com",
      password: "Password123",
      rePassword: "DifferentPassword",
      phone: "01012345678",
    })
    expect(mismatch.success).toBe(false)

    const badPhone = registerSchema.safeParse({
      name: "Alex",
      email: "alex@example.com",
      password: "Password123",
      rePassword: "Password123",
      phone: "+2001012345678",
    })
    expect(badPhone.success).toBe(false)
  })

  it("validates loginSchema trimmed credentials", () => {
    expect(
      loginSchema.safeParse({ email: " user@example.com ", password: "secret12" }).success
    ).toBe(true)
    expect(loginSchema.safeParse({ email: "not-an-email", password: "secret12" }).success).toBe(
      false
    )
    expect(loginSchema.safeParse({ email: "user@example.com", password: "123" }).success).toBe(
      false
    )
  })

  it("validates password recovery & change password schemas", () => {
    expect(forgotPasswordSchema.safeParse({ email: "member@nexora.test" }).success).toBe(true)
    expect(forgotPasswordSchema.safeParse({ email: "bad" }).success).toBe(false)

    expect(verifyCodeSchema.safeParse({ resetCode: " 123456 " }).success).toBe(true)
    expect(verifyCodeSchema.safeParse({ resetCode: "12345a" }).success).toBe(false)
    expect(verifyCodeSchema.safeParse({ resetCode: "123" }).success).toBe(false)

    expect(
      resetPasswordSchema.safeParse({
        newPassword: "newSecret99",
        confirmPassword: "newSecret99",
      }).success
    ).toBe(true)
    expect(
      resetPasswordSchema.safeParse({
        newPassword: "newSecret99",
        confirmPassword: "mismatch",
      }).success
    ).toBe(false)

    expect(
      changePasswordSchema.safeParse({
        currentPassword: "oldPassword1",
        password: "newPassword2",
        rePassword: "",
      }).success
    ).toBe(false)

    expect(
      changePasswordSchema.safeParse({
        currentPassword: "samePassword",
        password: "samePassword",
        rePassword: "samePassword",
      }).success
    ).toBe(false)
  })

  it("validates profileSchema, addressSchema, and checkoutSchema", () => {
    expect(
      profileSchema.safeParse({
        name: "Nadia Hassan",
        email: "nadia@example.com",
        phone: "+201112345678",
      }).success
    ).toBe(true)

    expect(
      addressSchema.safeParse({
        name: "Maadi Studio",
        details: "Road 9, Building 14, Apt 3",
        city: "Cairo",
        phone: "01234567890",
      }).success
    ).toBe(true)

    expect(
      addressSchema.safeParse({
        name: "H",
        details: "Hi",
        city: "C",
        phone: "1234",
      }).success
    ).toBe(false)

    expect(
      checkoutSchema.safeParse({
        shippingAddress: {
          details: "14 El-Tahrir St, Apt 4B",
          city: "Cairo",
          phone: "01512345678",
        },
      }).success
    ).toBe(true)

    expect(
      checkoutSchema.safeParse({
        shippingAddress: {
          details: "14",
          city: "C",
          phone: "+2001012345678",
        },
      }).success
    ).toBe(false)
  })
})
