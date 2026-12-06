"use server"

import { getAuthenticatedUserContext } from "@/lib/auth"
import { routemisrRequest, RouteMisrApiError } from "@/lib/routemisr-client"
import { changePasswordSchema } from "@/schema/change-password.schema"
import { forgotPasswordSchema } from "@/schema/forgot-password.schema"
import { verifyCodeSchema } from "@/schema/verify-code.schema"
import { z } from "zod"

const serverResetPayloadSchema = z.object({
  email: z.string().trim().email("Valid email address is required"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
})

export async function forgotPassword(userEmail: string) {
  const parsed = forgotPasswordSchema.safeParse({ email: userEmail })
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Please enter a valid email")
  }

  try {
    return await routemisrRequest<{ statusMsg?: string; message?: string }>(
      "/auth/forgotPasswords",
      {
        method: "POST",
        body: { email: parsed.data.email },
      }
    )
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      throw new Error(error.message)
    }
    throw error
  }
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
  rePassword: string
) {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    throw new Error("You must be signed in to update your password.")
  }

  const parsed = changePasswordSchema.safeParse({
    currentPassword,
    password: newPassword,
    rePassword,
  })
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid password inputs")
  }

  try {
    return await routemisrRequest<{ message: string; token?: string }>(
      "/users/changeMyPassword",
      {
        method: "PUT",
        token: ctx.token,
        body: {
          currentPassword: parsed.data.currentPassword,
          password: parsed.data.password,
          rePassword: parsed.data.rePassword,
        },
      }
    )
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      throw new Error(error.message)
    }
    throw error
  }
}

export async function verifyResetCode(resetCode: string) {
  const parsed = verifyCodeSchema.safeParse({ resetCode })
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid verification code")
  }

  try {
    return await routemisrRequest<{ status?: string; message?: string }>(
      "/auth/verifyResetCode",
      {
        method: "POST",
        body: { resetCode: parsed.data.resetCode },
      }
    )
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      throw new Error(error.message)
    }
    throw error
  }
}

export async function resetPassword(email: string, newPassword: string) {
  const parsed = serverResetPayloadSchema.safeParse({ email, newPassword })
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid reset request")
  }

  try {
    return await routemisrRequest<{ token?: string; message?: string }>(
      "/auth/resetPassword",
      {
        method: "PUT",
        body: parsed.data,
      }
    )
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      throw new Error(error.message)
    }
    throw error
  }
}
