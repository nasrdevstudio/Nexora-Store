import React from "react"
import { Reveal } from "@/components/motion/Reveal"
import { getServerTranslations } from "@/i18n/server"

export async function BrandStandardsSection() {
  const { dict } = await getServerTranslations()

  return (
    <section className="py-20 sm:py-24 border-b border-border bg-background">
      <div className="editorial-container space-y-14">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-border pb-10">
            <div className="lg:col-span-7 space-y-3 text-start">
              <p className="type-eyebrow text-brass">{dict.home.standardsEyebrow}</p>
              <h2 className="type-h2 tracking-tight text-foreground">
                {dict.home.standardsTitle}
              </h2>
            </div>
            <div className="lg:col-span-5 text-start">
              <p className="type-body text-muted-foreground">
                {dict.home.standardsSubtitle}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border">
          {dict.home.standardsItems.map((item, idx) => (
            <Reveal key={item.index} delay={idx * 60}>
              <div className="h-full bg-card p-7 sm:p-8 flex flex-col justify-start gap-6 text-start">
                <span
                  dir="ltr"
                  className="text-xs font-mono text-brass tabular-nums inline-block"
                >
                  {item.index}
                </span>
                <div className="space-y-2.5">
                  <h3 className="type-h3 text-foreground">{item.title}</h3>
                  <p className="type-secondary text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
