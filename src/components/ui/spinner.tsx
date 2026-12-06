"use client"

import { Loader2Icon } from "lucide-react"

import { cn } from "@/lib/utils"
import { useLanguage } from "@/provider/language-provider"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const { dict } = useLanguage()
  return (
    <Loader2Icon
      role="status"
      aria-label={dict.common.loading}
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
