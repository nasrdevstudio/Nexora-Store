"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/provider/language-provider"

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const { dict } = useLanguage()
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted ? resolvedTheme === "dark" : false
  const label = mounted
    ? isDark
      ? dict.nav.switchToLight
      : dict.nav.switchToDark
    : dict.nav.appearance

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={() => {
        const currentlyDark =
          resolvedTheme === "dark" ||
          document.documentElement.classList.contains("dark")
        setTheme(currentlyDark ? "light" : "dark")
      }}
      title={label}
      aria-label={label}
      className="w-9 h-9 rounded-[2px] border border-transparent hover:border-border hover:bg-muted/60 text-foreground transition-colors cursor-pointer"
    >
      <Sun className="hidden dark:block h-[17px] w-[17px] text-brass" />
      <Moon className="block dark:hidden h-[17px] w-[17px] text-foreground" />
    </Button>
  )
}
