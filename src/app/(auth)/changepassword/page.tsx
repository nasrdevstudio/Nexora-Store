"use client"

import React, { useMemo, useRef, useState } from "react"
import { signOut, useSession } from "next-auth/react"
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
import { changePasswordSchemaType } from "@/schema/change-password.schema"
import { createChangePasswordSchema } from "@/i18n/localized-schemas"
import { changePassword } from "@/actions/password.action"
import { AccountShell } from "@/components/account/AccountShell"
import { useLanguage } from "@/provider/language-provider"
import { localizeServerMessage } from "@/i18n/server-messages"

export default function ChangePassword() {
  const { locale, dict, localizeHref } = useLanguage()
  const { data: session } = useSession()
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const submitLockRef = useRef(false)

  const schema = useMemo(() => createChangePasswordSchema(dict), [dict])

  const form = useForm<changePasswordSchemaType>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      currentPassword: "",
      password: "",
      rePassword: "",
    },
  })

  async function handleChangePassword(values: changePasswordSchemaType) {
    if (submitLockRef.current) return
    submitLockRef.current = true
    setErrorMessage(null)

    try {
      const data = await changePassword(
        values.currentPassword,
        values.password,
        values.rePassword
      )

      if (data?.message === "success") {
        toast.success(dict.toasts.passwordUpdatedSignIn, {
          position: "top-center",
        })
        await signOut({ callbackUrl: localizeHref("/login") })
      } else {
        const msg = localizeServerMessage(
          data?.message,
          locale,
          dict.toasts.passwordUpdateFailed
        )
        setErrorMessage(msg)
        toast.error(msg, { position: "top-center" })
      }
    } catch (error) {
      const msg = localizeServerMessage(
        (error as Error)?.message,
        locale,
        dict.toasts.passwordUpdateFailed
      )
      setErrorMessage(msg)
      toast.error(msg, { position: "top-center" })
    } finally {
      submitLockRef.current = false
    }
  }

  return (
    <AccountShell
      eyebrow={dict.profile.securityEyebrow}
      title={dict.profile.securityTitle}
      subtitle={dict.profile.securitySubtitle}
      memberName={session?.user?.name}
      memberEmail={session?.user?.email}
    >
      <div className="border border-border bg-card p-6 sm:p-8 space-y-6 text-start">
        <div className="space-y-1 border-b border-border pb-4">
          <p className="type-eyebrow text-brass">
            {dict.profile.securityCardEyebrow}
          </p>
          <h2 className="type-h2">{dict.profile.securityCardTitle}</h2>
          <p className="type-secondary">{dict.profile.securityCardSubtitle}</p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 border border-destructive/40 bg-destructive/10 text-xs text-destructive"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleChangePassword)}
            className="space-y-4 max-w-xl"
          >
            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="type-label">
                    {dict.auth.currentPasswordLabel}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showCurrent ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder={dict.auth.currentPasswordPlaceholder}
                        className="rounded-[2px] h-11 text-sm bg-background border-border pe-10"
                        {...field}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                          showCurrent
                            ? dict.auth.hidePasswordAria
                            : dict.auth.showPasswordAria
                        }
                        className="absolute end-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer"
                        onClick={() => setShowCurrent(!showCurrent)}
                      >
                        {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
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
                    {dict.auth.newPasswordLabel}
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showNew ? "text" : "password"}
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
                          showNew
                            ? dict.auth.hidePasswordAria
                            : dict.auth.showPasswordAria
                        }
                        className="absolute end-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground hover:text-foreground cursor-pointer"
                        onClick={() => setShowNew(!showNew)}
                      >
                        {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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

            <div className="pt-2">
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="rounded-[2px] h-11 px-7 type-button cursor-pointer gap-2"
              >
                {form.formState.isSubmitting ? (
                  <Spinner className="w-4 h-4" />
                ) : (
                  <span className="inline-flex items-center gap-2">
                    <span>{dict.profile.updatePasswordBtn}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </span>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </AccountShell>
  )
}
