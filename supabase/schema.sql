-- ============================================================
-- OUR STORY - Supabase Database & Storage Setup
-- Jalankan script ini di Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Aktifkan ekstensi UUID jika belum aktif
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Buat tabel memories
CREATE TABLE IF NOT EXISTS public.memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('movie-date', 'photobooth', 'our-pictures', 'little-adventures', 'gaming')
  ),
  description TEXT,
  event_date DATE NOT NULL,
  location TEXT,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index untuk mempercepat query per kategori & urutan tanggal
CREATE INDEX IF NOT EXISTS idx_memories_category_date
  ON public.memories (category, event_date DESC);

-- 3. Trigger otomatis untuk memperbarui kolom updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_memories_updated_at ON public.memories;
CREATE TRIGGER set_memories_updated_at
  BEFORE UPDATE ON public.memories
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 4. Aktifkan Row Level Security (RLS) & berikan hak akses table-level pada tabel memories
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.memories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.memories TO authenticated;

ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;

-- Policy: Semua pengunjung (termasuk yang belum login) boleh melihat kenangan
DROP POLICY IF EXISTS "Public can view memories" ON public.memories;
CREATE POLICY "Public can view memories"
  ON public.memories
  FOR SELECT
  USING (true);

-- Policy: Hanya user yang sudah login (admin) yang boleh menambah kenangan
-- Catatan: Jika ingin membatasi ke email tertentu saja, ganti USING/WITH CHECK menjadi:
-- auth.role() = 'authenticated' AND (auth.jwt() ->> 'email') IN ('email-kamu@gmail.com', 'email-pacar@gmail.com')
DROP POLICY IF EXISTS "Authenticated users can insert memories" ON public.memories;
CREATE POLICY "Authenticated users can insert memories"
  ON public.memories
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Hanya user yang sudah login (admin) yang boleh mengubah kenangan
DROP POLICY IF EXISTS "Authenticated users can update memories" ON public.memories;
CREATE POLICY "Authenticated users can update memories"
  ON public.memories
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policy: Hanya user yang sudah login (admin) yang boleh menghapus kenangan
DROP POLICY IF EXISTS "Authenticated users can delete memories" ON public.memories;
CREATE POLICY "Authenticated users can delete memories"
  ON public.memories
  FOR DELETE
  TO authenticated
  USING (true);

-- ============================================================
-- 5. Supabase Storage Bucket ("memories") & Policies
-- ============================================================

-- Buat bucket public bernama "memories"
INSERT INTO storage.buckets (id, name, public)
VALUES ('memories', 'memories', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Policy Storage: Semua orang boleh melihat foto kenangan
DROP POLICY IF EXISTS "Public can view memory images" ON storage.objects;
CREATE POLICY "Public can view memory images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'memories');

-- Policy Storage: Hanya user terautentikasi yang boleh mengunggah foto
DROP POLICY IF EXISTS "Authenticated users can upload memory images" ON storage.objects;
CREATE POLICY "Authenticated users can upload memory images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'memories');

-- Policy Storage: Hanya user terautentikasi yang boleh mengubah foto
DROP POLICY IF EXISTS "Authenticated users can update memory images" ON storage.objects;
CREATE POLICY "Authenticated users can update memory images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'memories');

-- Policy Storage: Hanya user terautentikasi yang boleh menghapus foto
DROP POLICY IF EXISTS "Authenticated users can delete memory images" ON storage.objects;
CREATE POLICY "Authenticated users can delete memory images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'memories');

-- ============================================================
-- 6. Tabel memory_images (Multi-Photo Album per Kenangan)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.memory_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  memory_id UUID NOT NULL REFERENCES public.memories(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_memory_images_memory_id
  ON public.memory_images (memory_id, sort_order ASC, created_at ASC);

GRANT SELECT ON public.memory_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.memory_images TO authenticated;

ALTER TABLE public.memory_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view memory_images" ON public.memory_images;
CREATE POLICY "Public can view memory_images"
  ON public.memory_images
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert memory_images" ON public.memory_images;
CREATE POLICY "Authenticated users can insert memory_images"
  ON public.memory_images
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update memory_images" ON public.memory_images;
CREATE POLICY "Authenticated users can update memory_images"
  ON public.memory_images
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can delete memory_images" ON public.memory_images;
CREATE POLICY "Authenticated users can delete memory_images"
  ON public.memory_images
  FOR DELETE
  TO authenticated
  USING (true);
