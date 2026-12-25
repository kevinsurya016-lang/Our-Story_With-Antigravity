"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { MEMORY_CATEGORIES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { deleteMemoryImage, uploadMemoryImage } from "@/lib/supabase/storage";
import { Memory, MemoryCategorySlug } from "@/types/memory";

interface MemoryFormModalProps {
  isOpen: boolean;
  defaultCategory: MemoryCategorySlug;
  editingMemory: Memory | null;
  onClose: () => void;
  onSaved: (savedMemory: Memory, isEdit: boolean) => void;
}

const MAX_FILE_SIZE_MB = 5;

export default function MemoryFormModal({
  isOpen,
  defaultCategory,
  editingMemory,
  onClose,
  onSaved,
}: MemoryFormModalProps) {
  const isEdit = Boolean(editingMemory);

  const [title, setTitle] = useState(editingMemory?.title ?? "");
  const [category, setCategory] = useState<MemoryCategorySlug>(
    editingMemory?.category ?? defaultCategory
  );
  const [description, setDescription] = useState(
    editingMemory?.description ?? ""
  );
  const [eventDate, setEventDate] = useState(
    editingMemory?.event_date ?? new Date().toISOString().split("T")[0]
  );
  const [location, setLocation] = useState(editingMemory?.location ?? "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(
    editingMemory?.image_url ?? ""
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Bersihkan object URL preview agar tidak memory leak
  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("File harus berupa gambar (JPG, PNG, WEBP).");
      return;
    }

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`Ukuran gambar maksimal ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }

    setError(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Judul kenangan wajib diisi.");
      return;
    }

    if (!eventDate) {
      setError("Tanggal kenangan wajib diisi.");
      return;
    }

    if (!isEdit && !selectedFile) {
      setError("Silakan pilih foto untuk diunggah.");
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      let imageUrl = editingMemory?.image_url ?? "";

      // Unggah foto baru jika ada file yang dipilih
      if (selectedFile) {
        const newImageUrl = await uploadMemoryImage(selectedFile, category);
        if (isEdit && editingMemory?.image_url) {
          await deleteMemoryImage(editingMemory.image_url);
        }
        imageUrl = newImageUrl;
      }

      const payload = {
        title: title.trim(),
        category,
        description: description.trim() || null,
        event_date: eventDate,
        location: location.trim() || null,
        image_url: imageUrl,
      };

      if (isEdit && editingMemory) {
        const { data, error: updateError } = await supabase
          .from("memories")
          .update(payload)
          .eq("id", editingMemory.id)
          .select()
          .single();

        if (updateError) {
          throw new Error(updateError.message);
        }

        onSaved(data as Memory, true);
      } else {
        const { data, error: insertError } = await supabase
          .from("memories")
          .insert(payload)
          .select()
          .single();

        if (insertError) {
          throw new Error(insertError.message);
        }

        onSaved(data as Memory, false);
      }

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan kenangan."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-border-soft bg-surface p-6 shadow-xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            {isEdit ? "Edit Kenangan" : "Tambah Kenangan Baru"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="rounded-full p-1.5 text-muted transition-colors hover:bg-cream hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* Title */}
          <div>
            <label
              htmlFor="memory-title"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Title *
            </label>
            <input
              id="memory-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Nonton Sore di Kemang"
              className="w-full rounded-xl border border-border-soft bg-cream/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark focus:bg-surface"
            />
          </div>

          {/* Category & Event Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="memory-category"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Category *
              </label>
              <select
                id="memory-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as MemoryCategorySlug)
                }
                className="w-full rounded-xl border border-border-soft bg-cream/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark focus:bg-surface"
              >
                {MEMORY_CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="memory-date"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Event Date *
              </label>
              <input
                id="memory-date"
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full rounded-xl border border-border-soft bg-cream/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark focus:bg-surface"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label
              htmlFor="memory-location"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Location
            </label>
            <input
              id="memory-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Contoh: Jakarta Selatan"
              className="w-full rounded-xl border border-border-soft bg-cream/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark focus:bg-surface"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="memory-description"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Description
            </label>
            <textarea
              id="memory-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan sedikit tentang momen ini..."
              className="w-full rounded-xl border border-border-soft bg-cream/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark focus:bg-surface"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground">
              Image Upload {isEdit ? "(Opsional jika tidak diganti)" : "*"}
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border-soft bg-cream/40 p-4 text-center transition-colors hover:border-dusty-pink hover:bg-dusty-pink-light/30">
              {previewUrl ? (
                <div className="relative w-full">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="h-44 w-full rounded-xl object-cover"
                  />
                  <span className="mt-2 inline-block text-xs font-medium text-dusty-pink-dark">
                    Klik untuk ganti foto
                  </span>
                </div>
              ) : (
                <div className="py-4">
                  <ImagePlus className="mx-auto h-8 w-8 text-dusty-pink-dark" />
                  <p className="mt-2 text-xs font-medium text-foreground">
                    Pilih foto dari perangkat
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    JPG, PNG, atau WEBP (maks. {MAX_FILE_SIZE_MB}MB)
                  </p>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-full border border-border-soft px-4 py-2 text-xs font-medium text-muted transition-colors hover:bg-cream hover:text-foreground"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full bg-dusty-pink-dark px-6 py-2 text-xs font-medium text-white shadow-xs transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#0c1320]"
            >
              {isSubmitting
                ? "Menyimpan..."
                : isEdit
                ? "Simpan Perubahan"
                : "Simpan Kenangan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
