import { routemisrRequest, RouteMisrApiError } from "@/lib/routemisr-client"
import { loginSchema, loginSchemaType, registerSchema, registerSchemaType } from "@/schema/auth.schema"

interface AuthResponsePayload {
  message: string
  user?: {
    name: string
    email: string
    role: string
  }
  token?: string
}

export async function registerUser(formData: registerSchemaType) {
  const parsed = registerSchema.safeParse(formData)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid registration details")
  }

  try {
    return await routemisrRequest<AuthResponsePayload>("/auth/signup", {
      method: "POST",
      body: parsed.data,
    })
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      throw new Error(error.message)
    }
    throw error
  }
}

export async function loginUser(formData: loginSchemaType) {
  const parsed = loginSchema.safeParse(formData)
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid sign-in details")
  }

  try {
    return await routemisrRequest<AuthResponsePayload>("/auth/signin", {
      method: "POST",
      body: parsed.data,
    })
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      throw new Error(error.message)
    }
    throw error
  }
}
