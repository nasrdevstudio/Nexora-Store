"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { AlertCircle, ArrowLeft, ArrowRight, Eye, EyeOff } from "lucide-react"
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
import { resetPassword } from "@/actions/password.action"
import { resetPasswordFormType } from "@/schema/reset-password.schema"
import { createResetPasswordSchema } from "@/i18n/localized-schemas"
import { AuthShell } from "@/components/auth/AuthShell"
import { useLanguage } from "@/provider/language-provider"
import { localizeServerMessage } from "@/i18n/server-messages"
import { LocaleLink } from "@/components/common/LocaleLink"

const RECOVERY_EMAIL_KEY = "nexora_recovery_email"

export default function ResetPassword() {
  const { locale, dict, localizeHref } = useLanguage()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [email, setEmail] = useState<string | null>(null)
  const [checkedStorage, setCheckedStorage] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const submitLockRef = useRef(false)
  const router = useRouter()

  const schema = useMemo(() => createResetPasswordSchema(dict), [dict])

  const form = useForm<resetPasswordFormType>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  })

  useEffect(() => {
    let stored: string | null = null
    try {
      stored = sessionStorage.getItem(RECOVERY_EMAIL_KEY)
    } catch {
      stored = null
    }
    setEmail(stored)
    setCheckedStorage(true)
    if (!stored) {
      router.replace(localizeHref("/forgotpassword"))
    }
  }, [router, localizeHref])

  if (!checkedStorage || !email) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-background">
        <Spinner className="size-7 text-brass" />
      </div>
    )
  }

  async function handleResetPassword(values: resetPasswordFormType) {
    if (!email || submitLockRef.current) return
    submitLockRef.current = true
    setErrorMessage(null)

    try {
      const data = await resetPassword(email, values.newPassword)
      if (data?.token) {
        try {
          sessionStorage.removeItem(RECOVERY_EMAIL_KEY)
        } catch {
          // Ignore storage error
        }
        toast.success(dict.toasts.passwordResetSuccess, {
          position: "top-center",
        })
        router.push(localizeHref("/login"))
      } else {
        const msg = localizeServerMessage(
          data?.message,
          locale,
          dict.toasts.passwordResetFailed
        )
        setErrorMessage(msg)
        toast.error(msg, { position: "top-center" })
      }
    } catch (error) {
      const msg = localizeServerMessage(
        (error as Error)?.message,
        locale,
        dict.toasts.passwordResetFailed
      )
      setErrorMessage(msg)
      toast.error(msg, { position: "top-center" })
    } finally {
      submitLockRef.current = false
    }
  }

  return (
    <AuthShell
      eyebrow={dict.auth.resetEyebrow}
      title={dict.auth.resetTitle}
      subtitle={`${dict.auth.resetSubtitlePrefix} ${email}`}
      footer={
        <LocaleLink
          href="/login"
          className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.14em] text-foreground hover:text-brass"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          <span>{dict.auth.backToSignIn}</span>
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
          <form onSubmit={form.handleSubmit(handleResetPassword)} className="space-y-4 text-start">
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="type-label">
                    {dict.auth.newPasswordLabel}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder={dict.auth.newPasswordPlaceholder}
                        className="rounded-[2px] h-11 text-sm bg-background border-border pe-10"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                          showPassword
                            ? dict.auth.hidePasswordAria
                            : dict.auth.showPasswordAria
                        }
                        className="absolute end-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="type-label">
                    {dict.auth.confirmNewPasswordLabel}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showConfirm ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder={dict.auth.confirmNewPasswordPlaceholder}
                        className="rounded-[2px] h-11 text-sm bg-background border-border pe-10"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                          showConfirm
                            ? dict.auth.hideConfirmAria
                            : dict.auth.showConfirmAria
                        }
                        className="absolute end-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer"
                        onClick={() => setShowConfirm(!showConfirm)}
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="w-full rounded-[2px] h-12 type-button cursor-pointer mt-2"
            >
              {form.formState.isSubmitting ? (
                <Spinner className="w-4 h-4" />
              ) : (
                <span className="inline-flex items-center gap-2">
                  <span>{dict.auth.resetButton}</span>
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
