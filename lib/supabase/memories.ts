import type { SupabaseClient } from "@supabase/supabase-js";
import type { Memory, MemoryCategorySlug, MemoryImage } from "@/types/memory";

/**
 * Menggabungkan foto cover utama (image_url) dengan foto tambahan (memory_images)
 * tanpa duplikasi URL.
 */
export function getMemoryPhotos(memory: Memory): string[] {
  const sortedExtra = [...(memory.memory_images ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => img.image_url);

  const unique: string[] = [];
  for (const url of [memory.image_url, ...sortedExtra]) {
    if (url && !unique.includes(url)) {
      unique.push(url);
    }
  }
  return unique;
}

/**
 * Mengambil daftar memories beserta foto tambahan (memory_images).
 * Aman jika tabel memory_images belum dibuat di Supabase — otomatis fallback ke 1 foto per memory.
 */
export async function fetchMemoriesWithImages(
  supabase: SupabaseClient,
  category?: MemoryCategorySlug
): Promise<{ memories: Memory[]; hasAlbumTable: boolean; error: string | null }> {
  let queryWithImages = supabase
    .from("memories")
    .select(
      "*, memory_images(id, memory_id, image_url, sort_order, created_at)"
    )
    .order("event_date", { ascending: false });

  if (category) {
    queryWithImages = queryWithImages.eq("category", category);
  }

  const resWithImages = await queryWithImages;

  if (!resWithImages.error) {
    const normalized = ((resWithImages.data as Memory[]) ?? []).map((item) => ({
      ...item,
      memory_images: [...((item.memory_images as MemoryImage[]) ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
    }));
    return { memories: normalized, hasAlbumTable: true, error: null };
  }

  // Fallback jika tabel memory_images belum ada atau belum memiliki permission
  let fallbackQuery = supabase
    .from("memories")
    .select("*")
    .order("event_date", { ascending: false });

  if (category) {
    fallbackQuery = fallbackQuery.eq("category", category);
  }

  const fallbackRes = await fallbackQuery;
  if (fallbackRes.error) {
    return {
      memories: [],
      hasAlbumTable: false,
      error: fallbackRes.error.message,
    };
  }

  const normalized = ((fallbackRes.data as Memory[]) ?? []).map((item) => ({
    ...item,
    memory_images: [],
  }));
  return { memories: normalized, hasAlbumTable: false, error: null };
}
