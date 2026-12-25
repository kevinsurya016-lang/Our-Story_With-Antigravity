"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play, X } from "lucide-react";

export interface SlideItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
}

interface HeroSlideshowProps {
  slides: SlideItem[];
}

export default function HeroSlideshow({ slides }: HeroSlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxSlide, setLightboxSlide] = useState<SlideItem | null>(null);

  const total = slides.length;

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || isPaused || lightboxSlide) return;

    const timer = setInterval(() => {
      goToNext();
    }, 5000);

    return () => clearInterval(timer);
  }, [total, isPaused, lightboxSlide, goToNext]);

  if (total === 0) return null;

  const currentSlide = slides[currentIndex];

  return (
    <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
      <div
        className="group relative overflow-hidden rounded-3xl border border-border-soft bg-cream shadow-sm"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Adaptive Aspect Ratio Container */}
        <div className="relative h-[360px] w-full sm:h-[440px] lg:h-[520px]">
          {slides.map((slide, index) => {
            const isActive = index === currentIndex;
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                onClick={() => isActive && setLightboxSlide(slide)}
                className={`absolute inset-0 cursor-pointer transition-opacity duration-700 ease-in-out ${
                  isActive ? "z-10 opacity-100" : "z-0 opacity-0 pointer-events-none"
                }`}
              >
                {/* Blurred ambient backdrop so 9:16 / 1:1 / 16:9 photos all look balanced */}
                <img
                  src={slide.imageUrl}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-2xl"
                />
                <div className="absolute inset-0 bg-foreground/10" />

                {/* Main uncropped photo */}
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  className="relative z-10 mx-auto h-full w-full object-contain p-2 transition-transform duration-700 group-hover:scale-[1.015] sm:p-4"
                />

                {/* Soft gradient overlay for caption readability */}
                <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/65 via-black/25 to-transparent px-6 pt-16 pb-9 text-white sm:px-10">
                  <p className="text-xs font-medium tracking-wider text-white/85 uppercase">
                    {slide.subtitle}
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-medium sm:text-2xl">
                    {slide.title}
                  </h2>
                </div>
              </div>
            );
          })}
        </div>

        {/* Top-right Interactive Controls (Pause/Play + Expand) */}
        <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
          {total > 1 && (
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? "Lanjutkan slideshow" : "Jeda slideshow"}
              className="rounded-full bg-surface/85 p-2 text-foreground shadow-sm backdrop-blur-sm hover:bg-surface hover:shadow-md"
            >
              {isPaused ? (
                <Play className="h-4 w-4" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setLightboxSlide(currentSlide)}
            aria-label="Perbesar foto"
            className="rounded-full bg-surface/85 p-2 text-foreground shadow-sm backdrop-blur-sm hover:bg-surface hover:shadow-md"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        {/* Manual Prev/Next Controls */}
        {total > 1 && (
          <>
            <button
              type="button"
              data-no-lift
              onClick={goToPrev}
              aria-label="Foto sebelumnya"
              className="absolute top-1/2 left-4 z-30 -translate-y-1/2 rounded-full bg-surface/85 p-2.5 text-foreground shadow-sm backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-surface hover:shadow-md"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              data-no-lift
              onClick={goToNext}
              aria-label="Foto berikutnya"
              className="absolute top-1/2 right-4 z-30 -translate-y-1/2 rounded-full bg-surface/85 p-2.5 text-foreground shadow-sm backdrop-blur-sm transition-all duration-300 hover:scale-110 hover:bg-surface hover:shadow-md"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Dot Indicators */}
            <div className="absolute bottom-3.5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Pilih slide ${index + 1}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    index === currentIndex
                      ? "w-6 bg-white"
                      : "w-2 bg-white/55 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Interactive Fullscreen Lightbox */}
      {lightboxSlide && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxSlide(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxSlide(null)}
            aria-label="Tutup tampilan penuh"
            className="absolute top-5 right-5 rounded-full bg-surface/90 p-2.5 text-foreground shadow-md hover:bg-surface"
          >
            <X className="h-5 w-5" />
          </button>

          <img
            src={lightboxSlide.imageUrl}
            alt={lightboxSlide.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-[94vw] rounded-2xl object-contain shadow-2xl"
          />

          <div className="mt-4 text-center text-white">
            <p className="text-xs tracking-wider text-white/75 uppercase">
              {lightboxSlide.subtitle}
            </p>
            <p className="mt-1 font-serif text-lg font-medium">
              {lightboxSlide.title}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
