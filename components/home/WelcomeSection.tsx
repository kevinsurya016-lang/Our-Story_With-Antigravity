import Link from "next/link";
import { ArrowDown, BookHeart, Heart, Images, Sparkles } from "lucide-react";
import { COUPLE_CONFIG, MEMORY_CATEGORIES } from "@/lib/constants";

interface WelcomeSectionProps {
  totalMemories?: number;
}

export default function WelcomeSection({
  totalMemories = 0,
}: WelcomeSectionProps) {
  return (
    <section className="relative overflow-hidden px-4 pt-12 pb-10 text-center sm:px-6 lg:pt-16 lg:pb-12">
      {/* Soft ambient blue glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-dusty-pink-light/90 blur-3xl sm:h-96 sm:w-[34rem]"
      />
      <div
        aria-hidden="true"
        className="animate-float-gentle pointer-events-none absolute top-14 right-[6%] -z-10 hidden lg:block"
      >
        <img
          src="/images/stitch-sit.png"
          alt=""
          className="h-28 w-28 rotate-6 object-contain drop-shadow-md"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-0 -z-10 hidden lg:block"
      >
        <img
          src="/images/stitch-peek.png"
          alt=""
          className="h-32 w-auto object-contain drop-shadow-md"
        />
      </div>

      <div className="animate-fade-in-up mx-auto max-w-3xl">
        <div className="liquid-glass-pill mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide text-dusty-pink-dark uppercase">
          <Heart className="h-3.5 w-3.5 fill-dusty-pink text-dusty-pink-dark" />
          <span>Digital Memory Album</span>
        </div>

        <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          {COUPLE_CONFIG.partnerOne}{" "}
          <span className="font-normal italic text-dusty-pink-dark">&amp;</span>{" "}
          {COUPLE_CONFIG.partnerTwo}
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          {COUPLE_CONFIG.welcomeTagline}
        </p>

        {/* Action Buttons */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="#our-memories"
            className="btn-animate liquid-glass-btn-primary glass-sheen relative inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-medium text-white dark:text-[#0c1320] sm:text-sm"
          >
            <span>Explore Memories</span>
            <ArrowDown className="h-4 w-4" />
          </Link>

          <Link
            href="#love-note"
            className="btn-animate liquid-glass-pill glass-sheen relative inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-medium text-foreground sm:text-sm"
          >
            <BookHeart className="h-4 w-4 text-dusty-pink-dark" />
            <span>A Little Note</span>
          </Link>
        </div>

        {/* Mini Stats Strip */}
        <div className="liquid-glass glass-sheen mx-auto mt-9 grid max-w-xl grid-cols-3 gap-3 rounded-3xl p-3 sm:gap-4 sm:p-4">
          <div className="liquid-glass-pill flex flex-col items-center justify-center rounded-2xl px-2 py-2.5">
            <div className="flex items-center gap-1.5 text-dusty-pink-dark">
              <Images className="h-4 w-4" />
              <span className="font-serif text-lg font-semibold text-foreground sm:text-xl">
                {totalMemories}
              </span>
            </div>
            <span className="mt-0.5 text-[11px] text-muted sm:text-xs">
              Saved Memories
            </span>
          </div>

          <div className="liquid-glass-pill flex flex-col items-center justify-center rounded-2xl px-2 py-2.5">
            <div className="flex items-center gap-1.5 text-dusty-pink-dark">
              <Sparkles className="h-4 w-4" />
              <span className="font-serif text-lg font-semibold text-foreground sm:text-xl">
                {MEMORY_CATEGORIES.length}
              </span>
            </div>
            <span className="mt-0.5 text-[11px] text-muted sm:text-xs">
              Story Chapters
            </span>
          </div>

          <div className="liquid-glass-pill flex flex-col items-center justify-center rounded-2xl px-2 py-2.5">
            <div className="flex items-center gap-1.5 text-dusty-pink-dark">
              <Heart className="h-4 w-4 fill-dusty-pink" />
              <span className="font-serif text-lg font-semibold text-foreground sm:text-xl">
                &infin;
              </span>
            </div>
            <span className="mt-0.5 text-[11px] text-muted sm:text-xs">
              {COUPLE_CONFIG.sinceLabel}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
