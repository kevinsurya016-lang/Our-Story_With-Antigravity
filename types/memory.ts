export type MemoryCategorySlug =
  | "movie-date"
  | "photobooth"
  | "our-pictures"
  | "little-adventures"
  | "gaming";

export interface Memory {
  id: string;
  title: string;
  category: MemoryCategorySlug;
  description: string | null;
  event_date: string;
  location: string | null;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface MemoryFormInput {
  title: string;
  category: MemoryCategorySlug;
  description: string;
  event_date: string;
  location: string;
}

export interface CategoryMeta {
  slug: MemoryCategorySlug;
  label: string;
  subtitle: string;
  description: string;
  coverImage: string;
}
