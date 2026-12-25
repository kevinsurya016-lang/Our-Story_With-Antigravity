import Link from "next/link";
import {
  ArrowUpRight,
  Camera,
  Compass,
  Film,
  Gamepad2,
  Heart,
} from "lucide-react";
import { COUPLE_HIGHLIGHTS } from "@/lib/constants";

function HighlightIcon({
  name,
}: {
  name: (typeof COUPLE_HIGHLIGHTS)[number]["icon"];
}) {
  switch (name) {
    case "film":
      return <Film className="h-5 w-5" />;
    case "camera":
      return <Camera className="h-5 w-5" />;
    case "compass":
      return <Compass className="h-5 w-5" />;
    case "gamepad":
      return <Gamepad2 className="h-5 w-5" />;
    case "heart":
    default:
      return <Heart className="h-5 w-5" />;
  }
}

export default function LittleRitualsSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8 text-center">
        <p className="text-xs font-medium tracking-widest text-dusty-pink-dark uppercase">
          Things We Cherish
        </p>
        <h2 className="mt-2 font-serif text-3xl font-semibold text-foreground sm:text-4xl">
          Little Moments Together
        </h2>
        <p className="mx-auto mt-2.5 max-w-lg text-sm text-muted">
          Hal-hal sederhana yang selalu berhasil membuat hari biasa terasa
          istimewa.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {COUPLE_HIGHLIGHTS.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            className="btn-animate group flex flex-col justify-between rounded-2xl border border-border-soft bg-surface/95 p-5 shadow-2xs backdrop-blur-xs hover:border-dusty-pink hover:bg-cream/80 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-dusty-pink-light text-dusty-pink-dark transition-colors group-hover:bg-dusty-pink-dark group-hover:text-white dark:group-hover:text-[#0c1320]">
                  <HighlightIcon name={item.icon} />
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-dusty-pink-dark" />
              </div>

              <h3 className="mt-4 font-serif text-lg font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                {item.description}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
