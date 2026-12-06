"use client"

import React from "react"
import { Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/provider/language-provider"
import { cn } from "@/lib/utils"

interface LanguageSwitcherProps {
  variant?: "header" | "drawer"
  className?: string
  onSwitched?: () => void
}

export function LanguageSwitcher({
  variant = "header",
  className = "",
  onSwitched,
}: LanguageSwitcherProps) {
  const { locale, dict, switchLocale } = useLanguage()
  const targetIsArabic = locale === "en"

  const handleClick = () => {
    switchLocale()
    onSwitched?.()
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleClick}
      aria-label={`${dict.nav.languageLabel} — ${dict.nav.switchLanguageAria}`}
      title={dict.nav.switchLanguageAria}
      className={cn(
        variant === "drawer"
          ? "h-9 px-3 rounded-[2px] border border-border bg-card text-xs font-medium gap-1.5 cursor-pointer"
          : "h-9 px-2.5 rounded-[2px] border border-transparent hover:border-border hover:bg-muted/60 text-foreground text-xs font-medium gap-1.5 cursor-pointer",
        className
      )}
    >
      <Globe className="w-3.5 h-3.5 text-brass shrink-0" />
      <span
        lang={targetIsArabic ? "ar" : "en"}
        dir={targetIsArabic ? "rtl" : "ltr"}
        style={
          targetIsArabic
            ? { fontFamily: "var(--font-arabic), system-ui, sans-serif" }
            : undefined
        }
        className={
          targetIsArabic
            ? "text-[13px] font-medium leading-none"
            : "font-mono text-[11px] font-semibold tracking-[0.12em] leading-none"
        }
      >
        {dict.nav.languageLabel}
      </span>
    </Button>
  )
}
