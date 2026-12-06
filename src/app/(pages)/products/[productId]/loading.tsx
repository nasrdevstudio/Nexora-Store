import React from "react"

export default function ProductDetailLoading() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="border-b border-border bg-card/50 py-4">
        <div className="editorial-container">
          <div className="h-3 w-56 bg-muted animate-pulse" />
        </div>
      </div>

      <div className="editorial-container pt-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 aspect-[4/5] bg-muted animate-pulse" />
        <div className="lg:col-span-5 space-y-6 animate-pulse">
          <div className="h-5 w-40 bg-muted" />
          <div className="h-12 w-full bg-muted" />
          <div className="h-4 w-48 bg-muted" />
          <div className="h-28 w-full bg-muted" />
          <div className="h-12 w-full bg-muted" />
        </div>
      </div>
    </div>
  )
}
