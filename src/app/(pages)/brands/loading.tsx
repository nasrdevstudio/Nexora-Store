import React from "react"

export default function BrandsLoading() {
  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="border-b border-border bg-card/60 py-14">
        <div className="editorial-container space-y-3 animate-pulse">
          <div className="h-3 w-36 bg-muted" />
          <div className="h-11 w-64 bg-muted" />
          <div className="h-4 w-80 max-w-full bg-muted" />
        </div>
      </div>
      <div className="editorial-container pt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className="border border-border bg-card animate-pulse">
            <div className="aspect-[4/3] bg-muted" />
            <div className="p-4 space-y-2">
              <div className="h-3 w-16 bg-muted" />
              <div className="h-4 w-32 bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
