import React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"
import { allCategoriesI } from "@/interfaces/allcategories"
import { Reveal } from "@/components/motion/Reveal"
import { localizePath, pickPluralForm, translateCategoryName } from "@/i18n/config"
import { getServerTranslations } from "@/i18n/server"

interface EditorialDepartmentsProps {
  categories: allCategoriesI[]
  categoryCounts: Record<string, number>
}

export async function EditorialDepartments({
  categories,
  categoryCounts,
}: EditorialDepartmentsProps) {
  const { locale, dict } = await getServerTranslations()
  const activeCategories = categories.filter((c) => (categoryCounts[c._id] || 0) > 0)
  const additionalCategories = categories.filter((c) => (categoryCounts[c._id] || 0) === 0)

  const primaryList =
    activeCategories.length >= 3 ? activeCategories.slice(0, 3) : categories.slice(0, 3)
  const lead = primaryList[0]
  const second = primaryList[1]
  const third = primaryList[2]

  const countLabel = (count: number) =>
    pickPluralForm(count, dict.common.piecesSingular, dict.common.piecesPlural, locale)

  return (
    <section className="py-20 sm:py-24 border-b border-border bg-background">
      <div className="editorial-container space-y-12">
        {/* Section Header */}
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-border pb-6">
            <div className="space-y-2 text-start">
              <p className="type-eyebrow text-brass">{dict.home.departmentsEyebrow}</p>
              <h2 className="type-h2 tracking-tight text-foreground">
                {dict.home.departmentsTitle}
              </h2>
            </div>

            <Link
              href={localizePath("/categories", locale)}
              className="editorial-link type-label text-foreground hover:text-brass transition-colors gap-2 self-start sm:self-auto"
            >
              <span>
                {locale === "ar"
                  ? `${dict.home.brandsExploreAllPrefix} ${categories.length} ${pickPluralForm(
                      categories.length,
                      dict.categories.departmentCardLabel,
                      dict.categories.departmentsSuffix,
                      locale
                    )}`
                  : `${dict.common.all} ${categories.length} ${dict.home.departmentsAllLink}`}
              </span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </Reveal>

        {/* Asymmetric 12-Col Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Lead Tall Feature (6 cols) */}
          {lead && (
            <Reveal className="lg:col-span-6" delay={60}>
              <Link
                href={localizePath(`/categories/${lead._id}`, locale)}
                className="group relative block h-[420px] sm:h-[520px] lg:h-[600px] border border-border overflow-hidden bg-plinth"
              >
                <Image
                  src={lead.image}
                  alt={translateCategoryName(lead.name, locale)}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-top group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />

                <div className="absolute inset-x-6 bottom-6 sm:inset-x-8 sm:bottom-8 flex items-end justify-between gap-4 text-white">
                  <div className="space-y-1.5 text-start">
                    <span className="type-eyebrow text-[#E5C79B] block">
                      {categoryCounts[lead._id] || 0}{" "}
                      {countLabel(categoryCounts[lead._id] || 0)}
                    </span>
                    <h3 className="type-h2 tracking-tight text-white">
                      {translateCategoryName(lead.name, locale)}
                    </h3>
                    <p className="type-secondary text-neutral-300 max-w-xs">
                      {dict.home.departmentsLeadCaption}
                    </p>
                  </div>
                  <span className="w-10 h-10 border border-white/40 bg-black/30 backdrop-blur-sm flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors shrink-0">
                    <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100" />
                  </span>
                </div>
              </Link>
            </Reveal>
          )}

          {/* Right Column Stack (6 cols) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {second && (
              <Reveal delay={120}>
                <Link
                  href={localizePath(`/categories/${second._id}`, locale)}
                  className="group relative block h-[320px] sm:h-[340px] border border-border overflow-hidden bg-plinth"
                >
                  <Image
                    src={second.image}
                    alt={translateCategoryName(second.name, locale)}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover object-top group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                  <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 text-white">
                    <div className="text-start">
                      <span className="type-eyebrow text-[#E5C79B] block">
                        {categoryCounts[second._id] || 0}{" "}
                        {countLabel(categoryCounts[second._id] || 0)}
                      </span>
                      <h3 className="type-h3 mt-0.5 text-white">
                        {translateCategoryName(second.name, locale)}
                      </h3>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0 rtl:-scale-x-100" />
                  </div>
                </Link>
              </Reveal>
            )}

            {third && (
              <Reveal delay={180}>
                <Link
                  href={localizePath(`/categories/${third._id}`, locale)}
                  className="group relative block h-[320px] sm:h-[340px] border border-border overflow-hidden bg-plinth"
                >
                  <Image
                    src={third.image}
                    alt={translateCategoryName(third.name, locale)}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                  <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 text-white">
                    <div className="text-start">
                      <span className="type-eyebrow text-[#E5C79B] block">
                        {categoryCounts[third._id] || 0}{" "}
                        {countLabel(categoryCounts[third._id] || 0)}
                      </span>
                      <h3 className="type-h3 mt-0.5 text-white">
                        {translateCategoryName(third.name, locale)}
                      </h3>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-white/80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0 rtl:-scale-x-100" />
                  </div>
                </Link>
              </Reveal>
            )}

            {/* Architectural Index Card for Additional Departments */}
            <Reveal className="sm:col-span-2" delay={240}>
              <div className="h-full min-h-[236px] border border-border bg-[#141311] text-[#FAF8F4] p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1 text-start">
                    <p className="type-eyebrow text-[#C9A472]">
                      {dict.home.departmentsMoreEyebrow}
                    </p>
                    <h3 className="type-h3 text-[#FAF8F4]">
                      {dict.home.departmentsMoreTitle}
                    </h3>
                  </div>
                  <Link
                    href={localizePath("/categories", locale)}
                    className="type-label text-[#FAF8F4]/85 hover:text-[#C9A472] transition-colors inline-flex items-center gap-1.5 shrink-0"
                  >
                    <span>{dict.home.departmentsDirectoryLink}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {additionalCategories.slice(0, 7).map((cat) => (
                    <Link
                      key={cat._id}
                      href={localizePath(`/categories/${cat._id}`, locale)}
                      className="px-3 py-2.5 border border-white/15 bg-white/[0.03] hover:border-[#C9A472] hover:text-[#C9A472] text-xs transition-colors truncate text-center"
                    >
                      {translateCategoryName(cat.name, locale)}
                    </Link>
                  ))}
                  <Link
                    href={localizePath("/categories", locale)}
                    className="px-3 py-2.5 border border-[#C9A472]/50 bg-[#C9A472]/10 text-[#C9A472] hover:bg-[#C9A472] hover:text-[#141311] text-xs font-medium transition-colors text-center inline-flex items-center justify-center gap-1"
                  >
                    <span>{dict.home.departmentsExploreAll}</span>
                    <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
