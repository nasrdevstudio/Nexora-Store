"use client"

import React from "react"
import Link from "next/link"
import { useLanguage } from "@/provider/language-provider"

type LinkProps = React.ComponentProps<typeof Link>

export function LocaleLink({ href, ...props }: LinkProps) {
  const { localizeHref } = useLanguage()

  const resolvedHref =
    typeof href === "string"
      ? localizeHref(href)
      : href && typeof href === "object" && href.pathname
        ? { ...href, pathname: localizeHref(href.pathname) }
        : href

  return <Link href={resolvedHref} {...props} />
}
