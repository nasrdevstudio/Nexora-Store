"use client"

import React, { useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { AlertCircle, ArrowLeft, ArrowRight } from "lucide-react"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { forgotPassword } from "@/actions/password.action"
import { forgotPasswordFormType } from "@/schema/forgot-password.schema"
import { createForgotPasswordSchema } from "@/i18n/localized-schemas"
import { AuthShell } from "@/components/auth/AuthShell"
import { useLanguage } from "@/provider/language-provider"
import { localizeServerMessage } from "@/i18n/server-messages"
import { LocaleLink } from "@/components/common/LocaleLink"

export const RECOVERY_EMAIL_STORAGE_KEY = "nexora_recovery_email"

export default function ForgotPassword() {
  const { locale, dict, localizeHref } = useLanguage()
  const router = useRouter()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const submitLockRef = useRef(false)

  const schema = useMemo(() => createForgotPasswordSchema(dict), [dict])

  const form = useForm<forgotPasswordFormType>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { email: "" },
  })

  async function handleForgotPassword(values: forgotPasswordFormType) {
    if (submitLockRef.current) return
    submitLockRef.current = true
    setErrorMessage(null)

    try {
      const normalizedEmail = values.email.trim()
      const data = await forgotPassword(normalizedEmail)
      try {
        sessionStorage.setItem(RECOVERY_EMAIL_STORAGE_KEY, normalizedEmail)
      } catch {
        // Ignore sessionStorage unavailable errors
      }
      toast.success(
        localizeServerMessage(
          data?.message,
          locale,
          dict.toasts.resetCodeSent
        ),
        { position: "top-center" }
      )
      form.reset()
      router.push(localizeHref("/verifycode"))
    } catch (error) {
      const msg = localizeServerMessage(
        (error as Error)?.message,
        locale,
        dict.toasts.resetCodeFailed
      )
      setErrorMessage(msg)
      toast.error(msg, { position: "top-center" })
    } finally {
      submitLockRef.current = false
    }
  }

  return (
    <AuthShell
      eyebrow={dict.auth.forgotEyebrow}
      title={dict.auth.forgotTitle}
      subtitle={dict.auth.forgotSubtitle}
      footer={
        <LocaleLink
          href="/login"
          className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.14em] text-foreground hover:text-brass"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          <span>{dict.auth.returnToSignIn}</span>
        </LocaleLink>
      }
    >
      <div className="space-y-4">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 border border-destructive/40 bg-destructive/10 text-xs text-destructive text-start"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleForgotPassword)} className="space-y-5 text-start">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="type-label">
                    {dict.auth.emailLabel}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      placeholder={dict.auth.emailPlaceholder}
                      className="rounded-[2px] h-11 text-sm bg-background border-border"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="w-full rounded-[2px] h-12 type-button cursor-pointer"
            >
              {form.formState.isSubmitting ? (
                <Spinner className="w-4 h-4" />
              ) : (
                <span className="inline-flex items-center gap-2">
                  <span>{dict.auth.forgotButton}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </span>
              )}
            </Button>
          </form>
        </Form>
      </div>
    </AuthShell>
  )
}
