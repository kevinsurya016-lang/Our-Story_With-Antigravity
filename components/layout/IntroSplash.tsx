"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { COUPLE_CONFIG } from "@/lib/constants";

export default function IntroSplash() {
  const [phase, setPhase] = useState<"visible" | "fading" | "done">("visible");

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setPhase("fading");
    }, 1150);

    const doneTimer = setTimeout(() => {
      setPhase("done");
    }, 1750);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      onClick={() => setPhase("fading")}
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-background/95 px-6 backdrop-blur-md transition-all duration-600 ease-out ${
        phase === "fading"
          ? "pointer-events-none scale-[1.02] opacity-0"
          : "opacity-100"
      }`}
    >
      <div className="animate-intro-scale flex flex-col items-center text-center">
        <div className="relative mb-4">
          <div className="absolute inset-0 rounded-full bg-dusty-pink/25 blur-xl" />
          <img
            src="/images/stitch-shy.png"
            alt=""
            className="relative h-24 w-24 object-contain drop-shadow-md"
          />
        </div>

        <p className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          our story<span className="text-dusty-pink-dark">.</span>
        </p>

        <div className="my-3 h-px w-12 bg-dusty-pink/60" />

        <p className="inline-flex items-center gap-1.5 text-xs tracking-widest text-muted uppercase">
          <span>{COUPLE_CONFIG.partnerOne}</span>
          <Heart className="h-3 w-3 fill-dusty-pink text-dusty-pink-dark" />
          <span>{COUPLE_CONFIG.partnerTwo}</span>
        </p>
      </div>
    </div>
  );
}
