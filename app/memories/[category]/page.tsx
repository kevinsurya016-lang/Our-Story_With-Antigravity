import { notFound } from "next/navigation";
import CategoryMemoriesClient from "@/components/memories/CategoryMemoriesClient";
import { getCategoryMeta, MEMORY_CATEGORIES } from "@/lib/constants";

export function generateStaticParams() {
  return MEMORY_CATEGORIES.map((cat) => ({
    category: cat.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const meta = getCategoryMeta(category);

  if (!meta) {
    return {
      title: "Kategori Tidak Ditemukan — our story.",
    };
  }

  return {
    title: `${meta.label} — our story.`,
    description: meta.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const categoryMeta = getCategoryMeta(category);

  if (!categoryMeta) {
    notFound();
  }

  return <CategoryMemoriesClient categoryMeta={categoryMeta} />;
}
