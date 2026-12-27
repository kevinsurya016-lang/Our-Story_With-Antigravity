"use client";

import { Calendar, Expand, Images, MapPin, Pencil, Trash2 } from "lucide-react";
import { Memory } from "@/types/memory";
import { getMemoryPhotos } from "@/lib/supabase/memories";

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
  const photos = getMemoryPhotos(memory);
  const photoCount = photos.length;
  const isAlbum = photoCount > 1;

  const formattedDate = new Date(memory.event_date).toLocaleDateString(
    "id-ID",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  return (
    <div className="relative mb-6 break-inside-avoid pt-2">
      {/* Stacked glass layers behind card when memory contains multiple photos */}
      {isAlbum && (
        <>
          <div
            aria-hidden="true"
            className="liquid-glass pointer-events-none absolute inset-x-3 top-0 bottom-3 -z-20 rotate-[2deg] rounded-3xl opacity-55 transition-transform duration-500"
          />
          <div
            aria-hidden="true"
            className="liquid-glass pointer-events-none absolute inset-x-1.5 top-1 bottom-1.5 -z-10 -rotate-[1.2deg] rounded-3xl opacity-75 transition-transform duration-500"
          />
        </>
      )}

      <article
        onClick={() => onSelect(memory)}
        className="liquid-glass glass-sheen group relative cursor-pointer overflow-hidden rounded-3xl p-2 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-xl"
      >
        {/* Natural aspect ratio container so 9:16, 1:1, and 16:9 photos never get cropped */}
        <div className="relative overflow-hidden rounded-[1.25rem] bg-cream/60">
          <img
            src={memory.image_url}
            alt={memory.title}
            className="h-auto max-h-[540px] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />

          {/* Subtle interactive hover overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          {/* Multi-photo Album badge */}
          {isAlbum && (
            <span className="liquid-glass-pill absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-foreground">
              <Images className="h-3.5 w-3.5 text-dusty-pink-dark" />
              <span>{photoCount} foto</span>
            </span>
          )}

          <div className="liquid-glass-pill pointer-events-none absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-foreground opacity-0 transition-all duration-300 group-hover:opacity-100">
            <Expand className="h-3 w-3 text-dusty-pink-dark" />
            <span>{isAlbum ? `Buka album (${photoCount})` : "Lihat penuh"}</span>
          </div>

          {isAdmin && (
            <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(memory);
                }}
                aria-label={`Edit ${memory.title}`}
                className="liquid-glass-pill rounded-full p-2 text-foreground hover:text-dusty-pink-dark"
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
                className="liquid-glass-pill rounded-full p-2 text-foreground hover:text-red-600 dark:hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        <div className="px-3 pt-4 pb-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 font-serif text-lg font-semibold text-foreground transition-colors group-hover:text-dusty-pink-dark">
              {memory.title}
            </h3>
            {isAlbum && (
              <span className="shrink-0 rounded-full bg-dusty-pink-light/80 px-2 py-0.5 text-[10px] font-medium text-dusty-pink-dark">
                Album
              </span>
            )}
          </div>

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
            <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-muted">
              {memory.description}
            </p>
          )}
        </div>
      </article>
    </div>
  );
}
