"use client"

import { useEffect, useState } from "react"
import { ArrowUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useLanguage } from "@/provider/language-provider"

export function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false)
  const { dict } = useLanguage()

  useEffect(() => {
    const toggleVisibility = () => {
      setIsVisible(window.scrollY > 360)
    }
    toggleVisibility()
    window.addEventListener("scroll", toggleVisibility, { passive: true })
    return () => window.removeEventListener("scroll", toggleVisibility)
  }, [])

  const scrollToTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({
      top: 0,
      behavior: reduced ? "auto" : "smooth",
    })
  }

  return (
    <div
      className={`hidden md:block fixed bottom-6 end-6 z-40 transition-opacity duration-300 ${
        isVisible ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <Button
        type="button"
        size="icon"
        onClick={scrollToTop}
        className="cursor-pointer rounded-[2px] border border-border bg-card/95 backdrop-blur-md text-foreground hover:bg-foreground hover:text-background shadow-lg size-10 transition-colors"
        aria-label={dict.nav.scrollToTopAria}
      >
        <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
      </Button>
    </div>
  )
}
