"use client";

import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Memory } from "@/types/memory";
import { createClient } from "@/lib/supabase/client";
import { deleteMemoryImage } from "@/lib/supabase/storage";
import { getMemoryPhotos } from "@/lib/supabase/memories";

interface DeleteConfirmModalProps {
  memory: Memory | null;
  onClose: () => void;
  onDeleted: (deletedId: string) => void;
}

export default function DeleteConfirmModal({
  memory,
  onClose,
  onDeleted,
}: DeleteConfirmModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!memory) return null;

  const totalPhotos = getMemoryPhotos(memory).length;

  const handleConfirmDelete = async () => {
    setError(null);
    setIsDeleting(true);

    try {
      const photosToRemove = getMemoryPhotos(memory);
      const supabase = createClient();
      const { error: deleteError } = await supabase
        .from("memories")
        .delete()
        .eq("id", memory.id);

      if (deleteError) {
        throw new Error(deleteError.message);
      }

      // Hapus seluruh foto (cover + album tambahan) dari Supabase Storage
      await Promise.all(photosToRemove.map((url) => deleteMemoryImage(url)));

      onDeleted(memory.id);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? `Gagal menghapus kenangan: ${err.message}`
          : "Terjadi kesalahan saat menghapus."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="liquid-glass-strong animate-liquid-in w-full max-w-md rounded-3xl p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50/90 text-red-600 dark:bg-red-950/60 dark:text-red-300">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup konfirmasi"
            className="liquid-glass-pill rounded-full p-1.5 text-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="mt-4 font-serif text-xl font-semibold text-foreground">
          Hapus Kenangan?
        </h3>
        <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
          Kamu yakin ingin menghapus{" "}
          <span className="font-medium text-foreground">
            &ldquo;{memory.title}&rdquo;
          </span>
          ?{" "}
          {totalPhotos > 1
            ? `Seluruh ${totalPhotos} foto di album ini dan data kenangannya akan dihapus permanen.`
            : "Foto dan data kenangan ini akan dihapus permanen."}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50/85 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="liquid-glass-pill rounded-full px-4 py-2 text-xs font-medium text-muted hover:text-foreground"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            className="rounded-full bg-red-600 px-5 py-2 text-xs font-medium text-white shadow-sm hover:opacity-90 disabled:opacity-60"
          >
            {isDeleting ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
