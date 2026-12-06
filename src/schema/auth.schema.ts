import * as z from "zod"
import { EGYPT_PHONE_REGEX } from "@/lib/validators"

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .min(3, "Name must be at least 3 characters"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(6, "Password must be at least 6 characters"),
    rePassword: z.string().min(1, "Confirm password is required"),
    phone: z
      .string()
      .trim()
      .min(1, "Phone number is required")
      .regex(
        EGYPT_PHONE_REGEX,
        "Phone number must be a valid Egyptian mobile number (e.g. 01012345678)"
      ),
  })
  .refine((data) => data.password === data.rePassword, {
    path: ["rePassword"],
    message: "Password and confirmation must match",
  })

export type registerSchemaType = z.infer<typeof registerSchema>

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
})

export type loginSchemaType = z.infer<typeof loginSchema>
