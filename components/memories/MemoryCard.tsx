"use client";

import { Calendar, Expand, MapPin, Pencil, Trash2 } from "lucide-react";
import { Memory } from "@/types/memory";

interface MemoryCardProps {
  memory: Memory;
  isAdmin: boolean;
  onSelect: (memory: Memory) => void;
  onEdit: (memory: Memory) => void;
  onDelete: (memory: Memory) => void;
}

export default function MemoryCard({
  memory,
  isAdmin,
  onSelect,
  onEdit,
  onDelete,
}: MemoryCardProps) {
  const formattedDate = new Date(memory.event_date).toLocaleDateString(
    "id-ID",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  return (
    <article
      onClick={() => onSelect(memory)}
      className="group mb-6 break-inside-avoid cursor-pointer overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-dusty-pink hover:shadow-md"
    >
      {/* Natural aspect ratio container so 9:16, 1:1, and 16:9 photos never get cropped */}
      <div className="relative overflow-hidden bg-cream">
        <img
          src={memory.image_url}
          alt={memory.title}
          className="h-auto max-h-[540px] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        {/* Subtle interactive hover overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-medium text-foreground opacity-0 shadow-xs backdrop-blur-xs transition-all duration-300 group-hover:opacity-100">
          <Expand className="h-3 w-3 text-dusty-pink-dark" />
          <span>Lihat penuh</span>
        </div>

        {isAdmin && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(memory);
              }}
              aria-label={`Edit ${memory.title}`}
              className="rounded-full bg-surface/90 p-2 text-foreground shadow-xs backdrop-blur-xs hover:bg-dusty-pink-light hover:text-dusty-pink-dark"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(memory);
              }}
              aria-label={`Hapus ${memory.title}`}
              className="rounded-full bg-surface/90 p-2 text-foreground shadow-xs backdrop-blur-xs hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/70 dark:hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      <div className="p-5">
        <h3 className="line-clamp-1 font-serif text-lg font-semibold text-foreground transition-colors group-hover:text-dusty-pink-dark">
          {memory.title}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-dusty-pink-dark" />
            {formattedDate}
          </span>
          {memory.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-dusty-pink-dark" />
              <span className="line-clamp-1">{memory.location}</span>
            </span>
          )}
        </div>

        {memory.description && (
          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-muted">
            {memory.description}
          </p>
        )}
      </div>
    </article>
  );
}
