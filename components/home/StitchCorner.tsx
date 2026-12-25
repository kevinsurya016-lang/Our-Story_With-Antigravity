"use client";

import { useEffect, useState } from "react";
import { Shuffle, Sparkles } from "lucide-react";
import { STITCH_STICKERS } from "@/lib/constants";

export default function StitchCorner() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setIndex(Math.floor(Math.random() * STITCH_STICKERS.length));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const current = STITCH_STICKERS[index];

  const handleNextStitch = () => {
    setIndex((prev) => (prev + 1) % STITCH_STICKERS.length);
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-border-soft bg-gradient-to-r from-cream/95 via-surface/95 to-dusty-pink-light/85 p-6 shadow-sm backdrop-blur-xs sm:p-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          {/* Stitch Sticker */}
          <div
            onClick={handleNextStitch}
            title="Klik untuk ganti pose Stitch"
            className="group animate-float-gentle relative flex shrink-0 cursor-pointer items-center justify-center"
          >
            <div className="absolute inset-0 rounded-full bg-dusty-pink/25 blur-xl transition-transform duration-500 group-hover:scale-110" />
            <img
              src={current.image}
              alt={current.mood}
              className="relative h-32 w-32 object-contain drop-shadow-md transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2 sm:h-36 sm:w-36"
            />
          </div>

          {/* Quote & Mood */}
          <div className="flex-1 text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-dusty-pink-light px-3 py-1 text-[11px] font-medium text-dusty-pink-dark">
              <Sparkles className="h-3 w-3" />
              {current.mood}
            </span>

            <h3 className="mt-2.5 font-serif text-2xl font-semibold text-foreground">
              {current.title}
            </h3>

            <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">
              &ldquo;{current.quote}&rdquo;
            </p>
          </div>

          {/* Interactive Shuffle Button */}
          <button
            type="button"
            onClick={handleNextStitch}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border-soft bg-surface px-4 py-2.5 text-xs font-medium text-foreground shadow-2xs hover:border-dusty-pink hover:bg-dusty-pink-light hover:shadow-sm"
          >
            <Shuffle className="h-3.5 w-3.5 text-dusty-pink-dark" />
            <span>Random Stitch</span>
          </button>
        </div>
      </div>
    </section>
  );
}
