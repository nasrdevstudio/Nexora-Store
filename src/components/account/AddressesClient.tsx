"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
  Building2,
  Eye,
  MapPin,
  Phone,
  Plus,
  Star,
  Tag,
  Trash2,
} from "lucide-react"
import { AddressI } from "@/interfaces/address"
import { AddressFormValues } from "@/schema/address.schema"
import { createAddressSchema } from "@/i18n/localized-schemas"
import { pickPluralForm } from "@/i18n/config"
import { localizeServerMessage } from "@/i18n/server-messages"
import { useLanguage } from "@/provider/language-provider"
import {
  addUserAddress,
  deleteUserAddress,
  getUserAddressById,
} from "@/actions/address.action"
import {
  getPreferredAddressId,
  setPreferredAddressId,
} from "@/lib/preferred-address"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

interface AddressesClientProps {
  initialAddresses: AddressI[]
  userId: string
}

export function AddressesClient({
  initialAddresses,
  userId,
}: AddressesClientProps) {
  const { locale, dict } = useLanguage()
  const [addresses, setAddresses] = useState<AddressI[]>(initialAddresses)
  const [preferredId, setPreferredId] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)
  const [inspectAddress, setInspectAddress] = useState<AddressI | null>(null)
  const [inspectLoading, setInspectLoading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<AddressI | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const addLockRef = useRef(false)
  const deleteLockRef = useRef(false)

  useEffect(() => {
    setPreferredId(getPreferredAddressId(userId))
  }, [userId])

  const schema = useMemo(() => createAddressSchema(dict), [dict])

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      details: "",
      city: "",
      phone: "",
    },
  })

  function handleSelectPreferred(addressId: string) {
    const next = preferredId === addressId ? null : addressId
    setPreferredId(next)
    setPreferredAddressId(userId, next)
    toast.success(
      next
        ? dict.toasts.preferredAddrSaved
        : dict.toasts.preferredAddrCleared,
      { position: "top-center" }
    )
  }

  async function handleInspect(addressId: string) {
    setInspectLoading(true)
    const fallback = addresses.find((a) => a._id === addressId) || null
    setInspectAddress(fallback)
    try {
      const res = await getUserAddressById(addressId)
      if (res.ok && res.data) {
        setInspectAddress(res.data)
      }
    } finally {
      setInspectLoading(false)
    }
  }

  async function handleAddAddress(values: AddressFormValues) {
    if (addLockRef.current) return
    addLockRef.current = true

    try {
      const result = await addUserAddress(values)
      if (!result.ok) {
        if (result.fieldErrors) {
          for (const [key, msg] of Object.entries(result.fieldErrors)) {
            if (
              key === "name" ||
              key === "details" ||
              key === "city" ||
              key === "phone"
            ) {
              form.setError(key, {
                type: "server",
                message: localizeServerMessage(
                  msg,
                  locale,
                  dict.toasts.addressSaveFailed
                ),
              })
            }
          }
        }
        toast.error(
          localizeServerMessage(
            result.message,
            locale,
            dict.toasts.addressSaveFailed
          ),
          { position: "top-center" }
        )
        return
      }

      setAddresses(result.data)
      form.reset()
      setAddOpen(false)
      toast.success(
        localizeServerMessage(result.message, locale, dict.toasts.addressAdded),
        { position: "top-center" }
      )
    } catch {
      toast.error(dict.toasts.addressSaveFailed, { position: "top-center" })
    } finally {
      addLockRef.current = false
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleteLockRef.current) return
    deleteLockRef.current = true
    setIsDeleting(true)

    try {
      const deletedId = deleteTarget._id
      const result = await deleteUserAddress(deletedId)
      if (!result.ok) {
        toast.error(
          localizeServerMessage(
            result.message,
            locale,
            dict.toasts.addressRemoveFailed
          ),
          { position: "top-center" }
        )
        return
      }

      setAddresses(result.data)
      if (preferredId === deletedId) {
        setPreferredId(null)
        setPreferredAddressId(userId, null)
      }
      setDeleteTarget(null)
      toast.success(
        localizeServerMessage(result.message, locale, dict.toasts.addressRemoved),
        { position: "top-center" }
      )
    } catch {
      toast.error(dict.toasts.addressRemoveFailed, {
        position: "top-center",
      })
    } finally {
      setIsDeleting(false)
      deleteLockRef.current = false
    }
  }

  return (
    <div className="space-y-6 text-start">
      {/* Top Action Bar */}
      <div className="border border-border bg-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="type-eyebrow text-brass">
            {dict.addresses.countEyebrow} {"//"} {addresses.length}{" "}
            {pickPluralForm(
              addresses.length,
              dict.addresses.entrySingular,
              dict.addresses.entryPlural,
              locale
            )}
          </p>
          <p className="type-secondary leading-relaxed max-w-xl">
            {dict.addresses.intro}
          </p>
        </div>

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-[2px] h-11 px-5 type-button cursor-pointer gap-2 shrink-0">
              <Plus className="w-4 h-4" />
              <span>{dict.addresses.addBtn}</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[460px] rounded-[2px] border border-border bg-background text-foreground p-6 sm:p-7">
            <DialogHeader className="space-y-2 text-start">
              <p className="type-eyebrow text-brass">
                {dict.addresses.modalEyebrow}
              </p>
              <DialogTitle className="type-h2">
                {dict.addresses.modalTitle}
              </DialogTitle>
              <DialogDescription className="type-secondary leading-relaxed">
                {dict.addresses.modalSubtitle}
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(handleAddAddress)}
                className="space-y-4 mt-2 text-start"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="type-label">
                        {dict.addresses.labelField}
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Tag className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            type="text"
                            placeholder={dict.addresses.labelPlaceholder}
                            className="ps-10 h-11 rounded-[2px] bg-card border-border"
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
                  name="details"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="type-label">
                        {dict.addresses.streetField}
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MapPin className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            type="text"
                            placeholder={dict.addresses.streetPlaceholder}
                            className="ps-10 h-11 rounded-[2px] bg-card border-border"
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
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="type-label">
                        {dict.addresses.cityField}
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Building2 className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            type="text"
                            placeholder={dict.addresses.cityPlaceholder}
                            className="ps-10 h-11 rounded-[2px] bg-card border-border"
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
                        {dict.addresses.phoneField}
                      </FormLabel>
                      <FormControl>
                        <div dir="ltr" className="relative">
                          <Phone className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            type="tel"
                            dir="ltr"
                            placeholder={dict.auth.phonePlaceholder}
                            className="ps-10 h-11 rounded-[2px] bg-card border-border"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <DialogFooter className="gap-2 pt-2">
                  <DialogClose asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-[2px] h-11 px-5 type-button cursor-pointer"
                    >
                      {dict.common.cancel}
                    </Button>
                  </DialogClose>
                  <Button
                    type="submit"
                    disabled={form.formState.isSubmitting}
                    className="rounded-[2px] h-11 px-6 type-button cursor-pointer"
                  >
                    {form.formState.isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Spinner className="w-3.5 h-3.5" /> {dict.addresses.savingBtn}
                      </span>
                    ) : (
                      dict.addresses.saveBtn
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Saved Addresses Grid */}
      {addresses.length === 0 ? (
        <div className="border border-border bg-card p-10 sm:p-14 text-center space-y-4">
          <div className="w-12 h-12 mx-auto border border-border bg-background flex items-center justify-center text-muted-foreground">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="type-h2">{dict.addresses.emptyTitle}</h2>
            <p className="type-secondary leading-relaxed">
              {dict.addresses.emptyBody}
            </p>
          </div>
          <Button
            type="button"
            onClick={() => setAddOpen(true)}
            className="rounded-[2px] h-10 px-6 type-button cursor-pointer gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{dict.addresses.addFirstBtn}</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {addresses.map((address) => {
            const isPreferred = preferredId === address._id
            return (
              <article
                key={address._id}
                className={`border bg-card p-6 flex flex-col justify-between gap-5 transition-colors ${
                  isPreferred ? "border-brass" : "border-border"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border bg-background type-eyebrow text-brass font-semibold">
                      <Tag className="w-3 h-3" />
                      <span>{address.name}</span>
                    </span>
                    {isPreferred && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 border border-brass/40 bg-brass/10 type-eyebrow text-brass">
                        <Star className="w-3 h-3 fill-current" />
                        <span>{dict.addresses.preferredBadge}</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-sm font-medium text-foreground leading-relaxed">
                      {address.details}
                    </p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {address.city}
                    </p>
                    <p className="text-xs text-foreground text-start">
                      <bdi dir="ltr" className="font-mono">
                        {address.phone}
                      </bdi>
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-border/70 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectPreferred(address._id)}
                    className="inline-flex items-center gap-1.5 type-label text-muted-foreground hover:text-foreground transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        isPreferred ? "fill-brass text-brass" : ""
                      }`}
                    />
                    <span>
                      {isPreferred
                        ? dict.addresses.preferredBtnActive
                        : dict.addresses.preferredBtnIdle}
                    </span>
                  </button>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleInspect(address._id)}
                      className="rounded-[2px] h-8 px-2.5 type-eyebrow text-muted-foreground hover:text-foreground cursor-pointer gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{dict.addresses.inspectBtn}</span>
                    </Button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(address)}
                      className="rounded-[2px] h-8 px-2.5 type-eyebrow text-muted-foreground hover:text-destructive cursor-pointer gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{dict.addresses.deleteBtn}</span>
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Honest API Capability Notice */}
      <p className="type-caption text-muted-foreground leading-relaxed">
        {dict.addresses.localNote}
      </p>

      {/* Inspect Address Details Dialog (exercises GET /api/v1/addresses/:id) */}
      <Dialog
        open={Boolean(inspectAddress)}
        onOpenChange={(open) => {
          if (!open) setInspectAddress(null)
        }}
      >
        <DialogContent className="sm:max-w-[420px] rounded-[2px] border border-border bg-background text-foreground p-6">
          <DialogHeader className="space-y-1.5 text-start">
            <p className="type-eyebrow text-brass">
              {dict.addresses.inspectEyebrow}
            </p>
            <DialogTitle className="type-h2 text-2xl">
              {inspectAddress?.name}
            </DialogTitle>
            <DialogDescription className="type-secondary">
              {dict.addresses.inspectSubtitle}
            </DialogDescription>
          </DialogHeader>

          {inspectLoading ? (
            <div className="py-8 flex justify-center">
              <Spinner className="w-5 h-5 text-brass" />
            </div>
          ) : (
            inspectAddress && (
              <div className="space-y-3 border border-border bg-card p-4 text-xs font-mono text-start">
                <div>
                  <span className="text-muted-foreground block type-eyebrow">
                    {dict.addresses.streetDisplayLabel}
                  </span>
                  <span className="text-foreground font-sans text-sm font-medium">
                    {inspectAddress.details}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border/70">
                  <div>
                    <span className="text-muted-foreground block type-eyebrow">
                      {dict.addresses.cityDisplayLabel}
                    </span>
                    <span className="text-foreground">{inspectAddress.city}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block type-eyebrow">
                      {dict.addresses.phoneDisplayLabel}
                    </span>
                    <span dir="ltr" className="text-foreground font-mono inline-block">
                      {inspectAddress.phone}
                    </span>
                  </div>
                </div>
              </div>
            )
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button
                variant="outline"
                className="rounded-[2px] h-10 px-5 type-button cursor-pointer"
              >
                {dict.common.close}
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null)
        }}
      >
        <DialogContent className="sm:max-w-[400px] rounded-[2px] border border-border bg-background text-foreground p-6">
          <DialogHeader className="space-y-2 text-start">
            <DialogTitle className="type-h2 text-2xl">
              {dict.addresses.deleteTitle}
            </DialogTitle>
            <DialogDescription className="type-secondary leading-relaxed">
              {dict.addresses.deleteConfirmPrefix}{" "}
              <strong className="text-foreground">
                {deleteTarget?.name} ({deleteTarget?.city})
              </strong>{" "}
              {dict.addresses.deleteConfirmSuffix}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-3">
            <DialogClose asChild>
              <Button
                variant="outline"
                disabled={isDeleting}
                className="rounded-[2px] h-10 type-button cursor-pointer"
              >
                {dict.addresses.keepAddressBtn}
              </Button>
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="rounded-[2px] h-10 type-button cursor-pointer gap-1.5"
            >
              {isDeleting ? <Spinner className="w-3.5 h-3.5" /> : null}
              <span>{dict.addresses.confirmDeleteBtn}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
