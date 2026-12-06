"use server"

import {
  AddressI,
  AddressesResponseI,
  SingleAddressResponseI,
} from "@/interfaces/address"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { routemisrRequest, RouteMisrApiError } from "@/lib/routemisr-client"
import { isValidObjectId } from "@/lib/validators"
import { AddressFormValues, addressSchema } from "@/schema/address.schema"

export interface AddressActionResult<T = AddressI[]> {
  ok: boolean
  message: string
  data: T
  fieldErrors?: Record<string, string>
}

export async function getUserAddresses(): Promise<AddressActionResult<AddressI[]>> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    return {
      ok: false,
      message: "Your session has expired. Please sign in again.",
      data: [],
    }
  }

  try {
    const res = await routemisrRequest<AddressesResponseI>("/addresses", {
      method: "GET",
      token: ctx.token,
    })
    return {
      ok: true,
      message: "success",
      data: Array.isArray(res?.data) ? res.data : [],
    }
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      return {
        ok: false,
        message: error.message,
        data: [],
      }
    }
    return {
      ok: false,
      message: "Unable to load saved addresses.",
      data: [],
    }
  }
}

export async function getUserAddressById(
  addressId: string
): Promise<AddressActionResult<AddressI | null>> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    return {
      ok: false,
      message: "Your session has expired. Please sign in again.",
      data: null,
    }
  }
  if (!isValidObjectId(addressId)) {
    return {
      ok: false,
      message: "Invalid address identifier.",
      data: null,
    }
  }

  try {
    const res = await routemisrRequest<SingleAddressResponseI>(
      `/addresses/${addressId.trim()}`,
      {
        method: "GET",
        token: ctx.token,
      }
    )
    return {
      ok: true,
      message: "success",
      data: res?.data ?? null,
    }
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      return {
        ok: false,
        message: error.message,
        data: null,
      }
    }
    return {
      ok: false,
      message: "Unable to load address details.",
      data: null,
    }
  }
}

export async function addUserAddress(
  values: AddressFormValues
): Promise<AddressActionResult<AddressI[]>> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    return {
      ok: false,
      message: "Your session has expired. Please sign in again.",
      data: [],
    }
  }

  const parsed = addressSchema.safeParse(values)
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
      message: parsed.error.issues[0]?.message || "Please verify your address fields.",
      data: [],
      fieldErrors,
    }
  }

  try {
    const res = await routemisrRequest<AddressesResponseI>("/addresses", {
      method: "POST",
      token: ctx.token,
      body: parsed.data,
    })
    return {
      ok: true,
      message: res?.message || "Address saved to your address book.",
      data: Array.isArray(res?.data) ? res.data : [],
    }
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      return {
        ok: false,
        message: error.message,
        data: [],
        fieldErrors: error.fieldErrors,
      }
    }
    return {
      ok: false,
      message: "Unable to save address right now. Please try again.",
      data: [],
    }
  }
}

export async function deleteUserAddress(
  addressId: string
): Promise<AddressActionResult<AddressI[]>> {
  const ctx = await getAuthenticatedUserContext()
  if (!ctx) {
    return {
      ok: false,
      message: "Your session has expired. Please sign in again.",
      data: [],
    }
  }
  if (!isValidObjectId(addressId)) {
    return {
      ok: false,
      message: "Invalid address identifier.",
      data: [],
    }
  }

  try {
    const res = await routemisrRequest<AddressesResponseI>(
      `/addresses/${addressId.trim()}`,
      {
        method: "DELETE",
        token: ctx.token,
      }
    )
    return {
      ok: true,
      message: res?.message || "Address removed successfully.",
      data: Array.isArray(res?.data) ? res.data : [],
    }
  } catch (error) {
    if (error instanceof RouteMisrApiError) {
      return {
        ok: false,
        message: error.message,
        data: [],
      }
    }
    return {
      ok: false,
      message: "Unable to delete address right now. Please try again.",
      data: [],
    }
  }
}
