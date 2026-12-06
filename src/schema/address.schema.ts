import { z } from "zod"
import { EGYPT_PHONE_REGEX } from "@/lib/validators"

export const addressSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Address label must be at least 2 characters (e.g. Home, Office)")
    .max(40, "Address label cannot exceed 40 characters"),
  details: z
    .string()
    .trim()
    .min(5, "Street & building details must be at least 5 characters")
    .max(200, "Address details cannot exceed 200 characters"),
  city: z
    .string()
    .trim()
    .min(2, "City / Governorate is required")
    .max(60, "City name cannot exceed 60 characters"),
  phone: z
    .string()
    .trim()
    .regex(
      EGYPT_PHONE_REGEX,
      "Enter a valid Egyptian mobile number (e.g. 01012345678)"
    ),
})

export type AddressFormValues = z.infer<typeof addressSchema>
