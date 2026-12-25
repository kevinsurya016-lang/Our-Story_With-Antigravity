import { createClient } from "./client";

export const MEMORY_BUCKET = "memories";

/**
 * Mengunggah gambar kenangan ke Supabase Storage bucket "memories"
 * dan mengembalikan public URL-nya.
 */
export async function uploadMemoryImage(
  file: File,
  category: string
): Promise<string> {
  const supabase = createClient();
  const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;
  const filePath = `${category}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(MEMORY_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Gagal mengunggah foto: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(MEMORY_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Mengambil path relatif file di dalam bucket "memories" dari public URL.
 */
export function extractStoragePath(imageUrl: string): string | null {
  if (!imageUrl) return null;
  const marker = `/storage/v1/object/public/${MEMORY_BUCKET}/`;
  const idx = imageUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(imageUrl.slice(idx + marker.length));
}

/**
 * Menghapus gambar dari Supabase Storage berdasarkan public URL-nya.
 */
export async function deleteMemoryImage(imageUrl: string): Promise<void> {
  const path = extractStoragePath(imageUrl);
  if (!path) return;

  const supabase = createClient();
  const { error } = await supabase.storage.from(MEMORY_BUCKET).remove([path]);

  if (error) {
    // Log error namun tidak memblokir penghapusan record jika file sudah tidak ada
    console.warn("Gagal menghapus file lama dari storage:", error.message);
  }
}
