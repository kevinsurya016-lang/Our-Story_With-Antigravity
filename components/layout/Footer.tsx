import Link from "next/link";
import { Heart } from "lucide-react";
import { COUPLE_CONFIG, MEMORY_CATEGORIES } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="mt-auto px-3 pt-4 pb-6 sm:px-6 lg:px-8">
      <div className="liquid-glass mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 rounded-3xl px-6 py-8 text-center md:flex-row md:text-left sm:px-8">
        <div>
          <Link
            href="/"
            className="font-serif text-xl font-semibold text-foreground transition-opacity hover:opacity-80"
          >
            our story<span className="text-dusty-pink-dark">.</span>
          </Link>
          <p className="mt-1 text-xs text-muted">
            A quiet place for all our favorite days.
          </p>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted">
          <Link href="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          {MEMORY_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/memories/${cat.slug}`}
              className="transition-colors hover:text-foreground"
            >
              {cat.label}
            </Link>
          ))}
        </nav>

        <p className="inline-flex items-center gap-1.5 text-sm text-muted">
          <span>Made with love</span>
          <Heart className="h-4 w-4 fill-dusty-pink text-dusty-pink-dark" />
          <span>
            &middot; {COUPLE_CONFIG.partnerOne} &amp; {COUPLE_CONFIG.partnerTwo}
          </span>
        </p>
      </div>
    </footer>
  );
}
