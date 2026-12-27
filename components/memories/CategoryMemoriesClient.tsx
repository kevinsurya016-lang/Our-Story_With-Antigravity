"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Heart,
  Images,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { fetchMemoriesWithImages } from "@/lib/supabase/memories";
import { CategoryMeta, Memory } from "@/types/memory";
import MemoryCard from "./MemoryCard";
import MemoryFormModal from "./MemoryFormModal";
import MemoryDetailModal from "./MemoryDetailModal";
import DeleteConfirmModal from "./DeleteConfirmModal";

interface CategoryMemoriesClientProps {
  categoryMeta: CategoryMeta;
}

export default function CategoryMemoriesClient({
  categoryMeta,
}: CategoryMemoriesClientProps) {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [hasAlbumTable, setHasAlbumTable] = useState(true);
  const [isConfigured] = useState(() => isSupabaseConfigured());
  const [isLoading, setIsLoading] = useState(() => isSupabaseConfigured());
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [demoAlbumPreview, setDemoAlbumPreview] = useState(
    process.env.NODE_ENV === "development"
  );

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [deletingMemory, setDeletingMemory] = useState<Memory | null>(null);

  const loadMemories = useCallback(async () => {
    if (!isConfigured) return;

    try {
      const supabase = createClient();
      const result = await fetchMemoriesWithImages(supabase, categoryMeta.slug);

      if (result.error) {
        throw new Error(result.error);
      }

      setMemories(result.memories);
      setHasAlbumTable(result.hasAlbumTable);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memuat daftar kenangan dari server."
      );
    } finally {
      setIsLoading(false);
    }
  }, [categoryMeta.slug, isConfigured]);

  const handleRetry = () => {
    setIsLoading(true);
    setError(null);
    void loadMemories();
  };

  useEffect(() => {
    if (!isConfigured) return;

    let isCancelled = false;
    const supabase = createClient();

    fetchMemoriesWithImages(supabase, categoryMeta.slug).then((result) => {
      if (isCancelled) return;
      if (result.error) {
        setError(result.error);
      } else {
        setMemories(result.memories);
        setHasAlbumTable(result.hasAlbumTable);
        setError(null);
      }
      setIsLoading(false);
    });

    supabase.auth.getUser().then(({ data }) => {
      if (!isCancelled) {
        setIsAdmin(Boolean(data.user));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(Boolean(session?.user));
    });

    return () => {
      isCancelled = true;
      subscription.unsubscribe();
    };
  }, [categoryMeta.slug, isConfigured]);

  // On localhost demo (before Supabase memory_images table is migrated), allow previewing
  // how a multi-photo album looks using real images from this category — zero DB writes!
  const displayMemories = useMemo(() => {
    if (!demoAlbumPreview || hasAlbumTable || memories.length < 2) {
      return memories;
    }

    // Prioritize a card with "blitar" in its title, else pick the first card
    const targetIdx = memories.findIndex((m) =>
      m.title.toLowerCase().includes("blitar")
    );
    const chosenIdx = targetIdx >= 0 ? targetIdx : 0;
    const chosen = memories[chosenIdx];
    const otherPhotos = memories
      .filter((m) => m.id !== chosen.id)
      .slice(0, 4)
      .map((m, idx) => ({
        id: `demo-${chosen.id}-${idx}`,
        memory_id: chosen.id,
        image_url: m.image_url,
        sort_order: idx,
      }));

    return memories.map((item, idx) =>
      idx === chosenIdx ? { ...item, memory_images: otherPhotos } : item
    );
  }, [demoAlbumPreview, hasAlbumTable, memories]);

  const filteredMemories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return displayMemories;
    return displayMemories.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.location && item.location.toLowerCase().includes(q)) ||
        (item.description && item.description.toLowerCase().includes(q))
    );
  }, [displayMemories, searchQuery]);

  const handleSaved = (savedMemory: Memory, isEdit: boolean) => {
    if (savedMemory.category !== categoryMeta.slug) {
      setMemories((prev) => prev.filter((item) => item.id !== savedMemory.id));
      return;
    }

    if (isEdit) {
      setMemories((prev) =>
        prev.map((item) => (item.id === savedMemory.id ? savedMemory : item))
      );
    } else {
      setMemories((prev) =>
        [savedMemory, ...prev].sort((a, b) =>
          b.event_date.localeCompare(a.event_date)
        )
      );
    }
  };

  const handleDeleted = (deletedId: string) => {
    setMemories((prev) => prev.filter((item) => item.id !== deletedId));
  };

  const showDemoToggle = !isLoading && !error && !hasAlbumTable && memories.length >= 2;

  return (
    <div className="animate-fade-in mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Breadcrumb & Header */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/"
            className="liquid-glass-pill mb-3 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Home
          </Link>
          <h1 className="font-serif text-3xl font-semibold text-foreground sm:text-4xl">
            {categoryMeta.label}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            {categoryMeta.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {memories.length > 0 && (
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul atau lokasi..."
                className="liquid-glass-input w-52 rounded-full py-2 pr-4 pl-9 text-xs text-foreground outline-none transition-colors focus:border-dusty-pink-dark sm:w-60"
              />
            </div>
          )}

          {showDemoToggle && (
            <button
              type="button"
              onClick={() => setDemoAlbumPreview((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium ${
                demoAlbumPreview
                  ? "liquid-glass-btn-primary text-white dark:text-[#0c1320]"
                  : "liquid-glass-pill text-foreground"
              }`}
            >
              <Images className="h-3.5 w-3.5" />
              <span>{demoAlbumPreview ? "Demo Album: ON" : "Demo Album: OFF"}</span>
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setEditingMemory(null);
                setIsFormOpen(true);
              }}
              className="liquid-glass-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-medium text-white dark:text-[#0c1320]"
            >
              <Plus className="h-4 w-4" />
              Tambah Kenangan
            </button>
          )}
        </div>
      </div>

      {/* Subtle localhost demo notice when multi-photo preview is active */}
      {showDemoToggle && demoAlbumPreview && (
        <div className="liquid-glass mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs text-foreground">
          <p className="inline-flex items-center gap-2 leading-relaxed">
            <Sparkles className="h-4 w-4 shrink-0 text-dusty-pink-dark" />
            <span>
              <strong>Preview Demo Multi-Foto:</strong> Salah satu kartu di
              bawah (misal <em>Photobooth Blitar</em>) sedang memakai contoh
              beberapa foto agar kamu bisa langsung klik &amp; mencoba tampilan
              albumnya tanpa mengubah database.
            </span>
          </p>
        </div>
      )}

      {/* Supabase Not Configured State */}
      {!isConfigured && (
        <div className="liquid-glass rounded-3xl p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-dusty-pink-dark" />
          <h2 className="mt-3 font-serif text-xl font-semibold text-foreground">
            Supabase Belum Dikonfigurasi
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted sm:text-sm">
            Tambahkan{" "}
            <code className="rounded bg-surface/80 px-1.5 py-0.5 text-foreground">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            dan{" "}
            <code className="rounded bg-surface/80 px-1.5 py-0.5 text-foreground">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            di file{" "}
            <code className="rounded bg-surface/80 px-1.5 py-0.5 text-foreground">
              .env.local
            </code>{" "}
            lalu restart server untuk mulai menyimpan kenangan.
          </p>
        </div>
      )}

      {/* Loading State */}
      {isConfigured && isLoading && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="liquid-glass animate-pulse overflow-hidden rounded-3xl p-2"
            >
              <div className="aspect-[4/3] rounded-[1.25rem] bg-cream/70" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-2/3 rounded bg-cream-dark/70" />
                <div className="h-3.5 w-1/2 rounded bg-cream/70" />
                <div className="h-3.5 w-full rounded bg-cream/70" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {isConfigured && !isLoading && error && (
        <div className="liquid-glass rounded-3xl border-red-200/70 p-8 text-center dark:border-red-900/70">
          <AlertCircle className="mx-auto h-8 w-8 text-red-500" />
          <h2 className="mt-3 font-serif text-xl font-semibold text-foreground">
            Gagal Memuat Kenangan
          </h2>
          <p className="mt-1.5 text-xs text-red-700 dark:text-red-300 sm:text-sm">
            {error}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="liquid-glass-pill mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-foreground"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* Empty State */}
      {isConfigured && !isLoading && !error && filteredMemories.length === 0 && (
        <div className="liquid-glass rounded-3xl px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-dusty-pink-light/85 text-dusty-pink-dark">
            <Heart className="h-6 w-6 fill-dusty-pink" />
          </div>
          <h2 className="mt-4 font-serif text-xl font-semibold text-foreground">
            {searchQuery
              ? "Kenangan tidak ditemukan"
              : `Belum ada kenangan di ${categoryMeta.label}`}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-muted sm:text-sm">
            {searchQuery
              ? "Coba gunakan kata kunci judul atau lokasi yang berbeda."
              : "Setiap cerita selalu dimulai dari satu momen kecil."}
          </p>
          {isAdmin && !searchQuery && (
            <button
              type="button"
              onClick={() => {
                setEditingMemory(null);
                setIsFormOpen(true);
              }}
              className="liquid-glass-btn-primary mt-5 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-medium text-white dark:text-[#0c1320]"
            >
              <Plus className="h-4 w-4" />
              Tambah Kenangan Pertama
            </button>
          )}
        </div>
      )}

      {/* Memories Masonry Grid (supports 9:16, 1:1, 16:9 naturally) */}
      {isConfigured && !isLoading && !error && filteredMemories.length > 0 && (
        <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
          {filteredMemories.map((memory) => (
            <MemoryCard
              key={memory.id}
              memory={memory}
              isAdmin={isAdmin}
              onSelect={setSelectedMemory}
              onEdit={(item) => {
                // Keep real DB extras (exclude demo-generated ids) when opening edit form
                const realItem = memories.find((m) => m.id === item.id) ?? item;
                setEditingMemory(realItem);
                setIsFormOpen(true);
              }}
              onDelete={(item) => {
                const realItem = memories.find((m) => m.id === item.id) ?? item;
                setDeletingMemory(realItem);
              }}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      {isFormOpen && (
        <MemoryFormModal
          key={editingMemory?.id ?? "new"}
          isOpen={isFormOpen}
          defaultCategory={categoryMeta.slug}
          editingMemory={editingMemory}
          hasAlbumTable={hasAlbumTable}
          onClose={() => {
            setIsFormOpen(false);
            setEditingMemory(null);
          }}
          onSaved={handleSaved}
        />
      )}

      <MemoryDetailModal
        memory={selectedMemory}
        onClose={() => setSelectedMemory(null)}
      />

      <DeleteConfirmModal
        memory={deletingMemory}
        onClose={() => setDeletingMemory(null)}
        onDeleted={handleDeleted}
      />
    </div>
  );
}
