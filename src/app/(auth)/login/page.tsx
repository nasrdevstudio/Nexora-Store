"use client"

import React, { Suspense, useContext, useMemo, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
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
import { loginSchemaType } from "@/schema/auth.schema"
import { createLoginSchema } from "@/i18n/localized-schemas"
import { cartContext } from "@/provider/cart-provider"
import { wishlistContext } from "@/provider/wishlist-provider"
import { AuthShell } from "@/components/auth/AuthShell"
import { sanitizeRelativeCallbackUrl } from "@/lib/validators"
import { useLanguage } from "@/provider/language-provider"
import { LocaleLink } from "@/components/common/LocaleLink"

function LoginFormContent() {
  const { dict, localizeHref } = useLanguage()
  const [showPassword, setShowPassword] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const submitLockRef = useRef(false)
  const { handleCart } = useContext(cartContext)
  const { handleWishlist } = useContext(wishlistContext)
  const router = useRouter()
  const searchParams = useSearchParams()

  const callbackUrl = sanitizeRelativeCallbackUrl(
    searchParams.get("callbackUrl"),
    localizeHref("/account")
  )
  const sessionExpired = searchParams.get("expired") === "1"

  const schema = useMemo(() => createLoginSchema(dict), [dict])

  const form = useForm<loginSchemaType>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  })

  async function handleLogin(values: loginSchemaType) {
    if (submitLockRef.current) return
    submitLockRef.current = true
    setAuthError(null)

    try {
      const response = await signIn("credentials", {
        email: values.email.trim(),
        password: values.password,
        redirect: false,
      })

      if (response?.ok) {
        toast.success(dict.toasts.signedInSuccess, {
          position: "top-center",
          duration: 3000,
        })
        handleCart()
        handleWishlist()
        router.push(localizeHref(callbackUrl))
        router.refresh()
      } else {
        const msg = dict.toasts.incorrectCredentials
        setAuthError(msg)
        toast.error(msg, {
          position: "top-center",
          duration: 3500,
        })
      }
    } catch {
      const msg = dict.toasts.unableToConnect
      setAuthError(msg)
      toast.error(msg, { position: "top-center" })
    } finally {
      submitLockRef.current = false
    }
  }

  return (
    <AuthShell
      eyebrow={dict.auth.loginEyebrow}
      title={dict.auth.loginTitle}
      subtitle={dict.auth.loginSubtitle}
      footer={
        <p>
          {dict.auth.loginFooterPrompt}{" "}
          <LocaleLink
            href="/register"
            className="font-semibold text-foreground hover:text-brass underline"
          >
            {dict.auth.loginFooterLink}
          </LocaleLink>
        </p>
      }
    >
      <div className="space-y-4">
        {sessionExpired && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-3.5 border border-brass/50 bg-brass/10 text-xs text-foreground text-start"
          >
            <AlertCircle className="w-4 h-4 text-brass shrink-0 mt-0.5" />
            <span>{dict.auth.loginExpiredBanner}</span>
          </div>
        )}

        {authError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 border border-destructive/40 bg-destructive/10 text-xs text-destructive text-start"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleLogin)} className="space-y-5 text-start">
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

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel className="type-label">
                      {dict.auth.passwordLabel}
                    </FormLabel>
                    <LocaleLink
                      href="/forgotpassword"
                      className="type-caption text-brass hover:underline"
                    >
                      {dict.auth.forgotLink}
                    </LocaleLink>
                  </div>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder={dict.auth.passwordLoginPlaceholder}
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

            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="w-full rounded-[2px] h-12 type-button cursor-pointer mt-2"
            >
              {form.formState.isSubmitting ? (
                <Spinner className="w-4 h-4" />
              ) : (
                <span className="inline-flex items-center gap-2">
                  <span>{dict.auth.loginButton}</span>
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

export default function Login() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[75vh] flex items-center justify-center bg-background">
          <Spinner className="size-7 text-brass" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  )
}
