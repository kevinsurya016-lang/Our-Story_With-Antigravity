"use client";

import { useState } from "react";
import { Calendar, MapPin, X, ZoomIn, ZoomOut } from "lucide-react";
import { Memory } from "@/types/memory";
import { getCategoryMeta } from "@/lib/constants";

interface MemoryDetailModalProps {
  memory: Memory | null;
  onClose: () => void;
}

export default function MemoryDetailModal({
  memory,
  onClose,
}: MemoryDetailModalProps) {
  const [isZoomed, setIsZoomed] = useState(false);

  if (!memory) return null;

  const categoryMeta = getCategoryMeta(memory.category);
  const formattedDate = new Date(memory.event_date).toLocaleDateString(
    "id-ID",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-border-soft bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsZoomed((prev) => !prev)}
            aria-label={isZoomed ? "Perkecil foto" : "Perbesar foto"}
            className="rounded-full bg-surface/90 p-2 text-foreground shadow-sm backdrop-blur-xs hover:bg-cream"
          >
            {isZoomed ? (
              <ZoomOut className="h-4 w-4" />
            ) : (
              <ZoomIn className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="rounded-full bg-surface/90 p-2 text-foreground shadow-sm backdrop-blur-xs hover:bg-cream"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Adaptive uncropped image container */}
        <div
          onClick={() => setIsZoomed((prev) => !prev)}
          className="relative flex min-h-[280px] w-full cursor-zoom-in items-center justify-center overflow-hidden bg-cream sm:min-h-[360px]"
        >
          <img
            src={memory.image_url}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
          />

          <img
            src={memory.image_url}
            alt={memory.title}
            className={`relative z-10 w-full object-contain transition-transform duration-300 ${
              isZoomed
                ? "max-h-[82vh] scale-125 cursor-zoom-out"
                : "max-h-[65vh] p-2 sm:p-4"
            }`}
          />
        </div>

        <div className="p-6 sm:p-8">
          <span className="inline-block rounded-full bg-dusty-pink-light px-3 py-1 text-xs font-medium text-dusty-pink-dark">
            {categoryMeta?.label ?? memory.category}
          </span>

          <h2 className="mt-3 font-serif text-2xl font-semibold text-foreground sm:text-3xl">
            {memory.title}
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-dusty-pink-dark" />
              {formattedDate}
            </span>
            {memory.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-dusty-pink-dark" />
                {memory.location}
              </span>
            )}
          </div>

          {memory.description && (
            <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-foreground/85">
              {memory.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
