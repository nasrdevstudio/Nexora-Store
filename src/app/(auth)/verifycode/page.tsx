"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { AlertCircle, ArrowLeft, ArrowRight, RotateCw } from "lucide-react"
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
import { forgotPassword, verifyResetCode } from "@/actions/password.action"
import { VerifyCodeFormType } from "@/schema/verify-code.schema"
import { createVerifyCodeSchema } from "@/i18n/localized-schemas"
import { AuthShell } from "@/components/auth/AuthShell"
import { useLanguage } from "@/provider/language-provider"
import { localizeServerMessage } from "@/i18n/server-messages"
import { LocaleLink } from "@/components/common/LocaleLink"

const RECOVERY_EMAIL_KEY = "nexora_recovery_email"

export default function VerifyCode() {
  const { locale, dict, localizeHref } = useLanguage()
  const router = useRouter()
  const [email, setEmail] = useState<string | null>(null)
  const [checkedStorage, setCheckedStorage] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [resending, setResending] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const submitLockRef = useRef(false)

  const schema = useMemo(() => createVerifyCodeSchema(dict), [dict])

  const form = useForm<VerifyCodeFormType>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { resetCode: "" },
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

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  if (!checkedStorage || !email) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-background">
        <Spinner className="size-7 text-brass" />
      </div>
    )
  }

  async function handleVerifyCode(values: VerifyCodeFormType) {
    if (submitLockRef.current) return
    submitLockRef.current = true
    setErrorMessage(null)

    try {
      const data = await verifyResetCode(values.resetCode)

      if (data?.status?.toLowerCase() === "success") {
        toast.success(dict.toasts.codeVerified, { position: "top-center" })
        router.push(localizeHref("/resetpassword"))
      } else {
        const msg = localizeServerMessage(
          data?.message,
          locale,
          dict.toasts.invalidCode
        )
        setErrorMessage(msg)
        toast.error(msg, { position: "top-center" })
      }
    } catch (error) {
      const msg = localizeServerMessage(
        (error as Error)?.message,
        locale,
        dict.toasts.codeVerifyFailed
      )
      setErrorMessage(msg)
      toast.error(msg, { position: "top-center" })
    } finally {
      submitLockRef.current = false
    }
  }

  async function handleResend() {
    if (!email || resending || cooldown > 0) return
    try {
      setResending(true)
      const data = await forgotPassword(email)
      toast.success(
        localizeServerMessage(data?.message, locale, dict.toasts.newCodeSent),
        { position: "top-center" }
      )
      setCooldown(45)
    } catch (error) {
      toast.error(
        localizeServerMessage(
          (error as Error)?.message,
          locale,
          dict.toasts.resendFailed
        ),
        { position: "top-center" }
      )
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthShell
      eyebrow={dict.auth.verifyEyebrow}
      title={dict.auth.verifyTitle}
      subtitle={`${dict.auth.verifySubtitlePrefix} ${email}`}
      footer={
        <LocaleLink
          href="/forgotpassword"
          className="inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.14em] text-foreground hover:text-brass"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          <span>{dict.auth.useDifferentEmail}</span>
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
          <form onSubmit={form.handleSubmit(handleVerifyCode)} className="space-y-5 text-start">
            <FormField
              control={form.control}
              name="resetCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="type-label">
                    {dict.auth.verifyCodeLabel}
                  </FormLabel>
                  <FormControl>
                    <Input
                      dir="ltr"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="123456"
                      maxLength={6}
                      className="rounded-[2px] h-12 text-center text-xl font-mono tracking-[0.3em] bg-background border-border"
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
                  <span>{dict.auth.verifyButton}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </span>
              )}
            </Button>

            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || cooldown > 0}
                className="inline-flex items-center gap-1.5 type-label text-muted-foreground hover:text-foreground disabled:opacity-50 cursor-pointer"
              >
                <RotateCw className={`w-3 h-3 ${resending ? "animate-spin" : ""}`} />
                <span>
                  {cooldown > 0
                    ? locale === "ar"
                      ? `${dict.auth.resendCooldownPrefix} ${cooldown} ثانية`
                      : `${dict.auth.resendCooldownPrefix} ${cooldown}s`
                    : dict.auth.resendCode}
                </span>
              </button>
            </div>
          </form>
        </Form>
      </div>
    </AuthShell>
  )
}
