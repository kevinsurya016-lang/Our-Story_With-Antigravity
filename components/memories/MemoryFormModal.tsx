"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { ImagePlus, Images, Trash2, X } from "lucide-react";
import { MEMORY_CATEGORIES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { deleteMemoryImage, uploadMemoryImage } from "@/lib/supabase/storage";
import { Memory, MemoryCategorySlug, MemoryImage } from "@/types/memory";

interface MemoryFormModalProps {
  isOpen: boolean;
  defaultCategory: MemoryCategorySlug;
  editingMemory: Memory | null;
  hasAlbumTable?: boolean;
  onClose: () => void;
  onSaved: (savedMemory: Memory, isEdit: boolean) => void;
}

const MAX_FILE_SIZE_MB = 5;

export default function MemoryFormModal({
  isOpen,
  defaultCategory,
  editingMemory,
  hasAlbumTable = true,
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

  // Cover photo
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(
    editingMemory?.image_url ?? ""
  );

  // Additional album photos
  const [existingExtras, setExistingExtras] = useState<MemoryImage[]>(
    editingMemory?.memory_images ?? []
  );
  const [removedExtras, setRemovedExtras] = useState<MemoryImage[]>([]);
  const [newExtraFiles, setNewExtraFiles] = useState<
    { id: string; file: File; preview: string }[]
  >([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cleanup blob previews
  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      for (const item of newExtraFiles) {
        if (item.preview.startsWith("blob:")) {
          URL.revokeObjectURL(item.preview);
        }
      }
    };
  }, [newExtraFiles]);

  if (!isOpen) return null;

  const validateImage = (file: File): string | null => {
    if (!file.type.startsWith("image/")) {
      return "File harus berupa gambar (JPG, PNG, WEBP).";
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      return `Ukuran gambar maksimal ${MAX_FILE_SIZE_MB}MB.`;
    }
    return null;
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationMsg = validateImage(file);
    if (validationMsg) {
      setError(validationMsg);
      return;
    }

    setError(null);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleExtraFilesChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const validItems: { id: string; file: File; preview: string }[] = [];
    for (const file of files) {
      const validationMsg = validateImage(file);
      if (validationMsg) {
        setError(`${file.name}: ${validationMsg}`);
        return;
      }
      validItems.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        preview: URL.createObjectURL(file),
      });
    }

    setError(null);
    setNewExtraFiles((prev) => [...prev, ...validItems]);
    e.target.value = "";
  };

  const handleRemoveExistingExtra = (img: MemoryImage) => {
    setExistingExtras((prev) => prev.filter((item) => item.id !== img.id));
    setRemovedExtras((prev) => [...prev, img]);
  };

  const handleRemoveNewExtra = (id: string) => {
    setNewExtraFiles((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target && target.preview.startsWith("blob:")) {
        URL.revokeObjectURL(target.preview);
      }
      return prev.filter((item) => item.id !== id);
    });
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
      setError("Silakan pilih foto cover untuk diunggah.");
      return;
    }

    if (newExtraFiles.length > 0 && !hasAlbumTable) {
      setError(
        "Tabel multi-foto (memory_images) belum dibuat di Supabase. Jalankan file supabase/migration_memory_images.sql terlebih dahulu setelah revisi ini disetujui."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      let imageUrl = editingMemory?.image_url ?? "";

      // Unggah foto cover baru jika ada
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

      let savedRecord: Memory;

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
        savedRecord = data as Memory;
      } else {
        const { data, error: insertError } = await supabase
          .from("memories")
          .insert(payload)
          .select()
          .single();

        if (insertError) {
          throw new Error(insertError.message);
        }
        savedRecord = data as Memory;
      }

      let finalExtras: MemoryImage[] = [...existingExtras];

      // Hapus foto album tambahan yang dibuang saat edit
      if (hasAlbumTable && removedExtras.length > 0) {
        const idsToDelete = removedExtras.map((img) => img.id);
        await supabase.from("memory_images").delete().in("id", idsToDelete);
        await Promise.all(
          removedExtras.map((img) => deleteMemoryImage(img.image_url))
        );
      }

      // Unggah foto tambahan baru ke Supabase Storage & insert ke memory_images
      if (hasAlbumTable && newExtraFiles.length > 0) {
        const baseOrder =
          existingExtras.reduce(
            (max, img) => Math.max(max, img.sort_order),
            -1
          ) + 1;

        const uploadedUrls = await Promise.all(
          newExtraFiles.map((item) => uploadMemoryImage(item.file, category))
        );

        const rowsToInsert = uploadedUrls.map((url, idx) => ({
          memory_id: savedRecord.id,
          image_url: url,
          sort_order: baseOrder + idx,
        }));

        const { data: insertedImages, error: extraError } = await supabase
          .from("memory_images")
          .insert(rowsToInsert)
          .select();

        if (extraError) {
          throw new Error(
            `Foto cover tersimpan, tapi gagal menyimpan foto tambahan: ${extraError.message}`
          );
        }

        finalExtras = [
          ...finalExtras,
          ...((insertedImages as MemoryImage[]) ?? []),
        ];
      }

      onSaved(
        {
          ...savedRecord,
          memory_images: finalExtras,
        },
        isEdit
      );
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
      className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="liquid-glass-strong glass-scroll animate-liquid-in max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[2rem] p-6 shadow-2xl sm:p-8"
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
            className="liquid-glass-pill rounded-full p-1.5 text-muted hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-red-200 bg-red-50/85 px-4 py-3 text-xs leading-relaxed text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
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
              placeholder="Contoh: Photobooth Blitar"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark"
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
                className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark"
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
                className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark"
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
              placeholder="Contoh: Blitar / Surabaya"
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark"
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
              className="liquid-glass-input w-full rounded-xl px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark"
            />
          </div>

          {/* Cover Image Upload */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-foreground">
              Foto Utama / Cover {isEdit ? "(Opsional jika tidak diganti)" : "*"}
            </label>

            <label className="liquid-glass-input flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-dusty-pink/45 p-4 text-center transition-all hover:border-dusty-pink-dark">
              {previewUrl ? (
                <div className="relative w-full">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="h-44 w-full rounded-xl object-cover"
                  />
                  <span className="mt-2 inline-block text-xs font-medium text-dusty-pink-dark">
                    Klik untuk ganti foto cover
                  </span>
                </div>
              ) : (
                <div className="py-4">
                  <ImagePlus className="mx-auto h-8 w-8 text-dusty-pink-dark" />
                  <p className="mt-2 text-xs font-medium text-foreground">
                    Pilih foto cover dari perangkat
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

          {/* Extra Album Photos (Multi-Upload) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Images className="h-3.5 w-3.5 text-dusty-pink-dark" />
                Foto Tambahan di Dalam Album (Opsional)
              </label>
              <span className="text-[11px] text-muted">
                {existingExtras.length + newExtraFiles.length} foto tambahan
              </span>
            </div>

            {(existingExtras.length > 0 || newExtraFiles.length > 0) && (
              <div className="mb-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {existingExtras.map((img) => (
                  <div
                    key={img.id}
                    className="liquid-glass group relative aspect-square overflow-hidden rounded-xl p-1"
                  >
                    <img
                      src={img.image_url}
                      alt=""
                      className="h-full w-full rounded-lg object-cover"
                    />
                    <button
                      type="button"
                      data-no-lift
                      onClick={() => handleRemoveExistingExtra(img)}
                      aria-label="Hapus foto ini"
                      className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1 text-white opacity-90 transition-opacity hover:bg-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {newExtraFiles.map((item) => (
                  <div
                    key={item.id}
                    className="liquid-glass group relative aspect-square overflow-hidden rounded-xl p-1"
                  >
                    <img
                      src={item.preview}
                      alt=""
                      className="h-full w-full rounded-lg object-cover"
                    />
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-dusty-pink-dark/85 px-1.5 py-0.5 text-[9px] font-medium text-white dark:text-[#0c1320]">
                      Baru
                    </span>
                    <button
                      type="button"
                      data-no-lift
                      onClick={() => handleRemoveNewExtra(item.id)}
                      aria-label="Batal tambah foto ini"
                      className="absolute top-1.5 right-1.5 rounded-full bg-black/60 p-1 text-white transition-colors hover:bg-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="liquid-glass-pill flex cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-medium text-foreground hover:border-dusty-pink-dark">
              <ImagePlus className="h-4 w-4 text-dusty-pink-dark" />
              <span>Tambah beberapa foto sekaligus</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleExtraFilesChange}
                className="hidden"
              />
            </label>

            {!hasAlbumTable && (
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                Catatan demo: untuk menyimpan foto tambahan ke database online,
                jalankan{" "}
                <code className="rounded bg-cream px-1 py-0.5 text-foreground">
                  supabase/migration_memory_images.sql
                </code>{" "}
                setelah kamu menyetujui revisi ini.
              </p>
            )}
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="liquid-glass-pill rounded-full px-4 py-2 text-xs font-medium text-muted hover:text-foreground"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="liquid-glass-btn-primary rounded-full px-6 py-2 text-xs font-medium text-white hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#0c1320]"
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
