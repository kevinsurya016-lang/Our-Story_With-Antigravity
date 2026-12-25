# our story. — Digital Memory Album

**Our Story** adalah website album kenangan digital personal dengan desain *minimalist romantic* bernuansa biru (mendukung **Light Mode** & **Dark Mode**) untuk menyimpan dokumentasi aktivitas dan momen berharga bersama pasangan.

## Fitur Utama

- **Home Dashboard**:
  - Animasi pembuka (*Intro Splash*) yang halus saat website dibuka.
  - Navbar dengan logo `our story.`, navigasi kategori, toggle **Dark Mode**, dan status login admin.
  - Welcome section dengan nama pasangan, kalimat romantis, stiker Stitch transparan, dan ringkasan statistik kenangan.
  - **Hero Slideshow** adaptif untuk segala rasio foto (`9:16`, `1:1`, `16:9`) dengan kontrol otomatis/manual, tombol pause/play, dan *fullscreen lightbox*.
  - Section **Our Little Memories** dengan 5 kategori (*Movie Date*, *Photobooth*, *Our Pictures*, *Little Adventures*, dan *Gaming*).
  - Section **Recent Moments**, **Little Moments Together**, **Stitch Corner** interaktif, **Love Note**, dan Footer *Made with love*.
- **CRUD Kenangan per Kategori (Masonry Gallery)**:
  - **Create**: Tambah kenangan baru beserta upload foto ke Supabase Storage.
  - **Read**: Galeri masonry responsif (mendukung foto portrait `9:16` hingga landscape tanpa terpotong), pencarian judul/lokasi, dan modal detail dengan fitur *zoom*.
  - **Update**: Edit data kenangan dan ganti foto (foto lama otomatis dihapus dari Storage).
  - **Delete**: Hapus kenangan dengan konfirmasi (data dan foto di Storage ikut terhapus).
- **Keamanan & Autentikasi**:
  - Login admin menggunakan Supabase Authentication.
  - Pengunjung hanya dapat melihat kenangan (*read-only*).
  - Hanya akun admin yang sudah login yang dapat melakukan Create, Update, dan Delete.
  - Dilindungi oleh **Supabase Row Level Security (RLS)** pada tabel `memories` dan Storage bucket `memories`.
  - Tidak ada `service_role` key di frontend.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (`Poppins` & `Playfair Display`, Light & Dark Mode)
- **Backend & Database**: Supabase (PostgreSQL, Auth, Storage)
- **Icons**: Lucide React
- **Hosting**: Vercel

## Struktur Project

```text
├── app/
│   ├── globals.css                 # Tema warna biru (Light/Dark), wallpaper Stitch & animasi
│   ├── layout.tsx                  # Font Poppins & Playfair Display, IntroSplash, Navbar, Footer
│   ├── page.tsx                    # Halaman Home Dashboard
│   ├── login/page.tsx              # Halaman Login Admin
│   ├── favicon.ico / icon.svg      # Monogram favicon K&C
│   └── memories/[category]/page.tsx# Halaman kategori & CRUD kenangan
├── components/
│   ├── home/                       # WelcomeSection, HeroSlideshow, CategoryGrid, RecentMemoriesSection, LittleRitualsSection, StitchCorner, LoveMessageSection
│   ├── layout/                     # IntroSplash, Navbar, ThemeToggle, Footer
│   └── memories/                   # CategoryMemoriesClient, MemoryCard, MemoryFormModal, MemoryDetailModal, DeleteConfirmModal
├── lib/
│   ├── constants.ts                # Nama pasangan, love message, stiker Stitch, metadata kategori
│   └── supabase/                   # client.ts, server.ts, storage.ts
├── public/images/                  # Stiker Stitch transparan, wallpaper, & ilustrasi kategori default
├── supabase/
│   └── schema.sql                  # SQL setup tabel, trigger, RLS, dan Storage bucket
├── types/
│   └── memory.ts                   # TypeScript interfaces
└── .env.example                    # Template environment variables
```

---

## Panduan Instalasi & Konfigurasi

### 1. Install Dependencies

```bash
npm install
```

### 2. Buat Project di Supabase

1. Buka [supabase.com](https://supabase.com) dan buat project baru.
2. Catat **Project URL** dan **anon / publishable key** dari menu **Project Settings → API Keys**.

### 3. Jalankan SQL Schema & Storage Setup

1. Buka menu **SQL Editor** di dashboard Supabase.
2. Salin seluruh isi file [`supabase/schema.sql`](supabase/schema.sql) dan jalankan (**Run**).
3. Script tersebut otomatis membuat:
   - Tabel `public.memories` (`id`, `title`, `category`, `description`, `event_date`, `location`, `image_url`, `created_at`, `updated_at`).
   - Trigger `updated_at`.
   - Policy **Row Level Security (RLS)** & `GRANT` agar publik hanya bisa membaca (`SELECT`) dan hanya user login yang bisa `INSERT`, `UPDATE`, `DELETE`.
   - Storage bucket public bernama `memories` beserta RLS policy-nya.

### 4. Buat Akun Admin di Supabase Auth

1. Di dashboard Supabase, buka menu **Authentication → Users**.
2. Klik **Add user → Create new user**.
3. Masukkan email dan password untuk akun admin (kamu dan/atau pasanganmu).

### 5. Konfigurasi Environment Variables

Salin `.env.example` menjadi `.env.local`:

```bash
cp .env.example .env.local
```

Isi dengan kredensial Supabase kamu:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Penting:** Jangan pernah menaruh `service_role` key di `.env.local` frontend atau di dalam kode client.

### 6. Personalisasi Nama & Pesan Cinta

Buka file [`lib/constants.ts`](lib/constants.ts) dan ubah bagian `COUPLE_CONFIG` sesuai nama kalian dan pesan cinta yang ingin ditampilkan.

### 7. Jalankan Aplikasi

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.
