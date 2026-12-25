"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Heart, Lock, Mail } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase belum dikonfigurasi. Tambahkan NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di file .env.local terlebih dahulu."
      );
      return;
    }

    setIsLoading(true);
    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(
          signInError.message === "Invalid login credentials"
            ? "Email atau password salah. Silakan coba lagi."
            : signInError.message
        );
        return;
      }

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat login."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke Home
      </Link>

      <div className="rounded-3xl border border-border-soft bg-surface/95 p-8 shadow-sm backdrop-blur-xs">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-dusty-pink-light text-dusty-pink-dark">
            <Heart className="h-5 w-5 fill-dusty-pink" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-foreground">
            Admin Login
          </h1>
          <p className="mt-1.5 text-xs text-muted">
            Masuk untuk menambah, mengubah, atau menghapus kenangan.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ourstory.com"
                className="w-full rounded-xl border border-border-soft bg-cream/40 py-2.5 pr-4 pl-10 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark focus:bg-surface"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-border-soft bg-cream/40 py-2.5 pr-4 pl-10 text-sm text-foreground outline-none transition-colors focus:border-dusty-pink-dark focus:bg-surface"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 w-full rounded-full bg-dusty-pink-dark px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:opacity-95 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 dark:text-[#0c1320]"
          >
            {isLoading ? "Memverifikasi..." : "Masuk"}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] leading-relaxed text-muted">
          Pengunjung tetap dapat melihat seluruh album kenangan tanpa perlu
          login.
        </p>
      </div>
    </div>
  );
}
