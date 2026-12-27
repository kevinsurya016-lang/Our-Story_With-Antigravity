import { Suspense } from "react";
import WelcomeSection from "@/components/home/WelcomeSection";
import HeroSlideshow, { SlideItem } from "@/components/home/HeroSlideshow";
import CategoryGrid from "@/components/home/CategoryGrid";
import RecentMemoriesSection from "@/components/home/RecentMemoriesSection";
import LittleRitualsSection from "@/components/home/LittleRitualsSection";
import StitchCorner from "@/components/home/StitchCorner";
import LoveMessageSection from "@/components/home/LoveMessageSection";
import { createClient } from "@/lib/supabase/server";
import {
  fetchMemoriesWithImages,
  getMemoryPhotos,
} from "@/lib/supabase/memories";
import { DEFAULT_SLIDESHOW_ITEMS, getCategoryMeta } from "@/lib/constants";
import { Memory, MemoryCategorySlug } from "@/types/memory";

async function HomeDynamicSections() {
  let slides: SlideItem[] = DEFAULT_SLIDESHOW_ITEMS;
  let totalMemories = 0;
  let recentMemories: Memory[] = [];
  const categoryCovers: Partial<Record<MemoryCategorySlug, string>> = {};
  const categoryCounts: Partial<Record<MemoryCategorySlug, number>> = {};

  try {
    const supabase = await createClient();
    if (supabase) {
      const { memories, error } = await fetchMemoriesWithImages(supabase);

      if (!error && memories.length > 0) {
        totalMemories = memories.length;
        recentMemories = memories.slice(0, 3);

        // Ambil maksimal 8 kenangan terbaru untuk 3D Hero Coverflow
        slides = memories.slice(0, 8).map((item) => {
          const catMeta = getCategoryMeta(item.category);
          return {
            id: item.id,
            title: item.title,
            subtitle: `${catMeta?.label ?? item.category} • ${new Date(
              item.event_date
            ).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}`,
            imageUrl: item.image_url,
            photoCount: getMemoryPhotos(item).length,
          };
        });

        // Hitung jumlah & ambil foto cover terbaru per kategori
        for (const item of memories) {
          categoryCounts[item.category] =
            (categoryCounts[item.category] ?? 0) + 1;
          if (!categoryCovers[item.category]) {
            categoryCovers[item.category] = item.image_url;
          }
        }
      }
    }
  } catch {
    // Fallback ke default slideshow & cover jika Supabase belum dikonfigurasi
  }

  return (
    <>
      <WelcomeSection totalMemories={totalMemories} />
      <HeroSlideshow slides={slides} />
      <CategoryGrid
        categoryCovers={categoryCovers}
        categoryCounts={categoryCounts}
      />
      <RecentMemoriesSection memories={recentMemories} />
    </>
  );
}

function HomeSectionsFallback() {
  return (
    <>
      <WelcomeSection totalMemories={0} />
      <HeroSlideshow slides={DEFAULT_SLIDESHOW_ITEMS} />
      <CategoryGrid />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="animate-fade-in">
      <Suspense fallback={<HomeSectionsFallback />}>
        <HomeDynamicSections />
      </Suspense>
      <LittleRitualsSection />
      <StitchCorner />
      <LoveMessageSection />
    </div>
  );
}
