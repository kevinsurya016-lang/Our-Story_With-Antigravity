"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Heart,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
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
  const [isConfigured] = useState(() => isSupabaseConfigured());
  const [isLoading, setIsLoading] = useState(() => isSupabaseConfigured());
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [deletingMemory, setDeletingMemory] = useState<Memory | null>(null);

  const loadMemories = useCallback(async () => {
    if (!isConfigured) return;

    try {
      const supabase = createClient();
      const { data, error: fetchError } = await supabase
        .from("memories")
        .select("*")
        .eq("category", categoryMeta.slug)
        .order("event_date", { ascending: false });

      if (fetchError) {
        throw new Error(fetchError.message);
      }

      setMemories((data as Memory[]) ?? []);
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

    supabase
      .from("memories")
      .select("*")
      .eq("category", categoryMeta.slug)
      .order("event_date", { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (isCancelled) return;
        if (fetchError) {
          setError(fetchError.message);
        } else {
          setMemories((data as Memory[]) ?? []);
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

  const filteredMemories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return memories;
    return memories.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.location && item.location.toLowerCase().includes(q)) ||
        (item.description && item.description.toLowerCase().includes(q))
    );
  }, [memories, searchQuery]);

  const handleSaved = (savedMemory: Memory, isEdit: boolean) => {
    if (savedMemory.category !== categoryMeta.slug) {
      // Jika kategori diubah saat edit, keluarkan dari daftar kategori ini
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

  return (
    <div className="animate-fade-in mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Breadcrumb & Header */}
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/"
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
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
                className="w-52 rounded-full border border-border-soft bg-surface/90 py-2 pr-4 pl-9 text-xs text-foreground outline-none transition-colors focus:border-dusty-pink-dark focus:bg-surface sm:w-60"
              />
            </div>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setEditingMemory(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-dusty-pink-dark px-5 py-2.5 text-xs font-medium text-white shadow-xs hover:opacity-95 hover:shadow-md dark:text-[#0c1320]"
            >
              <Plus className="h-4 w-4" />
              Tambah Kenangan
            </button>
          )}
        </div>
      </div>

      {/* Supabase Not Configured State */}
      {!isConfigured && (
        <div className="rounded-3xl border border-border-soft bg-cream p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-dusty-pink-dark" />
          <h2 className="mt-3 font-serif text-xl font-semibold text-foreground">
            Supabase Belum Dikonfigurasi
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted sm:text-sm">
            Tambahkan{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 text-foreground">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            dan{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 text-foreground">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            di file{" "}
            <code className="rounded bg-surface px-1.5 py-0.5 text-foreground">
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
              className="animate-pulse overflow-hidden rounded-2xl border border-border-soft bg-surface"
            >
              <div className="aspect-[4/3] bg-cream" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 rounded bg-cream-dark" />
                <div className="h-3.5 w-1/2 rounded bg-cream" />
                <div className="h-3.5 w-full rounded bg-cream" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {isConfigured && !isLoading && error && (
        <div className="rounded-3xl border border-red-200 bg-red-50/70 p-8 text-center dark:border-red-900 dark:bg-red-950/40">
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
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-surface px-4 py-2 text-xs font-medium text-foreground shadow-xs hover:bg-cream"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* Empty State */}
      {isConfigured && !isLoading && !error && filteredMemories.length === 0 && (
        <div className="rounded-3xl border border-border-soft bg-cream/85 px-6 py-16 text-center backdrop-blur-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-dusty-pink-light text-dusty-pink-dark">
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
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-dusty-pink-dark px-5 py-2.5 text-xs font-medium text-white shadow-xs transition-opacity hover:opacity-90 dark:text-[#0c1320]"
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
                setEditingMemory(item);
                setIsFormOpen(true);
              }}
              onDelete={setDeletingMemory}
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
