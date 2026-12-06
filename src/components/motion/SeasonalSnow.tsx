"use client"

import React, { useEffect, useRef, useState } from "react"
import { useTheme } from "next-themes"
import { SEASONAL_EFFECTS } from "@/config/seasonal"

interface Snowflake {
  x: number
  y: number
  radius: number
  speedY: number
  opacity: number
  phase: number
  swaySpeed: number
  swayAmplitude: number
  tintIndex: number
}

const MOBILE_BREAKPOINT = 768
const MOBILE_PARTICLES = 28
const DESKTOP_PARTICLES = 44
const START_DELAY_MS = 1200
const MAX_DPR = 1.5
const FRAME_MS = 1000 / 60

// Refined palettes tuned for NEXORA's Obsidian Dark & Warm Alabaster Light themes
const DARK_THEME_TINTS: readonly string[] = [
  "248, 250, 252", // soft snow white
  "226, 238, 252", // pale ice blue
  "241, 245, 249", // cool frost
]

const LIGHT_THEME_TINTS: readonly string[] = [
  "148, 163, 184", // soft slate blue
  "125, 148, 178", // pale winter blue
  "164, 181, 201", // frosted mist
]

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function createFlake(width: number, height: number, scatterY: boolean): Snowflake {
  return {
    x: Math.random() * width,
    y: scatterY ? Math.random() * height : -randomBetween(4, 24),
    radius: randomBetween(0.8, 2.3),
    speedY: randomBetween(0.25, 0.7),
    opacity: randomBetween(0.16, 0.44),
    phase: Math.random() * Math.PI * 2,
    swaySpeed: randomBetween(0.008, 0.02),
    swayAmplitude: randomBetween(0.12, 0.32),
    tintIndex: Math.floor(Math.random() * 3),
  }
}

export function SeasonalSnow() {
  const { resolvedTheme } = useTheme()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDarkRef = useRef<boolean>(false)
  const [active, setActive] = useState(false)
  const [visible, setVisible] = useState(false)

  // Keep theme tint ref in sync without restarting the animation loop
  useEffect(() => {
    if (typeof document === "undefined") return
    isDarkRef.current =
      resolvedTheme === "dark" ||
      (resolvedTheme === undefined &&
        document.documentElement.classList.contains("dark"))
  }, [resolvedTheme])

  // Defer activation until after FCP/LCP/TBT settle, and listen to prefers-reduced-motion live
  useEffect(() => {
    if (!SEASONAL_EFFECTS.snow || typeof window === "undefined") return

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)")
    let startTimer: number | null = null

    const scheduleStart = () => {
      if (startTimer !== null) {
        window.clearTimeout(startTimer)
        startTimer = null
      }
      if (mql.matches) {
        setVisible(false)
        setActive(false)
        return
      }
      startTimer = window.setTimeout(() => {
        if (!mql.matches) {
          setActive(true)
        }
      }, START_DELAY_MS)
    }

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        if (startTimer !== null) {
          window.clearTimeout(startTimer)
          startTimer = null
        }
        setVisible(false)
        setActive(false)
      } else {
        setActive(true)
      }
    }

    scheduleStart()

    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", handleMotionChange)
    } else {
      mql.addListener(handleMotionChange)
    }

    return () => {
      if (startTimer !== null) {
        window.clearTimeout(startTimer)
      }
      if (typeof mql.removeEventListener === "function") {
        mql.removeEventListener("change", handleMotionChange)
      } else {
        mql.removeListener(handleMotionChange)
      }
    }
  }, [])

  // Run canvas particle loop only when active
  useEffect(() => {
    if (!SEASONAL_EFFECTS.snow || !active || typeof window === "undefined") {
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    isDarkRef.current =
      document.documentElement.classList.contains("dark") ||
      resolvedTheme === "dark"

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    let rafId: number | null = null
    let lastTimestamp = 0
    let resizeTimer: number | null = null

    const getTargetCount = (viewportWidth: number) =>
      viewportWidth < MOBILE_BREAKPOINT ? MOBILE_PARTICLES : DESKTOP_PARTICLES

    const configureCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    configureCanvas()

    const flakes: Snowflake[] = Array.from({ length: getTargetCount(width) }, () =>
      createFlake(width, height, true)
    )

    const syncFlakeCount = () => {
      const target = getTargetCount(width)
      while (flakes.length < target) {
        flakes.push(createFlake(width, height, true))
      }
      if (flakes.length > target) {
        flakes.length = target
      }
      for (const flake of flakes) {
        if (flake.x > width) flake.x = Math.random() * width
        if (flake.y > height) flake.y = Math.random() * height
      }
    }

    const renderFrame = (timestamp: number) => {
      if (document.hidden) {
        rafId = null
        return
      }

      const elapsed =
        lastTimestamp === 0 ? FRAME_MS : Math.min(timestamp - lastTimestamp, 50)
      const step = elapsed / FRAME_MS
      lastTimestamp = timestamp

      ctx.clearRect(0, 0, width, height)

      const palette = isDarkRef.current ? DARK_THEME_TINTS : LIGHT_THEME_TINTS

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i]
        flake.phase += flake.swaySpeed * step
        flake.y += flake.speedY * step
        flake.x += Math.sin(flake.phase) * flake.swayAmplitude * step

        if (flake.y - flake.radius > height) {
          flake.y = -flake.radius - randomBetween(2, 12)
          flake.x = Math.random() * width
        }
        if (flake.x > width + flake.radius) {
          flake.x = -flake.radius
        } else if (flake.x < -flake.radius) {
          flake.x = width + flake.radius
        }

        const rgb = palette[flake.tintIndex % palette.length]
        ctx.fillStyle = `rgba(${rgb}, ${flake.opacity})`
        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = window.requestAnimationFrame(renderFrame)
    }

    const startLoop = () => {
      if (rafId !== null || document.hidden) return
      lastTimestamp = 0
      rafId = window.requestAnimationFrame(renderFrame)
    }

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop()
      } else {
        startLoop()
      }
    }

    const handleResize = () => {
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer)
      }
      resizeTimer = window.setTimeout(() => {
        configureCanvas()
        syncFlakeCount()
      }, 150)
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    window.addEventListener("resize", handleResize, { passive: true })

    startLoop()
    // Fade in gently on next frame after canvas buffer is ready
    const fadeRaf = window.requestAnimationFrame(() => setVisible(true))

    return () => {
      window.cancelAnimationFrame(fadeRaf)
      stopLoop()
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer)
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      window.removeEventListener("resize", handleResize)
      ctx.clearRect(0, 0, width, height)
    }
    // resolvedTheme is synced via isDarkRef so theme toggles never reset particle positions
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  if (!SEASONAL_EFFECTS.snow || !active) {
    return null
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 z-30 h-full w-full pointer-events-none transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    />
  )
}
