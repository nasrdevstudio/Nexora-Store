"use client"

import React, { useContext, useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Heart,
  LayoutDashboard,
  Menu,
  MapPin,
  ShoppingBag,
  Package,
  KeyRound,
  LogOut,
  Search,
  ChevronDown,
  User,
  UserCog,
} from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import { cartContext } from "@/provider/cart-provider"
import { wishlistContext } from "@/provider/wishlist-provider"
import { useLanguage } from "@/provider/language-provider"
import { stripLocalePrefix } from "@/i18n/config"
import { ThemeToggle } from "@/components/common/theme-toggle"
import { LanguageSwitcher } from "@/components/common/LanguageSwitcher"
import { LocaleLink } from "@/components/common/LocaleLink"
import { NexoraLogo } from "@/components/common/logo"
import { SearchModal } from "@/components/common/SearchModal"

export default function Navbar() {
  const pathname = usePathname() || "/"
  const basePath = stripLocalePrefix(pathname)
  const { data: session, status } = useSession()
  const {
    noOfCartItems,
    hasHydrated: hasCartHydrated,
    openCartDrawer,
  } = useContext(cartContext)
  const {
    count: wishlistCount,
    hasHydratedWishlist,
  } = useContext(wishlistContext)
  const { dict, isRTL, localizeHref } = useLanguage()

  const isSessionLoading = status === "loading"
  const isAuthenticated = status === "authenticated" && Boolean(session?.user)
  const showCartSpinner = isAuthenticated && !hasCartHydrated
  const showWishlistSpinner = isAuthenticated && !hasHydratedWishlist

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  function logoutUser() {
    signOut({ callbackUrl: localizeHref("/") })
  }

  const navLinks = [
    { href: "/products", label: dict.nav.catalog },
    { href: "/categories", label: dict.nav.departments },
    { href: "/brands", label: dict.nav.brands },
  ]

  const isActive = (href: string) => {
    if (href === "/") return basePath === "/"
    return basePath.startsWith(href)
  }

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 border-b ${
          scrolled
            ? "bg-background/90 backdrop-blur-xl border-border shadow-[0_1px_0_rgba(0,0,0,0.03)]"
            : "bg-background/80 backdrop-blur-md border-border/60"
        }`}
      >
        <nav
          aria-label={dict.nav.primaryAria}
          className="editorial-container h-[68px] sm:h-[76px] flex items-center justify-between gap-2 sm:gap-4 relative"
        >
          {/* Brand Wordmark */}
          <LocaleLink
            href="/"
            className="group flex items-center gap-2.5 sm:gap-3 shrink-0 z-10 focus-visible:outline-none py-1"
          >
            <NexoraLogo
              size={30}
              className="sm:w-8 sm:h-8 text-foreground transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span
              dir="ltr"
              className="font-display text-base sm:text-xl font-semibold tracking-[0.22em] sm:tracking-[0.28em] uppercase text-foreground leading-none"
            >
              NEXORA
            </span>
          </LocaleLink>

          {/* Desktop Center Navigation (stays physically centered in LTR & RTL) */}
          <div className="hidden lg:flex items-center gap-9 absolute left-1/2 -translate-x-1/2">
            {navLinks.map((link) => {
              const active = isActive(link.href)
              return (
                <LocaleLink
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-2 type-nav transition-colors ${
                    active
                      ? "text-foreground font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    className={`absolute inset-x-0 bottom-0 h-[1.5px] bg-brass transition-transform duration-300 origin-center ${
                      active ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </LocaleLink>
              )
            })}
          </div>

          {/* End Utility Controls */}
          <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0 z-10">
            {/* Search Trigger */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(true)}
              aria-label={dict.nav.searchAria}
              title={dict.nav.searchTitle}
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-[2px] border border-transparent hover:border-border hover:bg-muted/60 text-foreground cursor-pointer"
            >
              <Search className="w-[18px] h-[18px] sm:w-[17px] sm:h-[17px]" strokeWidth={1.75} />
            </Button>

            {/* Language Toggle (Desktop/Tablet) */}
            <div className="hidden sm:inline-flex">
              <LanguageSwitcher variant="header" />
            </div>

            {/* Theme Toggle (Desktop/Tablet) */}
            <div className="hidden sm:inline-flex">
              <ThemeToggle />
            </div>

            {/* Wishlist Link (Desktop/Tablet) */}
            <LocaleLink
              href="/wishlist"
              aria-label={
                showWishlistSpinner
                  ? `${dict.nav.wishlistAria} (${dict.common.loading})`
                  : `${dict.nav.wishlistAria} (${wishlistCount})`
              }
              title={dict.nav.savedWishlist}
              className="hidden sm:inline-flex relative w-9 h-9 items-center justify-center rounded-[2px] border border-transparent hover:border-border hover:bg-muted/60 text-foreground transition-colors"
            >
              <Heart className="w-[17px] h-[17px]" strokeWidth={1.75} />
              {showWishlistSpinner ? (
                <span
                  dir="ltr"
                  aria-hidden="true"
                  className="absolute top-1 end-1 min-w-[15px] h-[15px] rounded-full bg-brass text-brass-foreground flex items-center justify-center leading-none"
                >
                  <Spinner aria-hidden="true" className="w-2.5 h-2.5" />
                </span>
              ) : wishlistCount > 0 ? (
                <span
                  dir="ltr"
                  className="absolute top-1 end-1 min-w-[15px] h-[15px] px-1 rounded-full bg-brass text-brass-foreground text-[9px] font-mono font-semibold flex items-center justify-center leading-none tabular-nums"
                >
                  {wishlistCount > 99 ? "99" : wishlistCount}
                </span>
              ) : null}
            </LocaleLink>

            {/* Shopping Bag Drawer Trigger */}
            <button
              type="button"
              onClick={openCartDrawer}
              aria-label={
                showCartSpinner
                  ? `${dict.nav.openBagAria} (${dict.common.loading})`
                  : `${dict.nav.openBagAria} (${noOfCartItems})`
              }
              title={dict.nav.bagTitle}
              className="relative w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center rounded-[2px] border border-transparent hover:border-border hover:bg-muted/60 text-foreground transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px] sm:w-[17px] sm:h-[17px]" strokeWidth={1.75} />
              {showCartSpinner ? (
                <span
                  dir="ltr"
                  aria-hidden="true"
                  className="absolute top-1.5 end-1.5 sm:top-1 sm:end-1 min-w-[15px] h-[15px] rounded-full bg-foreground text-background flex items-center justify-center leading-none"
                >
                  <Spinner aria-hidden="true" className="w-2.5 h-2.5" />
                </span>
              ) : noOfCartItems > 0 ? (
                <span
                  dir="ltr"
                  className="absolute top-1.5 end-1.5 sm:top-1 sm:end-1 min-w-[15px] h-[15px] px-1 rounded-full bg-foreground text-background text-[9px] font-mono font-semibold flex items-center justify-center leading-none tabular-nums"
                >
                  {noOfCartItems > 99 ? "99" : noOfCartItems}
                </span>
              ) : null}
            </button>

            {/* Account Dropdown or Auth Links */}
            {isSessionLoading ? (
              <div
                aria-hidden="true"
                className="hidden sm:inline-flex items-center justify-center h-9 w-[104px] ms-1 rounded-[2px] border border-border/60 bg-muted/40 animate-pulse"
              />
            ) : session?.user ? (
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="cursor-pointer rounded-[2px] h-9 px-2.5 border border-border/70 hover:border-foreground/50 hover:bg-muted/50 transition gap-2 text-xs font-medium ms-1"
                  >
                    <User className="w-3.5 h-3.5 text-brass" />
                    <span className="max-w-[85px] truncate hidden md:inline-block">
                      {session.user?.name?.split(" ")[0] || dict.nav.accountFallback}
                    </span>
                    <ChevronDown className="w-3 h-3 text-muted-foreground hidden sm:inline-block" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-60 rounded-[2px] p-1.5 border border-border bg-popover text-popover-foreground shadow-xl"
                >
                  <DropdownMenuLabel className="p-2.5 text-start">
                    <p className="type-eyebrow text-muted-foreground">
                      {dict.nav.memberProfile}
                    </p>
                    <p className="font-semibold text-sm text-foreground truncate mt-1">
                      {session.user?.name}
                    </p>
                    <p className="text-muted-foreground truncate text-start">
                      <bdi dir="ltr" className="text-[11px] font-mono">
                        {session.user?.email}
                      </bdi>
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="rounded-[2px] cursor-pointer py-2">
                    <LocaleLink href="/account" className="flex items-center gap-2.5 text-xs font-medium">
                      <LayoutDashboard className="w-3.5 h-3.5 text-brass" />
                      <span>{dict.nav.myAccount}</span>
                    </LocaleLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-[2px] cursor-pointer py-2">
                    <LocaleLink href="/account/profile" className="flex items-center gap-2.5 text-xs font-medium">
                      <UserCog className="w-3.5 h-3.5 text-brass" />
                      <span>{dict.nav.personalInfo}</span>
                    </LocaleLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-[2px] cursor-pointer py-2">
                    <LocaleLink href="/account/addresses" className="flex items-center gap-2.5 text-xs font-medium">
                      <MapPin className="w-3.5 h-3.5 text-brass" />
                      <span>{dict.nav.savedAddresses}</span>
                    </LocaleLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-[2px] cursor-pointer py-2">
                    <LocaleLink href="/allorders" className="flex items-center gap-2.5 text-xs font-medium">
                      <Package className="w-3.5 h-3.5 text-brass" />
                      <span>{dict.nav.orderHistory}</span>
                    </LocaleLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-[2px] cursor-pointer py-2">
                    <LocaleLink href="/wishlist" className="flex items-center gap-2.5 text-xs font-medium">
                      <Heart className="w-3.5 h-3.5 text-brass" />
                      <span>{dict.nav.savedWishlist}</span>
                    </LocaleLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-[2px] cursor-pointer py-2">
                    <LocaleLink href="/changepassword" className="flex items-center gap-2.5 text-xs font-medium">
                      <KeyRound className="w-3.5 h-3.5 text-brass" />
                      <span>{dict.nav.accountSecurity}</span>
                    </LocaleLink>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={logoutUser}
                    className="rounded-[2px] cursor-pointer py-2 text-destructive focus:text-destructive focus:bg-destructive/10 flex items-center gap-2.5 text-xs font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5 rtl:-scale-x-100" />
                    <span>{dict.nav.signOut}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden sm:flex items-center gap-2 ms-1.5">
                <LocaleLink
                  href="/login"
                  className="px-3 py-1.5 type-nav text-muted-foreground hover:text-foreground transition-colors"
                >
                  {dict.nav.signIn}
                </LocaleLink>
                <LocaleLink
                  href="/register"
                  className="px-3.5 py-2 type-nav bg-foreground text-background hover:bg-foreground/90 transition-colors hidden xl:inline-flex"
                >
                  {dict.nav.createAccount}
                </LocaleLink>
              </div>
            )}

            {/* Mobile Drawer Trigger */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden w-11 h-11 sm:w-9 sm:h-9 rounded-[2px] border border-border/70 hover:bg-muted/60 cursor-pointer ms-0.5 sm:ms-1"
                  aria-label={dict.nav.openMenuAria}
                >
                  <Menu className="w-[18px] h-[18px] sm:w-4 sm:h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side={isRTL ? "left" : "right"}
                className="bg-background text-foreground border-s border-border w-[300px] sm:w-[360px] p-6 flex flex-col justify-between rounded-none"
              >
                <div className="space-y-8 overflow-y-auto">
                  <SheetHeader className="text-start pb-5 border-b border-border p-0">
                    <div className="flex items-center gap-3">
                      <NexoraLogo size={32} />
                      <SheetTitle
                        dir="ltr"
                        className="font-display text-xl tracking-[0.26em] uppercase leading-none"
                      >
                        NEXORA
                      </SheetTitle>
                    </div>
                  </SheetHeader>

                  {session?.user && (
                    <div className="p-4 border border-border bg-card space-y-1 text-start">
                      <p className="type-eyebrow text-muted-foreground">
                        {dict.nav.signedIn}
                      </p>
                      <p className="text-sm font-semibold text-foreground truncate">
                        {session.user?.name}
                      </p>
                      <p className="text-muted-foreground truncate text-start">
                        <bdi dir="ltr" className="text-[11px] font-mono">
                          {session.user?.email}
                        </bdi>
                      </p>
                    </div>
                  )}

                  {/* Browse Links */}
                  <div className="space-y-1 text-start">
                    <p className="type-eyebrow text-muted-foreground mb-3">
                      {dict.nav.navigationHeading}
                    </p>
                    {navLinks.map((link) => {
                      const active = isActive(link.href)
                      return (
                        <LocaleLink
                          key={link.href}
                          href={link.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center justify-between py-3 border-b border-border/60 text-sm transition-colors ${
                            active
                              ? "text-foreground font-semibold"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <span>{link.label}</span>
                          {active && <span className="w-1.5 h-1.5 rounded-full bg-brass" />}
                        </LocaleLink>
                      )
                    })}
                    <LocaleLink
                      href="/cart"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between py-3 border-b border-border/60 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <span>{dict.nav.shoppingBag}</span>
                      {showCartSpinner ? (
                        <Spinner aria-hidden="true" className="w-3.5 h-3.5 text-brass" />
                      ) : (
                        <span className="text-xs font-mono tabular-nums text-foreground">
                          {noOfCartItems}
                        </span>
                      )}
                    </LocaleLink>
                    <LocaleLink
                      href="/wishlist"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between py-3 border-b border-border/60 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <span>{dict.nav.wishlist}</span>
                      {showWishlistSpinner ? (
                        <Spinner aria-hidden="true" className="w-3.5 h-3.5 text-brass" />
                      ) : (
                        <span className="text-xs font-mono tabular-nums text-foreground">
                          {wishlistCount}
                        </span>
                      )}
                    </LocaleLink>

                    <div className="flex items-center justify-between py-2.5 border-b border-border/60">
                      <span className="text-sm text-muted-foreground">
                        {dict.nav.appearance}
                      </span>
                      <ThemeToggle />
                    </div>

                    <div className="flex items-center justify-between py-2.5 border-b border-border/60">
                      <span className="text-sm text-muted-foreground">
                        {dict.nav.languageHeading}
                      </span>
                      <LanguageSwitcher
                        variant="drawer"
                        onSwitched={() => setMobileMenuOpen(false)}
                      />
                    </div>
                  </div>

                  {session?.user && (
                    <div className="space-y-1 text-start">
                      <p className="type-eyebrow text-muted-foreground mb-2">
                        {dict.nav.clientHub}
                      </p>
                      <LocaleLink
                        href="/account"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {dict.nav.myAccount}
                      </LocaleLink>
                      <LocaleLink
                        href="/account/addresses"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {dict.nav.savedAddresses}
                      </LocaleLink>
                      <LocaleLink
                        href="/allorders"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {dict.nav.orderHistory}
                      </LocaleLink>
                      <LocaleLink
                        href="/changepassword"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {dict.nav.accountSecurity}
                      </LocaleLink>
                    </div>
                  )}
                </div>

                {/* Drawer Footer */}
                <div className="pt-5 border-t border-border">
                  {isSessionLoading ? (
                    <div
                      aria-hidden="true"
                      className="w-full h-11 rounded-[2px] border border-border/60 bg-muted/40 animate-pulse"
                    />
                  ) : session?.user ? (
                    <Button
                      onClick={() => {
                        setMobileMenuOpen(false)
                        logoutUser()
                      }}
                      variant="outline"
                      className="w-full rounded-[2px] h-11 type-button text-destructive border-destructive/30 hover:bg-destructive/10 cursor-pointer gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5 rtl:-scale-x-100" />
                      <span>{dict.nav.signOut}</span>
                    </Button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      <Button
                        asChild
                        variant="outline"
                        className="rounded-[2px] h-11 text-xs font-medium"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <LocaleLink href="/login">{dict.nav.signIn}</LocaleLink>
                      </Button>
                      <Button
                        asChild
                        className="rounded-[2px] h-11 text-xs font-medium"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <LocaleLink href="/register">{dict.nav.createAccount}</LocaleLink>
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </nav>
      </header>

      <SearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  )
}
