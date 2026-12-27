import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MEMORY_CATEGORIES } from "@/lib/constants";
import { MemoryCategorySlug } from "@/types/memory";

interface CategoryGridProps {
  categoryCovers?: Partial<Record<MemoryCategorySlug, string>>;
  categoryCounts?: Partial<Record<MemoryCategorySlug, number>>;
}

export default function CategoryGrid({
  categoryCovers = {},
  categoryCounts = {},
}: CategoryGridProps) {
  return (
    <section
      id="our-memories"
      className="border-y border-border-soft/50 bg-cream/35 py-14 backdrop-blur-[4px] sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-10 text-center">
          <p className="text-xs font-medium tracking-widest text-dusty-pink-dark uppercase">
            Chapters of Us
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
            Our Little Memories
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-muted">
            Pilih kategori untuk melihat, mengenang, atau menambahkan cerita baru
            dalam perjalanan kita.
          </p>
        </div>

        {/* 5 Category Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {MEMORY_CATEGORIES.map((category) => {
            const coverSrc =
              categoryCovers[category.slug] || category.coverImage;
            const count = categoryCounts[category.slug];

            return (
              <Link
                key={category.slug}
                href={`/memories/${category.slug}`}
                className="liquid-glass glass-sheen group flex flex-col overflow-hidden rounded-3xl p-2 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-cream/60">
                  {categoryCovers[category.slug] && (
                    <img
                      src={coverSrc}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-xl"
                    />
                  )}
                  <img
                    src={coverSrc}
                    alt={category.label}
                    className={`relative z-10 h-full w-full transition-transform duration-700 group-hover:scale-105 ${
                      categoryCovers[category.slug]
                        ? "object-contain p-1.5"
                        : "object-cover"
                    }`}
                  />
                  {typeof count === "number" && (
                    <span className="liquid-glass-pill absolute top-2.5 right-2.5 z-20 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                      {count} {count === 1 ? "memory" : "memories"}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between px-3 pt-4 pb-3">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-foreground transition-colors group-hover:text-dusty-pink-dark">
                      {category.label}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      {category.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-dusty-pink-dark">
                    <span>Open album</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
