import * as z from "zod"
import { EGYPT_PHONE_REGEX } from "@/lib/validators"
import type { Dictionary } from "./dictionaries/en"

export function createLoginSchema(dict: Dictionary) {
  return z.object({
    email: z
      .string()
      .trim()
      .min(1, dict.validation.emailRequired)
      .email(dict.validation.emailInvalid),
    password: z
      .string()
      .min(1, dict.validation.passwordRequired)
      .min(6, dict.validation.passwordMin),
  })
}

export function createRegisterSchema(dict: Dictionary) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, dict.validation.nameRequired)
        .min(3, dict.validation.nameMin),
      email: z
        .string()
        .trim()
        .min(1, dict.validation.emailRequired)
        .email(dict.validation.emailInvalid),
      password: z
        .string()
        .min(1, dict.validation.passwordRequired)
        .min(6, dict.validation.passwordMin),
      rePassword: z.string().min(1, dict.validation.confirmRequired),
      phone: z
        .string()
        .trim()
        .min(1, dict.validation.phoneRequired)
        .regex(EGYPT_PHONE_REGEX, dict.validation.phoneInvalid),
    })
    .refine((data) => data.password === data.rePassword, {
      path: ["rePassword"],
      message: dict.validation.passwordsMismatch,
    })
}

export function createForgotPasswordSchema(dict: Dictionary) {
  return z.object({
    email: z
      .string()
      .trim()
      .min(1, dict.validation.emailRequired)
      .email({ message: dict.validation.emailInvalid }),
  })
}

export function createVerifyCodeSchema(dict: Dictionary) {
  return z.object({
    resetCode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, dict.validation.resetCodeInvalid),
  })
}

export function createResetPasswordSchema(dict: Dictionary) {
  return z
    .object({
      newPassword: z.string().min(6, dict.validation.passwordMin),
      confirmPassword: z.string().min(1, dict.validation.confirmRequired),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: dict.validation.passwordsMismatch,
      path: ["confirmPassword"],
    })
}

export function createChangePasswordSchema(dict: Dictionary) {
  return z
    .object({
      currentPassword: z
        .string()
        .min(6, dict.validation.currentPasswordMin),
      password: z.string().min(6, dict.validation.passwordMin),
      rePassword: z.string().min(1, dict.validation.confirmRequired),
    })
    .refine((data) => data.password === data.rePassword, {
      message: dict.validation.passwordsMismatch,
      path: ["rePassword"],
    })
    .refine((data) => data.currentPassword !== data.password, {
      message: dict.validation.newPasswordDiffers,
      path: ["password"],
    })
}

export function createProfileSchema(dict: Dictionary) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(3, dict.validation.nameMin)
      .max(60, dict.validation.nameMax),
    email: z
      .string()
      .trim()
      .min(1, dict.validation.emailRequired)
      .email(dict.validation.emailInvalid),
    phone: z
      .string()
      .trim()
      .regex(EGYPT_PHONE_REGEX, dict.validation.phoneInvalid),
  })
}

export function createAddressSchema(dict: Dictionary) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(2, dict.validation.addressLabelMin)
      .max(40, dict.validation.addressLabelMax),
    details: z
      .string()
      .trim()
      .min(5, dict.validation.streetMin)
      .max(200, dict.validation.streetMax),
    city: z
      .string()
      .trim()
      .min(2, dict.validation.cityMin)
      .max(60, dict.validation.cityMax),
    phone: z
      .string()
      .trim()
      .regex(EGYPT_PHONE_REGEX, dict.validation.phoneInvalid),
  })
}

export function createCheckoutSchema(dict: Dictionary) {
  return z.object({
    shippingAddress: z.object({
      details: z
        .string()
        .trim()
        .min(5, dict.validation.streetMin)
        .max(200, dict.validation.streetMax),
      city: z
        .string()
        .trim()
        .min(2, dict.validation.cityMin)
        .max(60, dict.validation.cityMax),
      phone: z
        .string()
        .trim()
        .regex(EGYPT_PHONE_REGEX, dict.validation.phoneInvalid),
    }),
  })
}
