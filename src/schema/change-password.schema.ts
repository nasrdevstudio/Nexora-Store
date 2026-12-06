import { z } from "zod"

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(6, "Current password must be at least 6 characters"),
    password: z
      .string()
      .min(6, "New password must be at least 6 characters"),
    rePassword: z
      .string()
      .min(1, "Please confirm your new password"),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords do not match",
    path: ["rePassword"],
  })
  .refine((data) => data.currentPassword !== data.password, {
    message: "New password must differ from your current password",
    path: ["password"],
  })

export type changePasswordSchemaType = z.infer<typeof changePasswordSchema>
