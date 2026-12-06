import React from "react"
import { NexoraLogo } from "@/components/common/logo"
import { Spinner } from "@/components/ui/spinner"
import { getServerTranslations } from "@/i18n/server"

export default async function Loading() {
  const { dict } = await getServerTranslations()

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] gap-5 bg-background text-foreground transition-colors">
      <div className="flex items-center gap-3">
        <NexoraLogo size={36} className="text-foreground" />
        <span
          dir="ltr"
          className="font-display text-2xl font-semibold tracking-[0.26em] uppercase"
        >
          NEXORA
        </span>
      </div>
      <div className="flex items-center gap-2.5 type-label text-muted-foreground">
        <Spinner className="size-3.5 text-brass" />
        <span>{dict.loading.curating}</span>
      </div>
    </div>
  )
}
