"use client"

import React, { useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import { AlertCircle, CheckCircle2, Mail, Phone, Save, User } from "lucide-react"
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
import { ProfileFormValues } from "@/schema/profile.schema"
import { createProfileSchema } from "@/i18n/localized-schemas"
import { updateUserProfile } from "@/actions/account.action"
import { useLanguage } from "@/provider/language-provider"
import { localizeServerMessage } from "@/i18n/server-messages"

interface ProfileFormClientProps {
  initialName: string
  initialEmail: string
  initialPhone: string
}

export function ProfileFormClient({
  initialName,
  initialEmail,
  initialPhone,
}: ProfileFormClientProps) {
  const { locale, dict } = useLanguage()
  const router = useRouter()
  const { update: updateSession } = useSession()
  const submitLockRef = useRef(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [savedSuccess, setSavedSuccess] = useState(false)

  const schema = useMemo(() => createProfileSchema(dict), [dict])

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: initialName,
      email: initialEmail,
      phone: initialPhone,
    },
  })

  async function onSubmit(values: ProfileFormValues) {
    if (submitLockRef.current) return
    submitLockRef.current = true
    setServerError(null)
    setSavedSuccess(false)

    try {
      const result = await updateUserProfile(values)

      if (!result.ok) {
        if (result.fieldErrors) {
          for (const [key, msg] of Object.entries(result.fieldErrors)) {
            if (key === "name" || key === "email" || key === "phone") {
              form.setError(key, {
                type: "server",
                message: localizeServerMessage(
                  msg,
                  locale,
                  dict.toasts.profileUpdateError
                ),
              })
            }
          }
        }
        const localizedMsg = localizeServerMessage(
          result.message,
          locale,
          dict.toasts.profileUpdateError
        )
        setServerError(localizedMsg)
        toast.error(localizedMsg, { position: "top-center" })
        return
      }

      if (result.data) {
        await updateSession({
          user: {
            name: result.data.name,
            email: result.data.email,
            phone: result.data.phone,
          },
        })
      }

      setSavedSuccess(true)
      toast.success(dict.profile.savedBanner, { position: "top-center" })
      router.refresh()
    } catch {
      const msg = dict.toasts.profileUpdateError
      setServerError(msg)
      toast.error(msg, { position: "top-center" })
    } finally {
      submitLockRef.current = false
    }
  }

  return (
    <div className="border border-border bg-card p-6 sm:p-8 space-y-6 text-start">
      <div className="space-y-1 border-b border-border pb-4">
        <p className="type-eyebrow text-brass">{dict.profile.cardEyebrow}</p>
        <h2 className="type-h2">{dict.profile.cardTitle}</h2>
        <p className="type-secondary">{dict.profile.cardSubtitle}</p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 border border-destructive/40 bg-destructive/10 text-xs text-destructive"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      )}

      {savedSuccess && (
        <div
          role="status"
          className="flex items-start gap-2.5 p-3.5 border border-success/40 bg-success/10 text-xs text-success"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{dict.profile.savedBanner}</span>
        </div>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 max-w-xl">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="type-label">
                  {dict.auth.fullNameLabel}
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <User className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="text"
                      autoComplete="name"
                      className="ps-10 h-11 rounded-[2px] bg-background border-border"
                      {...field}
                    />
                  </div>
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
                  <div dir="ltr" className="relative">
                    <Mail className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      className="ps-10 h-11 rounded-[2px] bg-background border-border"
                      {...field}
                    />
                  </div>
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
                  {dict.profile.mobileLabel}
                </FormLabel>
                <FormControl>
                  <div dir="ltr" className="relative">
                    <Phone className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="tel"
                      dir="ltr"
                      autoComplete="tel"
                      placeholder={dict.auth.phonePlaceholder}
                      className="ps-10 h-11 rounded-[2px] bg-background border-border"
                      {...field}
                    />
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
                <>
                  <Spinner className="w-3.5 h-3.5" />
                  <span>{dict.profile.savingBtn}</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>{dict.profile.saveChangesBtn}</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
