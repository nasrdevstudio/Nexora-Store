import React from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { getUserAddresses } from "@/actions/address.action"
import { getUserOrders } from "@/actions/order.action"
import { AccountShell } from "@/components/account/AccountShell"
import { ProfileFormClient } from "@/components/account/ProfileFormClient"
import { localizePath } from "@/i18n/config"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getServerTranslations()
  return buildPageMetadata({
    path: "/account/profile",
    title: dict.profile.pageTitle,
    description: dict.profile.pageSubtitle,
    locale,
  })
}

export default async function AccountProfilePage() {
  const [{ locale, dict }, ctx] = await Promise.all([
    getServerTranslations(),
    getAuthenticatedUserContext(),
  ])
  if (!ctx) {
    const callback = encodeURIComponent(localizePath("/account/profile", locale))
    redirect(`${localizePath("/login", locale)}?callbackUrl=${callback}`)
  }

  let fallbackPhone = ctx.phone || ""
  if (!fallbackPhone) {
    const [addrRes, ordRes] = await Promise.allSettled([
      getUserAddresses(),
      getUserOrders(),
    ])
    if (addrRes.status === "fulfilled" && addrRes.value.data[0]?.phone) {
      fallbackPhone = addrRes.value.data[0].phone
    } else if (
      ordRes.status === "fulfilled" &&
      ordRes.value[0]?.shippingAddress?.phone
    ) {
      fallbackPhone = ordRes.value[0].shippingAddress.phone
    }
  }

  return (
    <AccountShell
      eyebrow={dict.profile.eyebrow}
      title={dict.profile.pageTitle}
      subtitle={dict.profile.pageSubtitle}
      memberName={ctx.name}
      memberEmail={ctx.email}
    >
      <ProfileFormClient
        initialName={ctx.name}
        initialEmail={ctx.email}
        initialPhone={fallbackPhone}
      />
    </AccountShell>
  )
}
