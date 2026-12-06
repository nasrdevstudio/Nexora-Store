import { z } from "zod"
import { EGYPT_PHONE_REGEX } from "@/lib/validators"

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must be at least 3 characters")
    .max(60, "Name cannot exceed 60 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(
      EGYPT_PHONE_REGEX,
      "Phone number must be a valid Egyptian mobile number (e.g. 01012345678)"
    ),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
