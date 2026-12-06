import { z } from "zod"

export const verifyCodeSchema = z.object({
  resetCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Verification code must be a 6-digit number"),
})

export type VerifyCodeFormType = z.infer<typeof verifyCodeSchema>
