"use client"

import React from "react"
import { useLanguage } from "@/provider/language-provider"

interface AuthShellProps {
  eyebrow: string
  title: string
  subtitle: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  const { dict } = useLanguage()

  return (
    <main className="min-h-[calc(100svh-76px)] bg-background text-foreground grid grid-cols-1 lg:grid-cols-12">
      {/* Left Obsidian Editorial Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#12110F] text-[#FAF8F4] p-12 xl:p-16 flex-col justify-between border-e border-border">
        <div className="space-y-8 text-start">
          <div className="flex items-center gap-3 type-eyebrow text-[#C9A472]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A472]" />
            <span>{dict.auth.sideEyebrow}</span>
          </div>

          <div className="space-y-4 pt-6">
            <h2 className="type-h1 text-4xl xl:text-5xl">
              {dict.auth.sideHeadline}
            </h2>
            <p className="text-sm text-[#A29B91] leading-relaxed max-w-md">
              {dict.auth.sideBody}
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 grid grid-cols-2 gap-6 text-start">
          <div>
            <p className="type-eyebrow text-[#C9A472]">
              {dict.auth.sideCheckoutLabel}
            </p>
            <p className="text-xs text-[#FAF8F4]/85 mt-1">
              {dict.auth.sideCheckoutValue}
            </p>
          </div>
          <div>
            <p className="type-eyebrow text-[#C9A472]">
              {dict.auth.sideDispatchLabel}
            </p>
            <p className="text-xs text-[#FAF8F4]/85 mt-1">
              {dict.auth.sideDispatchValue}
            </p>
          </div>
        </div>
      </aside>

      {/* Right Form Panel */}
      <section className="lg:col-span-7 flex items-center justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-3 text-start">
            <p className="type-eyebrow text-brass">{eyebrow}</p>
            <h1 className="type-h2 sm:text-4xl text-foreground">{title}</h1>
            <p className="type-secondary leading-relaxed">{subtitle}</p>
          </div>

          <div className="border border-border bg-card p-6 sm:p-8">{children}</div>

          {footer && (
            <div className="text-center text-xs text-muted-foreground">{footer}</div>
          )}
        </div>
      </section>
    </main>
  )
}
