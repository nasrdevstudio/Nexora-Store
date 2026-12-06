import React from "react"

export default function ProductsLoading() {
  return (
    <main className="min-h-screen bg-background pb-24">
      <div className="border-b border-border bg-card/60 py-14">
        <div className="editorial-container space-y-3 animate-pulse">
          <div className="h-3 w-36 bg-muted" />
          <div className="h-11 w-72 bg-muted" />
          <div className="h-4 w-96 max-w-full bg-muted" />
        </div>
      </div>

      <div className="editorial-container pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="hidden lg:block lg:col-span-3 h-[520px] border border-border bg-card animate-pulse" />
        <div className="lg:col-span-9 space-y-6">
          <div className="h-20 border border-border bg-card animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="border border-border bg-card animate-pulse">
                <div className="aspect-[3/4] bg-muted" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-20 bg-muted" />
                  <div className="h-4 w-4/5 bg-muted" />
                  <div className="h-4 w-24 bg-muted" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
