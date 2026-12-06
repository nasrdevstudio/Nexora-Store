import React from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Compass } from "lucide-react"
import { Button } from "@/components/ui/button"
import { localizePath } from "@/i18n/config"
import { getServerTranslations } from "@/i18n/server"

export default async function NotFound() {
  const { locale, dict } = await getServerTranslations()

  return (
    <main className="min-h-[78vh] flex items-center justify-center bg-background text-foreground px-5 py-20">
      <div className="max-w-lg w-full border border-border bg-card p-8 sm:p-12 text-center space-y-6">
        <div className="w-14 h-14 mx-auto border border-border bg-background flex items-center justify-center text-brass">
          <Compass className="w-6 h-6" strokeWidth={1.5} />
        </div>

        <div className="space-y-3">
          <p className="type-eyebrow text-brass">{dict.notFound.eyebrow}</p>
          <h1 className="type-h1 tracking-tight">{dict.notFound.title}</h1>
          <p className="type-body text-muted-foreground max-w-md mx-auto">
            {dict.notFound.body}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <Button
            asChild
            className="w-full sm:flex-1 rounded-[2px] h-11 type-button cursor-pointer"
          >
            <Link
              href={localizePath("/", locale)}
              className="inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{dict.notFound.returnHome}</span>
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="w-full sm:flex-1 rounded-[2px] h-11 type-button cursor-pointer"
          >
            <Link
              href={localizePath("/products", locale)}
              className="inline-flex items-center justify-center gap-2"
            >
              <span>{dict.common.exploreCatalog}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
