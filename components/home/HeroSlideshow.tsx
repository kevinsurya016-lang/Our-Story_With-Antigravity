"use client";

import {
  PointerEvent as ReactPointerEvent,
  MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Images,
  Maximize2,
  Pause,
  Play,
  X,
} from "lucide-react";

export interface SlideItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  photoCount?: number;
}

interface HeroSlideshowProps {
  slides: SlideItem[];
}

function getCircularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export default function HeroSlideshow({ slides }: HeroSlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [scrollShift, setScrollShift] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const sectionRef = useRef<HTMLElement | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  const total = slides.length;

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Autoplay every 5s unless paused, dragging, or lightbox is open
  useEffect(() => {
    if (total <= 1 || isPaused || isDragging || lightboxIndex !== null) return;
    const timer = setInterval(goToNext, 5000);
    return () => clearInterval(timer);
  }, [total, isPaused, isDragging, lightboxIndex, goToNext]);

  // Smooth scroll-linked parallax shift
  useEffect(() => {
    let rafId = 0;
    const handleScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const viewportH = window.innerHeight || 800;
        const progress = (rect.top + rect.height / 2 - viewportH / 2) / viewportH;
        const clamped = Math.max(-1, Math.min(1, progress));
        setScrollShift(clamped * 28);
      });
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Keyboard controls for lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % total));
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + total) % total
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIndex, total]);

  if (total === 0) return null;

  const activeSlide = slides[currentIndex];
  const activeLightboxSlide =
    lightboxIndex !== null ? slides[lightboxIndex] : null;

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (total <= 1) return;
    dragStartXRef.current = e.clientX;
    didDragRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const delta = e.clientX - dragStartXRef.current;
    if (Math.abs(delta) > 8) didDragRef.current = true;
    setDragOffset(delta);
  };

  const finishDrag = () => {
    if (dragStartXRef.current === null) return;
    const threshold = 55;
    if (dragOffset <= -threshold) {
      goToNext();
    } else if (dragOffset >= threshold) {
      goToPrev();
    }
    dragStartXRef.current = null;
    setDragOffset(0);
    setIsDragging(false);
  };

  const handleCardMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 9,
      ry: (px - 0.5) * 11,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  return (
    <section
      ref={sectionRef}
      className="relative mx-auto max-w-6xl overflow-hidden px-4 pt-2 pb-16 sm:px-6 lg:px-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        resetTilt();
      }}
    >
      {/* Subtle ambient glow matched to active slide */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full opacity-35 blur-3xl transition-all duration-700 sm:h-[460px] sm:w-[680px]"
      >
        <img
          src={activeSlide.imageUrl}
          alt=""
          className="h-full w-full scale-125 object-cover"
        />
      </div>

      {/* 3D Interactive Coverflow Stage */}
      <div
        className="relative mx-auto flex h-[390px] w-full select-none items-center justify-center touch-pan-y sm:h-[460px] lg:h-[510px]"
        style={{
          perspective: "1400px",
          transform: `translate3d(0, ${scrollShift}px, 0)`,
          transition: isDragging ? "none" : "transform 0.25s ease-out",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={finishDrag}
      >
        {slides.map((slide, index) => {
          const offset = getCircularOffset(index, currentIndex, total);
          const abs = Math.abs(offset);
          const isActive = offset === 0;

          if (abs > 2) return null;

          // Compute crisp 3D Coverflow transforms
          const dragNorm = isDragging ? Math.max(-120, Math.min(120, dragOffset)) : 0;
          const xBase = offset * 58; // percentage offset
          const scale = isActive ? 1 : abs === 1 ? 0.83 : 0.67;
          const rotateY = isActive
            ? tilt.ry + dragNorm * -0.06
            : offset < 0
            ? 24
            : -24;
          const rotateX = isActive ? tilt.rx : 0;
          const opacity = isActive ? 1 : abs === 1 ? 0.72 : 0.34;
          const zIndex = 30 - abs * 10;
          const blurPx = isActive ? 0 : abs === 1 ? 1.2 : 3;

          return (
            <div
              key={slide.id}
              onClick={() => {
                if (didDragRef.current) return;
                if (isActive) {
                  setLightboxIndex(index);
                } else {
                  setCurrentIndex(index);
                }
              }}
              onMouseMove={isActive ? handleCardMouseMove : undefined}
              onMouseLeave={isActive ? resetTilt : undefined}
              style={{
                zIndex,
                opacity,
                filter: blurPx > 0 ? `blur(${blurPx}px)` : "none",
                transform: `translate3d(calc(${xBase}% + ${
                  isActive ? dragNorm : dragNorm * 0.45
                }px), ${abs * 14}px, ${-abs * 120}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) scale(${scale})`,
                transition: isDragging
                  ? "opacity 0.2s ease"
                  : "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease, filter 0.6s ease",
                transformStyle: "preserve-3d",
              }}
              className={`absolute flex h-[350px] w-[250px] cursor-pointer flex-col overflow-hidden rounded-[2rem] p-2 sm:h-[420px] sm:w-[305px] lg:h-[465px] lg:w-[340px] ${
                isActive ? "liquid-glass-strong shadow-2xl" : "liquid-glass"
              } ${abs === 2 ? "hidden md:flex" : "flex"}`}
            >
              {/* Photo Container (fills card beautifully for 9:16 & adapts with soft blur for wide photos) */}
              <div className="relative h-full w-full overflow-hidden rounded-[1.5rem] bg-cream/60">
                {/* Soft inner ambient background for non-portrait photos */}
                <img
                  src={slide.imageUrl}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-55 blur-xl"
                />
                <img
                  src={slide.imageUrl}
                  alt={slide.title}
                  draggable={false}
                  className={`pointer-events-none relative z-10 h-full w-full object-cover transition-transform duration-700 ${
                    isActive ? "hover:scale-[1.03]" : ""
                  }`}
                />

                {/* Cursor-reactive Liquid Glass specular reflection on active card */}
                {isActive && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 opacity-70 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 38%, transparent 65%)`,
                    }}
                  />
                )}

                {/* Multi-photo badge */}
                {slide.photoCount && slide.photoCount > 1 && (
                  <span className="liquid-glass-pill absolute top-3 left-3 z-30 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-foreground">
                    <Images className="h-3 w-3 text-dusty-pink-dark" />
                    {slide.photoCount} foto
                  </span>
                )}

                {/* Expand badge on active card */}
                {isActive && (
                  <button
                    type="button"
                    data-no-lift
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxIndex(index);
                    }}
                    aria-label="Perbesar foto"
                    className="liquid-glass-pill absolute top-3 right-3 z-30 rounded-full p-2 text-foreground hover:scale-105"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                )}

                {/* Caption glass gradient */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pt-16 pb-4 text-white sm:px-5 sm:pb-5">
                  <p className="text-[10px] font-medium tracking-widest text-white/85 uppercase sm:text-[11px]">
                    {slide.subtitle}
                  </p>
                  <h2 className="mt-0.5 line-clamp-1 font-serif text-lg font-medium sm:text-xl">
                    {slide.title}
                  </h2>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Liquid Glass Control Dock */}
      <div className="mt-4 flex flex-col items-center gap-2.5">
        <div className="liquid-glass-strong inline-flex flex-wrap items-center justify-center gap-2 rounded-full px-3 py-2 sm:gap-3 sm:px-4">
          {total > 1 && (
            <button
              type="button"
              onClick={goToPrev}
              aria-label="Foto sebelumnya"
              className="liquid-glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}

          {total > 1 && (
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={isPaused ? "Lanjutkan slideshow" : "Jeda slideshow"}
              className="liquid-glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-dusty-pink-dark"
            >
              {isPaused ? (
                <Play className="h-3.5 w-3.5" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>
          )}

          {/* Dot Indicators + Animated Autoplay Progress */}
          <div className="flex items-center gap-1.5 px-1">
            {slides.map((slide, index) => {
              const active = index === currentIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  data-no-lift
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Pilih slide ${index + 1}`}
                  className={`relative h-2 overflow-hidden rounded-full transition-all duration-300 ${
                    active
                      ? "w-8 bg-dusty-pink/30"
                      : "w-2 bg-dusty-pink/40 hover:bg-dusty-pink/70"
                  }`}
                >
                  {active && (
                    <span
                      key={`${currentIndex}-${isPaused ? "p" : "r"}`}
                      className={`absolute inset-0 rounded-full bg-dusty-pink-dark ${
                        isPaused || isDragging || lightboxIndex !== null
                          ? "w-full"
                          : "animate-progress-fill"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <span className="min-w-[2.4rem] text-center text-[11px] font-medium text-muted tabular-nums">
            {currentIndex + 1} / {total}
          </span>

          {total > 1 && (
            <button
              type="button"
              onClick={goToNext}
              aria-label="Foto berikutnya"
              className="liquid-glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="text-[11px] text-muted/85">
          Geser kartu, klik foto samping, atau klik foto utama untuk layar penuh
        </p>
      </div>

      {/* Interactive Fullscreen Liquid Glass Lightbox */}
      {activeLightboxSlide && (
        <div
          className="animate-fade-in fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/82 p-4 backdrop-blur-md"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Tutup tampilan penuh"
            className="liquid-glass-strong absolute top-5 right-5 z-20 rounded-full p-2.5 text-foreground"
          >
            <X className="h-5 w-5" />
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                data-no-lift
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) =>
                    prev === null ? null : (prev - 1 + total) % total
                  );
                }}
                aria-label="Foto sebelumnya"
                className="liquid-glass-strong absolute top-1/2 left-4 z-20 -translate-y-1/2 rounded-full p-2.5 text-foreground hover:scale-105 sm:left-6"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                data-no-lift
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) =>
                    prev === null ? null : (prev + 1) % total
                  );
                }}
                aria-label="Foto berikutnya"
                className="liquid-glass-strong absolute top-1/2 right-4 z-20 -translate-y-1/2 rounded-full p-2.5 text-foreground hover:scale-105 sm:right-6"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <img
            key={activeLightboxSlide.id}
            src={activeLightboxSlide.imageUrl}
            alt={activeLightboxSlide.title}
            onClick={(e) => e.stopPropagation()}
            className="animate-liquid-in max-h-[76vh] max-w-[92vw] rounded-3xl border border-white/25 object-contain shadow-2xl"
          />

          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-4 flex flex-col items-center gap-3 text-center text-white"
          >
            <div>
              <p className="text-xs tracking-wider text-white/75 uppercase">
                {activeLightboxSlide.subtitle}
              </p>
              <p className="mt-0.5 font-serif text-lg font-medium">
                {activeLightboxSlide.title}
              </p>
            </div>

            {total > 1 && (
              <div className="glass-scroll flex max-w-[90vw] items-center gap-2 overflow-x-auto px-2 py-1">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    data-no-lift
                    onClick={() => setLightboxIndex(idx)}
                    className={`h-11 w-11 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                      idx === lightboxIndex
                        ? "scale-105 border-white shadow-md"
                        : "border-white/25 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={s.imageUrl}
                      alt={s.title}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
