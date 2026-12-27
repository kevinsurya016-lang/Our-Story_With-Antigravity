"use client";

import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Images,
  LayoutGrid,
  MapPin,
  Square,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Memory } from "@/types/memory";
import { getCategoryMeta } from "@/lib/constants";
import { getMemoryPhotos } from "@/lib/supabase/memories";

interface MemoryDetailModalProps {
  memory: Memory | null;
  onClose: () => void;
}

export default function MemoryDetailModal({
  memory,
  onClose,
}: MemoryDetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [viewMode, setViewMode] = useState<"slide" | "grid">("slide");
  const dragStartXRef = useRef<number | null>(null);

  const photos = memory ? getMemoryPhotos(memory) : [];
  const total = photos.length;
  const safeIndex = total > 0 ? Math.min(activeIndex, total - 1) : 0;

  // Reset active photo & view mode when a different memory opens
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setActiveIndex(0);
      setIsZoomed(false);
      setViewMode("slide");
    });
    return () => cancelAnimationFrame(raf);
  }, [memory?.id]);

  // Keyboard navigation
  useEffect(() => {
    if (!memory) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (total > 1 && viewMode === "slide") {
        if (e.key === "ArrowRight") {
          setIsZoomed(false);
          setActiveIndex((prev) => (prev + 1) % total);
        }
        if (e.key === "ArrowLeft") {
          setIsZoomed(false);
          setActiveIndex((prev) => (prev - 1 + total) % total);
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [memory, total, viewMode, onClose]);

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

  const goPrev = () => {
    setIsZoomed(false);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setIsZoomed(false);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (total <= 1 || isZoomed) return;
    dragStartXRef.current = e.clientX;
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null || total <= 1 || isZoomed) return;
    const delta = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    if (delta <= -50) goNext();
    if (delta >= 50) goPrev();
  };

  const activePhotoUrl = photos[safeIndex] ?? memory.image_url;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/62 p-3 backdrop-blur-md sm:p-5"
      onClick={onClose}
    >
      <div
        className="liquid-glass-strong glass-scroll animate-liquid-in relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Floating Action Bar */}
        <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
          {total > 1 && (
            <button
              type="button"
              onClick={() => {
                setIsZoomed(false);
                setViewMode((prev) => (prev === "slide" ? "grid" : "slide"));
              }}
              aria-label={viewMode === "slide" ? "Tampilan grid" : "Tampilan slide"}
              title={viewMode === "slide" ? "Lihat semua sebagai grid" : "Kembali ke slide"}
              className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-foreground"
            >
              {viewMode === "slide" ? (
                <>
                  <LayoutGrid className="h-3.5 w-3.5 text-dusty-pink-dark" />
                  <span className="hidden sm:inline">Semua ({total})</span>
                </>
              ) : (
                <>
                  <Square className="h-3.5 w-3.5 text-dusty-pink-dark" />
                  <span className="hidden sm:inline">Slide</span>
                </>
              )}
            </button>
          )}

          {viewMode === "slide" && (
            <button
              type="button"
              onClick={() => setIsZoomed((prev) => !prev)}
              aria-label={isZoomed ? "Perkecil foto" : "Perbesar foto"}
              className="liquid-glass-pill rounded-full p-2 text-foreground"
            >
              {isZoomed ? (
                <ZoomOut className="h-4 w-4" />
              ) : (
                <ZoomIn className="h-4 w-4" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="liquid-glass-pill rounded-full p-2 text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Album Counter Badge */}
        {total > 1 && viewMode === "slide" && (
          <div className="liquid-glass-pill absolute top-4 left-4 z-30 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-foreground tabular-nums">
            <Images className="h-3.5 w-3.5 text-dusty-pink-dark" />
            <span>
              {safeIndex + 1} / {total}
            </span>
          </div>
        )}

        {/* VIEW 1: Interactive Slide View */}
        {viewMode === "slide" ? (
          <>
            <div
              onClick={() => setIsZoomed((prev) => !prev)}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              className="relative flex min-h-[300px] w-full cursor-zoom-in items-center justify-center overflow-hidden bg-cream/40 select-none sm:min-h-[420px]"
            >
              <img
                src={activePhotoUrl}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl transition-all duration-500"
              />

              <img
                key={activePhotoUrl}
                src={activePhotoUrl}
                alt={`${memory.title} (${safeIndex + 1})`}
                draggable={false}
                className={`animate-liquid-in relative z-10 w-full object-contain transition-transform duration-300 ${
                  isZoomed
                    ? "max-h-[82vh] scale-125 cursor-zoom-out"
                    : "max-h-[64vh] p-2 sm:p-4"
                }`}
              />

              {total > 1 && (
                <>
                  <button
                    type="button"
                    data-no-lift
                    onClick={(e) => {
                      e.stopPropagation();
                      goPrev();
                    }}
                    aria-label="Foto sebelumnya"
                    className="liquid-glass-strong absolute top-1/2 left-3 z-20 -translate-y-1/2 rounded-full p-2.5 text-foreground hover:scale-105 sm:left-4"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    data-no-lift
                    onClick={(e) => {
                      e.stopPropagation();
                      goNext();
                    }}
                    aria-label="Foto berikutnya"
                    className="liquid-glass-strong absolute top-1/2 right-3 z-20 -translate-y-1/2 rounded-full p-2.5 text-foreground hover:scale-105 sm:right-4"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip for Multi-Photo Album */}
            {total > 1 && (
              <div className="border-b border-border-soft/60 bg-cream/35 px-4 py-3 sm:px-6">
                <div className="glass-scroll flex items-center justify-center gap-2.5 overflow-x-auto pb-1">
                  {photos.map((url, idx) => {
                    const active = idx === safeIndex;
                    return (
                      <button
                        key={`${url}-${idx}`}
                        type="button"
                        data-no-lift
                        onClick={() => {
                          setIsZoomed(false);
                          setActiveIndex(idx);
                        }}
                        aria-label={`Pilih foto ${idx + 1}`}
                        className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-300 sm:h-16 sm:w-16 ${
                          active
                            ? "scale-105 border-dusty-pink-dark shadow-md"
                            : "border-transparent opacity-65 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        {idx === 0 && (
                          <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-[9px] font-medium text-white">
                            Cover
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        ) : (
          /* VIEW 2: Full Album Grid View */
          <div className="border-b border-border-soft/60 bg-cream/35 px-5 pt-16 pb-6 sm:px-8">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
              {photos.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setViewMode("slide");
                  }}
                  className="liquid-glass group relative aspect-[4/5] overflow-hidden rounded-2xl p-1 text-left"
                >
                  <img
                    src={url}
                    alt={`${memory.title} ${idx + 1}`}
                    className="h-full w-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="liquid-glass-pill absolute bottom-2.5 left-2.5 rounded-full px-2 py-0.5 text-[10px] font-medium text-foreground">
                    {idx === 0 ? "Cover" : `Foto ${idx + 1}`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Metadata Info */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="liquid-glass-pill inline-block rounded-full px-3 py-1 text-xs font-medium text-dusty-pink-dark">
              {categoryMeta?.label ?? memory.category}
            </span>
            {total > 1 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-dusty-pink-light/80 px-3 py-1 text-xs font-medium text-dusty-pink-dark">
                <Images className="h-3.5 w-3.5" />
                Album &middot; {total} foto
              </span>
            )}
          </div>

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
