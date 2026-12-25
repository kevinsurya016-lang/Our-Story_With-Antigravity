import { Heart } from "lucide-react";
import { COUPLE_CONFIG } from "@/lib/constants";

export default function LoveMessageSection() {
  return (
    <section id="love-note" className="px-4 py-16 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-3xl rounded-3xl border border-border-soft bg-surface/92 p-8 text-center shadow-sm backdrop-blur-xs sm:p-12">
        <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-dusty-pink-light text-dusty-pink-dark">
          <Heart className="h-5 w-5 fill-dusty-pink" />
        </div>

        <h2 className="font-serif text-2xl font-semibold text-foreground sm:text-3xl">
          {COUPLE_CONFIG.loveMessageTitle}
        </h2>

        <p className="mt-5 text-sm leading-loose text-muted sm:text-base">
          &ldquo;{COUPLE_CONFIG.loveMessageBody}&rdquo;
        </p>

        <div className="mt-7">
          <p className="font-serif text-sm italic text-muted">
            {COUPLE_CONFIG.loveMessageSignature}
          </p>
          <p className="mt-1 font-serif text-lg font-medium text-dusty-pink-dark">
            {COUPLE_CONFIG.partnerOne} &amp; {COUPLE_CONFIG.partnerTwo}
          </p>
        </div>
      </div>
    </section>
  );
}
