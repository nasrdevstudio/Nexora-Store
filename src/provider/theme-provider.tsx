"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes"

const THEME_COOKIE_NAME = "nexora_theme"

function ThemeCookieSync() {
  const { resolvedTheme } = useTheme()

  React.useEffect(() => {
    if (resolvedTheme === "dark" || resolvedTheme === "light") {
      document.cookie = `${THEME_COOKIE_NAME}=${resolvedTheme}; path=/; max-age=31536000; samesite=lax`
    }
  }, [resolvedTheme])

  return null
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider {...props}>
      <ThemeCookieSync />
      {children}
    </NextThemesProvider>
  )
}
