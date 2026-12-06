"use client"

import React, { useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { AlertCircle, ArrowRight, Eye, EyeOff } from "lucide-react"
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
import { registerSchemaType } from "@/schema/auth.schema"
import { createRegisterSchema } from "@/i18n/localized-schemas"
import { registerAccount } from "@/actions/account.action"
import { AuthShell } from "@/components/auth/AuthShell"
import { useLanguage } from "@/provider/language-provider"
import { localizeServerMessage } from "@/i18n/server-messages"
import { LocaleLink } from "@/components/common/LocaleLink"

export default function Register() {
  const { locale, dict, localizeHref } = useLanguage()
  const [showPassword, setShowPassword] = useState(false)
  const [showRePassword, setShowRePassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const submitLockRef = useRef(false)
  const router = useRouter()

  const schema = useMemo(() => createRegisterSchema(dict), [dict])

  const form = useForm<registerSchemaType>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      rePassword: "",
      phone: "",
    },
  })

  async function handleRegister(values: registerSchemaType) {
    if (submitLockRef.current) return
    submitLockRef.current = true
    setFormError(null)

    try {
      const result = await registerAccount(values)
      if (result.ok) {
        toast.success(dict.toasts.accountCreated, {
          position: "top-center",
        })
        router.push(localizeHref("/login"))
        return
      }

      if (result.fieldErrors) {
        for (const [field, msg] of Object.entries(result.fieldErrors)) {
          if (
            field === "name" ||
            field === "email" ||
            field === "password" ||
            field === "rePassword" ||
            field === "phone"
          ) {
            form.setError(field, {
              type: "server",
              message: localizeServerMessage(
                msg,
                locale,
                dict.toasts.registrationFailed
              ),
            })
          }
        }
      }

      const localizedError = localizeServerMessage(
        result.message,
        locale,
        dict.toasts.registrationFailed
      )
      setFormError(localizedError)
      toast.error(localizedError, { position: "top-center" })
    } catch (error) {
      const msg = localizeServerMessage(
        (error as Error)?.message,
        locale,
        dict.toasts.registrationFailed
      )
      setFormError(msg)
      toast.error(msg, { position: "top-center" })
    } finally {
      submitLockRef.current = false
    }
  }

  const isDuplicateAccount =
    formError?.toLowerCase().includes("exist") ||
    formError?.toLowerCase().includes("already") ||
    formError?.includes("موجود بالفعل")

  return (
    <AuthShell
      eyebrow={dict.auth.registerEyebrow}
      title={dict.auth.registerTitle}
      subtitle={dict.auth.registerSubtitle}
      footer={
        <p>
          {dict.auth.registerFooterPrompt}{" "}
          <LocaleLink
            href="/login"
            className="font-semibold text-foreground hover:text-brass underline"
          >
            {dict.auth.registerFooterLink}
          </LocaleLink>
        </p>
      }
    >
      <div className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 border border-destructive/40 bg-destructive/10 text-xs text-destructive text-start"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p>{formError}</p>
              {isDuplicateAccount && (
                <LocaleLink
                  href="/login"
                  className="inline-flex items-center gap-1 font-semibold underline text-foreground hover:text-brass"
                >
                  <span>{dict.auth.duplicateAccountLink}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </LocaleLink>
              )}
            </div>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleRegister)} className="space-y-4 text-start">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="type-label">
                    {dict.auth.fullNameLabel}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      autoComplete="name"
                      placeholder={dict.auth.fullNamePlaceholder}
                      className="rounded-[2px] h-10 text-sm bg-background border-border"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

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
                      className="rounded-[2px] h-10 text-sm bg-background border-border"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="type-label">
                    {dict.auth.phoneLabel}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      dir="ltr"
                      autoComplete="tel"
                      placeholder={dict.auth.phonePlaceholder}
                      className="rounded-[2px] h-10 text-sm bg-background border-border"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="type-label">
                    {dict.auth.passwordLabel}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder={dict.auth.passwordCreatePlaceholder}
                        className="rounded-[2px] h-10 text-sm bg-background border-border pe-10"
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
              name="rePassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="type-label">
                    {dict.auth.confirmPasswordLabel}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showRePassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder={dict.auth.confirmPasswordPlaceholder}
                        className="rounded-[2px] h-10 text-sm bg-background border-border pe-10"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                          showRePassword
                            ? dict.auth.hideConfirmAria
                            : dict.auth.showConfirmAria
                        }
                        className="absolute end-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer"
                        onClick={() => setShowRePassword(!showRePassword)}
                      >
                        {showRePassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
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
                  <span>{dict.auth.registerButton}</span>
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
