"use client"

import * as React from "react"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ toastOptions, style, ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme()
  const activeTheme: ToasterProps["theme"] =
    resolvedTheme === "dark" ? "dark" : "light"

  return (
    <Sonner
      theme={activeTheme}
      className="toaster nexora-toaster group"
      icons={{
        success: (
          <CircleCheckIcon
            className="size-4 text-success shrink-0"
            strokeWidth={1.75}
          />
        ),
        info: (
          <InfoIcon
            className="size-4 text-brass shrink-0"
            strokeWidth={1.75}
          />
        ),
        warning: (
          <TriangleAlertIcon
            className="size-4 text-brass shrink-0"
            strokeWidth={1.75}
          />
        ),
        error: (
          <OctagonXIcon
            className="size-4 text-destructive shrink-0"
            strokeWidth={1.75}
          />
        ),
        loading: (
          <Loader2Icon
            className="size-4 text-brass animate-spin shrink-0"
            strokeWidth={1.75}
          />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
          ...style,
        } as React.CSSProperties
      }
      toastOptions={{
        ...toastOptions,
        classNames: {
          toast:
            "nexora-toast rounded-[2px] border border-border bg-popover text-popover-foreground shadow-lg",
          title: "text-[13px] font-medium leading-snug text-popover-foreground",
          description: "text-xs text-muted-foreground leading-relaxed",
          actionButton:
            "!rounded-[2px] !bg-primary !text-primary-foreground !font-medium hover:!opacity-90",
          cancelButton:
            "!rounded-[2px] !border !border-border !bg-card !text-muted-foreground hover:!text-foreground",
          closeButton:
            "!rounded-[2px] !border !border-border !bg-popover !text-muted-foreground hover:!text-foreground hover:!border-foreground",
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
