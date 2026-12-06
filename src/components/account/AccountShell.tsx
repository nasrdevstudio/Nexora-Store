"use client"

import React from "react"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import {
  Heart,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  UserCog,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { stripLocalePrefix } from "@/i18n/config"
import { useLanguage } from "@/provider/language-provider"
import { LocaleLink } from "@/components/common/LocaleLink"

interface AccountShellProps {
  eyebrow?: string
  title: string
  subtitle: string
  memberName?: string
  memberEmail?: string
  headerAction?: React.ReactNode
  children: React.ReactNode
}

export function AccountShell({
  eyebrow,
  title,
  subtitle,
  memberName,
  memberEmail,
  headerAction,
  children,
}: AccountShellProps) {
  const { dict, localizeHref } = useLanguage()
  const rawPathname = usePathname() || "/"
  const pathname = stripLocalePrefix(rawPathname)

  const navItems = [
    { href: "/account", label: dict.account.navOverview, icon: LayoutDashboard, exact: true },
    { href: "/account/profile", label: dict.account.navProfile, icon: UserCog, exact: true },
    { href: "/account/addresses", label: dict.account.navAddresses, icon: MapPin, exact: true },
    { href: "/allorders", label: dict.account.navOrders, icon: Package, exact: false },
    { href: "/wishlist", label: dict.account.navWishlist, icon: Heart, exact: true },
    { href: "/changepassword", label: dict.account.navSecurity, icon: KeyRound, exact: true },
  ]

  const isNavActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <main className="min-h-screen bg-background text-foreground pb-24">
      <header className="border-b border-border bg-card/60 py-10 sm:py-14">
        <div className="editorial-container flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2 text-start">
            <p className="type-eyebrow text-brass">
              {eyebrow || dict.nav.clientHub}
            </p>
            <h1 className="type-h1">{title}</h1>
            <p className="type-secondary max-w-xl">{subtitle}</p>
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      </header>

      <div className="editorial-container pt-8 sm:pt-10">
        {/* Mobile & Tablet Horizontal Navigation Strip */}
        <nav
          aria-label={dict.account.sectionsAria}
          className="lg:hidden -mx-1 px-1 pb-6 mb-6 border-b border-border overflow-x-auto"
        >
          <div className="flex items-center gap-2 min-w-max">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isNavActive(item.href, item.exact)
              return (
                <LocaleLink
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 px-3.5 py-2.5 border type-label transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "bg-foreground text-background border-foreground font-semibold"
                      : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-foreground/40"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </LocaleLink>
              )
            })}
          </div>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Desktop Sticky Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 border border-border bg-card text-start">
            {(memberName || memberEmail) && (
              <div className="p-5 border-b border-border space-y-1">
                <p className="type-eyebrow text-brass">
                  {dict.account.activeMember}
                </p>
                {memberName && (
                  <p className="font-display text-2xl font-medium truncate text-foreground">
                    {memberName}
                  </p>
                )}
                {memberEmail && (
                  <p className="text-xs text-muted-foreground truncate text-start">
                    <bdi dir="ltr" className="font-mono">
                      {memberEmail}
                    </bdi>
                  </p>
                )}
              </div>
            )}

            <nav aria-label={dict.account.sidebarAria} className="p-2.5 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const active = isNavActive(item.href, item.exact)
                return (
                  <LocaleLink
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 type-label transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active
                        ? "bg-foreground text-background font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                    )}
                  >
                    <Icon
                      className={cn("w-4 h-4 shrink-0", active ? "text-brass" : "")}
                    />
                    <span>{item.label}</span>
                  </LocaleLink>
                )
              })}

              <div className="pt-2 mt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: localizeHref("/") })}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 type-label text-destructive hover:bg-destructive/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <LogOut className="w-4 h-4 shrink-0 rtl:-scale-x-100" />
                  <span>{dict.nav.signOut}</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Main Content Area */}
          <div className="lg:col-span-9 min-w-0">{children}</div>
        </div>
      </div>
    </main>
  )
}
