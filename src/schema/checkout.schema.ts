import { z } from "zod"
import { EGYPT_PHONE_REGEX } from "@/lib/validators"

export const checkoutSchema = z.object({
  shippingAddress: z.object({
    details: z
      .string()
      .trim()
      .min(5, "Address details must be at least 5 characters")
      .max(200, "Address details cannot exceed 200 characters"),
    city: z
      .string()
      .trim()
      .min(2, "City is required")
      .max(60, "City name cannot exceed 60 characters"),
    phone: z
      .string()
      .trim()
      .regex(
        EGYPT_PHONE_REGEX,
        "Enter a valid Egyptian mobile number (e.g. 01012345678)"
      ),
  }),
})

export type CheckoutFormValues = z.infer<typeof checkoutSchema>
