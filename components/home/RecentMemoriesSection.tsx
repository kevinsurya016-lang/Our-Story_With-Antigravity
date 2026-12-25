"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Sparkles } from "lucide-react";
import { Memory } from "@/types/memory";
import { getCategoryMeta } from "@/lib/constants";
import MemoryDetailModal from "@/components/memories/MemoryDetailModal";

interface RecentMemoriesSectionProps {
  memories: Memory[];
}

export default function RecentMemoriesSection({
  memories,
}: RecentMemoriesSectionProps) {
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);

  if (memories.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium tracking-widest text-dusty-pink-dark uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Freshly Captured</span>
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
            Recent Moments
          </h2>
          <p className="mt-2 text-sm text-muted">
            Momen terbaru yang baru saja kita simpan di album ini.
          </p>
        </div>

        <Link
          href="/memories/our-pictures"
          className="btn-animate inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-cream px-4 py-2 text-xs font-medium text-foreground hover:border-dusty-pink hover:bg-dusty-pink-light hover:shadow-xs"
        >
          <span>Lihat semua foto</span>
          <ArrowRight className="h-3.5 w-3.5 text-dusty-pink-dark" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {memories.map((memory) => {
          const catMeta = getCategoryMeta(memory.category);
          const formattedDate = new Date(memory.event_date).toLocaleDateString(
            "id-ID",
            {
              day: "numeric",
              month: "short",
              year: "numeric",
            }
          );

          return (
            <article
              key={memory.id}
              onClick={() => setSelectedMemory(memory)}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-dusty-pink hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-cream">
                <img
                  src={memory.image_url}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-xl"
                />
                <img
                  src={memory.image_url}
                  alt={memory.title}
                  className="relative z-10 h-full w-full object-contain p-1.5 transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 z-20 rounded-full bg-surface/90 px-3 py-1 text-[11px] font-medium text-dusty-pink-dark shadow-xs backdrop-blur-xs">
                  {catMeta?.label ?? memory.category}
                </span>
              </div>

              <div className="p-5">
                <h3 className="line-clamp-1 font-serif text-lg font-semibold text-foreground transition-colors group-hover:text-dusty-pink-dark">
                  {memory.title}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-dusty-pink-dark" />
                    {formattedDate}
                  </span>
                  {memory.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-dusty-pink-dark" />
                      <span className="line-clamp-1">{memory.location}</span>
                    </span>
                  )}
                </div>

                {memory.description && (
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted">
                    {memory.description}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <MemoryDetailModal
        memory={selectedMemory}
        onClose={() => setSelectedMemory(null)}
      />
    </section>
  );
}
