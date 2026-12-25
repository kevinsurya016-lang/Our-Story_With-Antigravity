import { CategoryMeta, MemoryCategorySlug } from "@/types/memory";

/**
 * Konfigurasi personalisasi pasangan & pesan cinta.
 * Ubah bagian ini sesuai nama dan cerita kalian berdua.
 */
export const COUPLE_CONFIG = {
  partnerOne: "Kevin",
  partnerTwo: "Catherine",
  sinceLabel: "Our Forever Chapter",
  welcomeTagline: "Every little moment with you is my favorite story.",
  loveMessageTitle: "A Little Note For You",
  loveMessageBody:
    "Thank you for being my calmest home, my favorite person to laugh with, and the reason behind so many unforgettable moments. I made this little space so we always have a place to look back on and remember how happy we are in every small step together.",
  loveMessageSignature: "Always yours,",
};

export const COUPLE_HIGHLIGHTS = [
  {
    title: "Cozy Movie Nights",
    description:
      "Popcorn, quiet theaters, and talking about our favorite scenes all the way home.",
    icon: "film" as const,
    href: "/memories/movie-date",
  },
  {
    title: "Four-Frame Smiles",
    description:
      "Silly poses, spontaneous laughter, and strips of memories we never want to lose.",
    icon: "camera" as const,
    href: "/memories/photobooth",
  },
  {
    title: "Everyday Snapshots",
    description:
      "Random selfies, coffee dates, and little glances that make ordinary days special.",
    icon: "heart" as const,
    href: "/memories/our-pictures",
  },
  {
    title: "New Places Together",
    description:
      "Small escapes, new streets to explore, and turning every trip into our own adventure.",
    icon: "compass" as const,
    href: "/memories/little-adventures",
  },
  {
    title: "Player 1 & Player 2",
    description:
      "Co-op rounds, playful trash talk, and late-night gaming sessions together.",
    icon: "gamepad" as const,
    href: "/memories/gaming",
  },
];

export const STITCH_STICKERS = [
  {
    id: "shy",
    image: "/images/stitch-shy.png",
    title: "Ohana Means Family",
    quote: "And family means nobody gets left behind or forgotten.",
    mood: "Sweet Stitch",
  },
  {
    id: "sit",
    image: "/images/stitch-sit.png",
    title: "Happy Little Moments",
    quote: "Every little moment with you is worth keeping forever.",
    mood: "Chill Stitch",
  },
  {
    id: "pop",
    image: "/images/stitch-pop.png",
    title: "Ready Player Two?",
    quote: "Winning is fun, but playing together is always the best part.",
    mood: "Playful Stitch",
  },
  {
    id: "peek",
    image: "/images/stitch-peek.png",
    title: "Always Here With You",
    quote: "Just peeking in to remind you how special today is.",
    mood: "Waving Stitch",
  },
];

export const MEMORY_CATEGORIES: CategoryMeta[] = [
  {
    slug: "movie-date",
    label: "Movie Date",
    subtitle: "Popcorn, cozy seats & late night talks",
    description:
      "Kumpulan cerita dari setiap film yang kita tonton bersama, lengkap dengan tawa, tangis, dan obrolan setelah kredit berakhir.",
    coverImage: "/images/movie-date.svg",
  },
  {
    slug: "photobooth",
    label: "Photobooth",
    subtitle: "Four frames of our silly & sweet poses",
    description:
      "Strip foto penuh pose spontan, senyum canggung, dan ekspresi paling jujur yang selalu berhasil bikin kita tersenyum lagi.",
    coverImage: "/images/photobooth.svg",
  },
  {
    slug: "our-pictures",
    label: "Our Pictures",
    subtitle: "Everyday frames worth keeping forever",
    description:
      "Potret keseharian, selfie dadakan, hingga momen spesial yang diam-diam menjadi bagian terbaik dari hari-hari kita.",
    coverImage: "/images/our-pictures.svg",
  },
  {
    slug: "little-adventures",
    label: "Little Adventures",
    subtitle: "New places, coffee stops & small escapes",
    description:
      "Perjalanan singkat, tempat baru yang kita jelajahi, dan petualangan kecil yang terasa besar karena dijalani berdua.",
    coverImage: "/images/little-adventures.svg",
  },
  {
    slug: "gaming",
    label: "Gaming",
    subtitle: "Co-op matches, duo wins & fun chaos",
    description:
      "Kumpulan foto dan momen seru saat kita main game bareng, dari mabar santai sampai menang bareng.",
    coverImage: "/images/gaming.svg",
  },
];

export function getCategoryMeta(slug: string): CategoryMeta | undefined {
  return MEMORY_CATEGORIES.find((cat) => cat.slug === slug);
}

export function isValidCategorySlug(slug: string): slug is MemoryCategorySlug {
  return MEMORY_CATEGORIES.some((cat) => cat.slug === slug);
}

export const DEFAULT_SLIDESHOW_ITEMS = [
  {
    id: "default-1",
    title: "Our Favorite Quiet Evening",
    subtitle: "Movie Date • Cozy Moments",
    imageUrl: "/images/slide-1.svg",
  },
  {
    id: "default-2",
    title: "Four Frames of Happiness",
    subtitle: "Photobooth • Silly Smiles",
    imageUrl: "/images/slide-2.svg",
  },
  {
    id: "default-3",
    title: "Golden Hour Together",
    subtitle: "Little Adventures • Weekend Walk",
    imageUrl: "/images/slide-3.svg",
  },
];
