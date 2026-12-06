"use client"

import React from "react"
import { Spinner } from "@/components/ui/spinner"
import { useLanguage } from "@/provider/language-provider"

export default function AccountLoading() {
  const { dict } = useLanguage()
  return (
    <main className="min-h-[75vh] flex flex-col items-center justify-center p-6 bg-background text-foreground gap-4">
      <Spinner className="w-6 h-6 text-brass" />
      <p className="text-xs font-mono uppercase tracking-[0.2em] text-muted-foreground">
        {dict.loading.loadingAccount}
      </p>
    </main>
  )
}
