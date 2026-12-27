-- ============================================================
-- OUR STORY - Migration: Multi-Photo Album (memory_images)
-- Jalankan script ini di Supabase Dashboard -> SQL Editor
-- HANYA setelah kamu menyetujui revisi dari demo localhost.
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

GRANT USAGE ON SCHEMA public TO anon, authenticated;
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
