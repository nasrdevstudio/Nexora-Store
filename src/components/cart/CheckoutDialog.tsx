"use client"

import React, { useContext, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import {
  Banknote,
  Building2,
  Check,
  CreditCard,
  Lock,
  MapPin,
  Phone,
  Plus,
  Star,
  Tag,
  Truck,
} from "lucide-react"
import { AddressI } from "@/interfaces/address"
import { addUserAddress, getUserAddresses } from "@/actions/address.action"
import { checkoutCashUser, checkoutUser } from "@/actions/cart.action"
import { cartContext } from "@/provider/cart-provider"
import { CheckoutFormValues } from "@/schema/checkout.schema"
import { createAddressSchema, createCheckoutSchema } from "@/i18n/localized-schemas"
import { getPreferredAddressId } from "@/lib/preferred-address"
import { formatLocalizedPrice, pickPluralForm } from "@/i18n/config"
import { localizeServerMessage } from "@/i18n/server-messages"
import { useLanguage } from "@/provider/language-provider"
import { LocaleLink } from "@/components/common/LocaleLink"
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

interface CheckoutDialogProps {
  method: "card" | "cash"
  cartId: string
  totalCartPrice: number
  itemCount: number
}

export function CheckoutDialog({
  method,
  cartId,
  totalCartPrice,
  itemCount,
}: CheckoutDialogProps) {
  const { locale, dict, localizeHref } = useLanguage()
  const router = useRouter()
  const { data: session } = useSession()
  const { handleCart } = useContext(cartContext)

  const [open, setOpen] = useState(false)
  const [addresses, setAddresses] = useState<AddressI[]>([])
  const [loadingAddresses, setLoadingAddresses] = useState(false)
  const [mode, setMode] = useState<"saved" | "new">("new")
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null)
  const [saveToBook, setSaveToBook] = useState(false)
  const [addressLabel, setAddressLabel] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLockRef = useRef(false)

  const checkoutFormSchema = useMemo(() => createCheckoutSchema(dict), [dict])
  const addressBookSchema = useMemo(() => createAddressSchema(dict), [dict])

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    mode: "onTouched",
    defaultValues: {
      shippingAddress: {
        details: "",
        city: "",
        phone: "",
      },
    },
  })

  useEffect(() => {
    if (!open) return

    let cancelled = false
    async function loadAddresses() {
      setLoadingAddresses(true)
      try {
        const res = await getUserAddresses()
        if (cancelled) return
        if (res.ok && res.data.length > 0) {
          setAddresses(res.data)
          const preferred = getPreferredAddressId(session?.user?.id)
          const matched = res.data.find((a) => a._id === preferred) || res.data[0]
          setSelectedAddressId(matched._id)
          setMode("saved")
        } else {
          setAddresses([])
          setMode("new")
        }
      } catch {
        if (!cancelled) {
          setAddresses([])
          setMode("new")
        }
      } finally {
        if (!cancelled) setLoadingAddresses(false)
      }
    }

    loadAddresses()
    return () => {
      cancelled = true
    }
  }, [open, session?.user?.id])

  async function executeOrder(values: CheckoutFormValues) {
    if (submitLockRef.current) return
    submitLockRef.current = true
    setIsSubmitting(true)

    try {
      if (mode === "new" && saveToBook) {
        const candidate = {
          name: addressLabel.trim() || (locale === "ar" ? "البيت" : "Home"),
          details: values.shippingAddress.details,
          city: values.shippingAddress.city,
          phone: values.shippingAddress.phone,
        }
        const validAddress = addressBookSchema.safeParse(candidate)
        if (!validAddress.success) {
          toast.error(
            validAddress.error.issues[0]?.message ||
              dict.toasts.invalidAddressLabel,
            { position: "top-center" }
          )
          return
        }
        try {
          await addUserAddress(validAddress.data)
        } catch {
          toast.info(dict.toasts.bookmarkNonFatal, {
            position: "top-center",
          })
        }
      }

      if (method === "card") {
        const response = await checkoutUser(values, cartId)
        const redirectUrl = response?.session?.url
        if (
          response?.status === "success" &&
          typeof redirectUrl === "string" &&
          redirectUrl.startsWith("https://")
        ) {
          window.location.assign(redirectUrl)
          return
        }
        toast.error(
          localizeServerMessage(
            response?.message,
            locale,
            dict.toasts.stripeInitFailed
          ),
          { position: "top-center" }
        )
      } else {
        const response = await checkoutCashUser(values, cartId)
        if (response?.status === "success") {
          toast.success(dict.toasts.cashOrderSuccess, { position: "top-center" })
          await handleCart()
          setOpen(false)
          const orderId = response.data?._id
          router.push(
            localizeHref(orderId ? `/allorders/${orderId}` : "/allorders")
          )
          return
        }
        toast.error(
          localizeServerMessage(
            response?.message,
            locale,
            dict.toasts.cashOrderFailed
          ),
          { position: "top-center" }
        )
      }
    } catch (error) {
      const rawMsg = (error as Error)?.message || ""
      if (rawMsg.toLowerCase().includes("unauthorized")) {
        toast.error(dict.toasts.sessionExpiredSignIn, {
          position: "top-center",
        })
        const callback = encodeURIComponent(localizeHref("/cart"))
        router.push(`${localizeHref("/login")}?callbackUrl=${callback}&expired=1`)
        return
      }
      toast.error(
        localizeServerMessage(rawMsg, locale, dict.toasts.checkoutError),
        { position: "top-center" }
      )
    } finally {
      submitLockRef.current = false
      setIsSubmitting(false)
    }
  }

  async function handleSavedSubmit(e: React.FormEvent) {
    e.preventDefault()
    const chosen = addresses.find((a) => a._id === selectedAddressId)
    if (!chosen) {
      toast.error(dict.toasts.selectDeliveryAddress, { position: "top-center" })
      return
    }

    const parsed = checkoutFormSchema.safeParse({
      shippingAddress: {
        details: chosen.details,
        city: chosen.city,
        phone: chosen.phone,
      },
    })
    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message || dict.toasts.invalidSavedAddress,
        { position: "top-center" }
      )
      setMode("new")
      return
    }

    await executeOrder(parsed.data)
  }

  const isCard = method === "card"
  const preferredId = getPreferredAddressId(session?.user?.id)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isCard ? (
          <Button
            size="lg"
            className="w-full rounded-[2px] h-12 type-button cursor-pointer flex items-center justify-center gap-2.5"
          >
            <CreditCard className="w-4 h-4" />
            <span>{dict.checkout.cardBtn}</span>
          </Button>
        ) : (
          <Button
            size="lg"
            variant="outline"
            className="w-full rounded-[2px] h-12 type-button font-medium border-border hover:border-foreground cursor-pointer flex items-center justify-center gap-2.5"
          >
            <Banknote className="w-4 h-4 text-brass" />
            <span>{dict.checkout.cashBtn}</span>
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px] rounded-[2px] border border-border bg-background text-foreground p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-2 text-start">
          <p className="type-eyebrow text-brass">
            {isCard ? dict.checkout.cardEyebrow : dict.checkout.cashEyebrow}
          </p>
          <DialogTitle className="type-h2">
            {isCard ? dict.checkout.cardTitle : dict.checkout.cashTitle}
          </DialogTitle>
          <DialogDescription className="type-secondary leading-relaxed">
            {isCard ? dict.checkout.cardSubtitle : dict.checkout.cashSubtitle}
          </DialogDescription>
        </DialogHeader>

        {/* Server-Authoritative Order Review Summary */}
        <div className="p-3.5 border border-border bg-card flex items-center justify-between text-xs font-mono">
          <div className="space-y-0.5 text-start">
            <p className="type-eyebrow text-muted-foreground">
              {dict.checkout.orderReviewPrefix} {"//"} {itemCount}{" "}
              {pickPluralForm(
                itemCount,
                dict.common.itemsSingular,
                dict.common.itemsPlural,
                locale
              )}
            </p>
            <p className="text-foreground">
              {isCard ? dict.checkout.cardSettlement : dict.checkout.cashSettlement}
            </p>
          </div>
          <div className="text-end">
            <p className="type-eyebrow text-muted-foreground">
              {dict.checkout.totalDue}
            </p>
            <p className="type-price text-base">
              {formatLocalizedPrice(totalCartPrice, locale)}
            </p>
          </div>
        </div>

        {loadingAddresses ? (
          <div className="py-8 flex flex-col items-center justify-center gap-2.5 text-xs font-mono text-muted-foreground">
            <Spinner className="w-5 h-5 text-brass" />
            <span>{dict.checkout.loadingAddresses}</span>
          </div>
        ) : (
          <>
            {addresses.length > 0 && (
              <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMode("saved")}
                    className={`px-3 py-1.5 type-label border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      mode === "saved"
                        ? "bg-foreground text-background border-foreground font-semibold"
                        : "bg-card text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    {dict.checkout.savedTabPrefix} ({addresses.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("new")}
                    className={`px-3 py-1.5 type-label border transition-colors cursor-pointer inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      mode === "new"
                        ? "bg-foreground text-background border-foreground font-semibold"
                        : "bg-card text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    <Plus className="w-3 h-3" />
                    <span>{dict.checkout.newAddressTab}</span>
                  </button>
                </div>

                <LocaleLink
                  href="/account/addresses"
                  className="type-eyebrow text-brass hover:underline"
                >
                  {dict.checkout.manageBookLink}
                </LocaleLink>
              </div>
            )}

            {mode === "saved" && addresses.length > 0 ? (
              <form onSubmit={handleSavedSubmit} className="space-y-4">
                <div
                  role="radiogroup"
                  aria-label={dict.checkout.savedAddressesAria}
                  className="space-y-2.5 max-h-60 overflow-y-auto pe-1"
                >
                  {addresses.map((addr) => {
                    const selected = selectedAddressId === addr._id
                    const isPreferred = preferredId === addr._id
                    return (
                      <button
                        key={addr._id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setSelectedAddressId(addr._id)}
                        className={`w-full text-start p-3.5 border transition-colors cursor-pointer flex items-start justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          selected
                            ? "border-brass bg-brass/5"
                            : "border-border bg-card hover:border-foreground/40"
                        }`}
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="type-eyebrow text-brass font-semibold">
                              {addr.name}
                            </span>
                            {isPreferred && (
                              <span className="inline-flex items-center gap-1 type-eyebrow text-muted-foreground">
                                <Star className="w-2.5 h-2.5 fill-brass text-brass" />
                                {dict.checkout.preferredBadge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-foreground">
                            {addr.details}
                          </p>
                          <p className="type-caption text-muted-foreground">
                            {addr.city} · <bdi dir="ltr" className="font-mono">{addr.phone}</bdi>
                          </p>
                        </div>
                        <span
                          className={`w-5 h-5 shrink-0 border flex items-center justify-center mt-0.5 ${
                            selected
                              ? "border-brass bg-brass text-brass-foreground"
                              : "border-border bg-background"
                          }`}
                        >
                          {selected && <Check className="w-3 h-3" />}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div className="flex items-center gap-2.5 p-3 border border-border bg-card type-caption text-muted-foreground">
                  {isCard ? (
                    <>
                      <Lock className="w-3.5 h-3.5 shrink-0 text-success" />
                      <span>{dict.checkout.sslNotice}</span>
                    </>
                  ) : (
                    <>
                      <Truck className="w-3.5 h-3.5 shrink-0 text-brass" />
                      <span>{dict.checkout.courierNotice}</span>
                    </>
                  )}
                </div>

                <DialogFooter className="gap-2 pt-1">
                  <DialogClose asChild>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isSubmitting}
                      className="rounded-[2px] h-11 px-5 type-button cursor-pointer"
                    >
                      {dict.common.cancel}
                    </Button>
                  </DialogClose>
                  <Button
                    type="submit"
                    disabled={isSubmitting || !selectedAddressId}
                    className="rounded-[2px] h-11 px-6 type-button cursor-pointer"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Spinner className="w-3.5 h-3.5" />
                        <span>
                          {isCard
                            ? dict.checkout.redirectingStripe
                            : dict.checkout.placingOrder}
                        </span>
                      </span>
                    ) : isCard ? (
                      dict.checkout.continueStripe
                    ) : (
                      dict.checkout.confirmCash
                    )}
                  </Button>
                </DialogFooter>
              </form>
            ) : (
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(executeOrder)}
                  className="space-y-4 mt-1 text-start"
                >
                  <FormField
                    control={form.control}
                    name="shippingAddress.details"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="type-label">
                          {dict.checkout.streetLabel}
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <MapPin className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              type="text"
                              placeholder={dict.checkout.streetPlaceholder}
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
                    name="shippingAddress.city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="type-label">
                          {dict.checkout.cityLabel}
                        </FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Building2 className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              type="text"
                              placeholder={dict.checkout.cityPlaceholder}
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
                    name="shippingAddress.phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="type-label">
                          {dict.checkout.phoneLabel}
                        </FormLabel>
                        <FormControl>
                          <div dir="ltr" className="relative">
                            <Phone className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              type="tel"
                              dir="ltr"
                              placeholder={dict.checkout.phonePlaceholder}
                              className="ps-10 h-11 rounded-[2px] bg-card border-border"
                              {...field}
                            />
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  {/* Optional Bookmark to Address Book */}
                  <div className="space-y-2.5 p-3 border border-border bg-card">
                    <label className="flex items-center gap-2.5 text-xs cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={saveToBook}
                        onChange={(e) => setSaveToBook(e.target.checked)}
                        className="w-4 h-4 accent-brass rounded-[2px]"
                      />
                      <span>{dict.checkout.saveToBookLabel}</span>
                    </label>
                    {saveToBook && (
                      <div className="relative">
                        <Tag className="w-3.5 h-3.5 absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          type="text"
                          value={addressLabel}
                          onChange={(e) => setAddressLabel(e.target.value)}
                          placeholder={dict.checkout.addressLabelInputPlaceholder}
                          aria-label={dict.checkout.addressLabelAria}
                          className="ps-9 h-9 text-xs rounded-[2px] bg-background border-border"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 p-3 border border-border bg-card type-caption text-muted-foreground">
                    {isCard ? (
                      <>
                        <Lock className="w-3.5 h-3.5 shrink-0 text-success" />
                        <span>{dict.checkout.sslNotice}</span>
                      </>
                    ) : (
                      <>
                        <Truck className="w-3.5 h-3.5 shrink-0 text-brass" />
                        <span>{dict.checkout.courierNotice}</span>
                      </>
                    )}
                  </div>

                  <DialogFooter className="gap-2 pt-1">
                    <DialogClose asChild>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                        className="rounded-[2px] h-11 px-5 type-button cursor-pointer"
                      >
                        {dict.common.cancel}
                      </Button>
                    </DialogClose>
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="rounded-[2px] h-11 px-6 type-button cursor-pointer"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <Spinner className="w-3.5 h-3.5" />
                          <span>
                            {isCard
                              ? dict.checkout.redirectingStripe
                              : dict.checkout.placingOrder}
                          </span>
                        </span>
                      ) : isCard ? (
                        dict.checkout.continueStripe
                      ) : (
                        dict.checkout.confirmCash
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
