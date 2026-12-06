"use server"

import { DecodedTokenI } from "@/interfaces/decodedtoken"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { routemisrRequest, RouteMisrApiError } from "@/lib/routemisr-client"
import { registerSchema, registerSchemaType } from "@/schema/auth.schema"
import { ProfileFormValues, profileSchema } from "@/schema/profile.schema"

export interface AccountActionResult<T = unknown> {
  ok: boolean
  message: string
  fieldErrors?: Record<string, string>
  data?: T
}

interface RegisterResponse {
  message: string
  user?: {
    name: string
    email: string
    role: string
  }
  token?: string
}

interface UpdateMeResponse {
  message: string
  user?: {
    name: string
    email: string
    role?: string
    phone?: string
  }
}

interface VerifyTokenResponse {
  message: string
  decoded?: DecodedTokenI
}

export async function registerAccount(
  values: registerSchemaType
): Promise<AccountActionResult> {
  const parsed = registerSchema.safeParse(values)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form")
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message
      }
    }
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Please check your registration details.",
      fieldErrors,
    }
  }

  try {
    const data = await routemisrRequest<RegisterResponse>("/auth/signup", {
      method: "POST",
      body: parsed.data,
    })
    return {
      ok: data.message === "success",
      message: data.message || "success",
    }
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      return {
        ok: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      }
    }
    return {
      ok: false,
      message: "Unable to create your account right now. Please try again.",
    }
  }
}

export async function verifyCurrentToken(): Promise<{
  valid: boolean
  decoded?: DecodedTokenI
}> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    return { valid: false }
  }

  try {
    const data = await routemisrRequest<VerifyTokenResponse>("/auth/verifyToken", {
      method: "GET",
      token: ctx.token,
      retries: 0,
    })
    return {
      valid: data.message === "verified",
      decoded: data.decoded,
    }
  } catch {
    return { valid: false }
  }
}

export async function updateUserProfile(
  values: ProfileFormValues
): Promise<
  AccountActionResult<{
    name: string
    email: string
    role: string
    phone?: string
  }>
> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    return {
      ok: false,
      message: "Your session has expired. Please sign in again.",
    }
  }

  const parsed = profileSchema.safeParse(values)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form")
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message
      }
    }
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Please check your profile details.",
      fieldErrors,
    }
  }

  // Only transmit changed email if different, because RouteMisr's updateMe treats
  // sending the user's own current email differently in some versions — actually RouteMisr
  // checks E-mail uniqueness if email is provided; let's handle duplicate/unchanged gracefully.
  const payload: { name: string; email?: string; phone: string } = {
    name: parsed.data.name,
    phone: parsed.data.phone,
  }
  if (parsed.data.email.toLowerCase() !== ctx.email.toLowerCase()) {
    payload.email = parsed.data.email
  }

  try {
    const res = await routemisrRequest<UpdateMeResponse>("/users/updateMe", {
      method: "PUT",
      token: ctx.token,
      body: payload,
    })

    if (res.message === "success" && res.user) {
      return {
        ok: true,
        message: "Personal details updated successfully.",
        data: {
          name: res.user.name || parsed.data.name,
          email: res.user.email || parsed.data.email,
          role: res.user.role || ctx.role,
          phone: parsed.data.phone,
        },
      }
    }

    return {
      ok: false,
      message: res.message || "Unable to update profile.",
    }
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      return {
        ok: false,
        message: error.message,
        fieldErrors: error.fieldErrors,
      }
    }
    return {
      ok: false,
      message: "Unable to update your profile right now. Please try again.",
    }
  }
}
