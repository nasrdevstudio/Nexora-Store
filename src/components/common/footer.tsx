"use client"

import React from "react"
import Link from "next/link"
import { ArrowUpRight, Facebook, Instagram, Twitter } from "lucide-react"
import { NexoraLogo } from "@/components/common/logo"
import { DEVELOPER_CONFIG } from "@/config/developer"
import { localizePath } from "@/i18n/config"
import { useLanguage } from "@/provider/language-provider"

export default function Footer() {
  const { locale, dict } = useLanguage()

  return (
    <footer className="border-t border-border bg-card text-foreground transition-colors">
      <div className="editorial-container pt-16 sm:pt-20 pb-10">
        {/* Top 12-Column Editorial Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-border">
          {/* Brand Column (4 cols) */}
          <div className="md:col-span-5 lg:col-span-4 space-y-5 text-start">
            <Link
              href={localizePath("/", locale)}
              className="inline-flex items-center gap-3 group"
            >
              <NexoraLogo size={34} className="text-foreground" />
              <span
                dir="ltr"
                className="font-display text-xl font-semibold tracking-[0.28em] uppercase leading-none"
              >
                NEXORA
              </span>
            </Link>

            <p className="type-body text-muted-foreground max-w-sm">
              {dict.footer.brandDescription}
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <Link
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dict.footer.socialFacebookAria}
                className="w-11 h-11 sm:w-9 sm:h-9 border border-border bg-background hover:border-foreground hover:bg-foreground hover:text-background inline-flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </Link>
              <Link
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dict.footer.socialInstagramAria}
                className="w-11 h-11 sm:w-9 sm:h-9 border border-border bg-background hover:border-foreground hover:bg-foreground hover:text-background inline-flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </Link>
              <Link
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={dict.footer.socialTwitterAria}
                className="w-11 h-11 sm:w-9 sm:h-9 border border-border bg-background hover:border-foreground hover:bg-foreground hover:text-background inline-flex items-center justify-center transition-colors"
              >
                <Twitter className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              </Link>
            </div>
          </div>

          {/* Link Columns (8 cols) */}
          <div className="md:col-span-7 lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8 text-start">
            {/* Curations */}
            <div className="space-y-4">
              <h3 className="type-eyebrow text-brass">
                {dict.footer.curationsHeading}
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    href={localizePath("/products", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                  >
                    <span>{dict.footer.allProducts}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/products?sort=popular", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.mostPopular}
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/products?sale=1", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.selectedOffers}
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/categories", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.departments}
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/brands", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.officialBrands}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Client Services */}
            <div className="space-y-4">
              <h3 className="type-eyebrow text-brass">
                {dict.footer.servicesHeading}
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    href={localizePath("/account", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.myAccount}
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/account/addresses", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.savedAddresses}
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/cart", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.shoppingBag}
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/wishlist", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.savedWishlist}
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/allorders", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.orderHistory}
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/changepassword", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.accountSecurity}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Membership */}
            <div className="space-y-4 col-span-2 sm:col-span-1">
              <h3 className="type-eyebrow text-brass">
                {dict.footer.membershipHeading}
              </h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link
                    href={localizePath("/login", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                  >
                    <span>{dict.footer.memberSignIn}</span>
                    <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" />
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/register", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                  >
                    <span>{dict.footer.createAccount}</span>
                    <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" />
                  </Link>
                </li>
                <li>
                  <Link
                    href={localizePath("/forgotpassword", locale)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {dict.footer.recoverPassword}
                  </Link>
                </li>
              </ul>
              <div className="pt-3 border-t border-border/70 type-caption text-muted-foreground space-y-1">
                <p>{dict.footer.regionsNote}</p>
                <p>{dict.footer.paymentNote}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Monumental Display Wordmark Band (Presentation SVG keeps accessibility clean) */}
        <div
          aria-hidden="true"
          className="py-8 sm:py-10 border-b border-border overflow-hidden select-none"
        >
          <svg
            role="presentation"
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 1200 180"
            className="w-full max-w-5xl mx-auto h-auto text-foreground/[0.07] dark:text-foreground/[0.09]"
          >
            <text
              x="50%"
              y="54%"
              dominantBaseline="middle"
              textAnchor="middle"
              fill="currentColor"
              style={{
                fontFamily: "var(--font-display), Georgia, serif",
                fontSize: "138px",
                fontWeight: 500,
                letterSpacing: "0.26em",
              }}
            >
              NEXORA
            </text>
          </svg>
        </div>

        {/* Colophon */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p className="type-caption">
            &copy; {DEVELOPER_CONFIG.copyrightYear} NEXORA &middot;{" "}
            {dict.footer.attributionPrefix}{" "}
            <a
              href={DEVELOPER_CONFIG.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground font-medium hover:text-brass underline underline-offset-4 transition-colors"
            >
              {DEVELOPER_CONFIG.brandName}
            </a>
          </p>
          <div className="flex items-center gap-6 type-label md:pe-14">
            <Link
              href={localizePath("/products", locale)}
              className="hover:text-foreground transition-colors"
            >
              {dict.footer.bottomCatalog}
            </Link>
            <Link
              href={localizePath("/categories", locale)}
              className="hover:text-foreground transition-colors"
            >
              {dict.footer.bottomDepartments}
            </Link>
            <Link
              href={localizePath("/brands", locale)}
              className="hover:text-foreground transition-colors"
            >
              {dict.footer.bottomBrands}
            </Link>
            <Link
              href={localizePath("/allorders", locale)}
              className="hover:text-foreground transition-colors"
            >
              {dict.footer.bottomOrders}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
