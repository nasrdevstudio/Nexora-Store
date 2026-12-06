import React from "react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { getAuthenticatedUserContext } from "@/lib/auth"
import { getUserAddresses } from "@/actions/address.action"
import { AccountShell } from "@/components/account/AccountShell"
import { AddressesClient } from "@/components/account/AddressesClient"
import { localizePath } from "@/i18n/config"
import { buildPageMetadata, getServerTranslations } from "@/i18n/server"

export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getServerTranslations()
  return buildPageMetadata({
    path: "/account/addresses",
    title: dict.addresses.pageTitle,
    description: dict.addresses.pageSubtitle,
    locale,
  })
}

export default async function AccountAddressesPage() {
  const [{ locale, dict }, ctx] = await Promise.all([
    getServerTranslations(),
    getAuthenticatedUserContext(),
  ])
  if (!ctx) {
    const callback = encodeURIComponent(localizePath("/account/addresses", locale))
    redirect(`${localizePath("/login", locale)}?callbackUrl=${callback}`)
  }

  const res = await getUserAddresses()
  const initialAddresses = res.ok ? res.data : []

  return (
    <AccountShell
      eyebrow={dict.addresses.eyebrow}
      title={dict.addresses.pageTitle}
      subtitle={dict.addresses.pageSubtitle}
      memberName={ctx.name}
      memberEmail={ctx.email}
    >
      <AddressesClient initialAddresses={initialAddresses} userId={ctx.userId} />
    </AccountShell>
  )
}
