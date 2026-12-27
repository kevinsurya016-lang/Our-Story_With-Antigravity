"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LogIn, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { MEMORY_CATEGORIES } from "@/lib/constants";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    if (!isSupabaseConfigured()) return;
    setIsLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setUserEmail(null);
      setMenuOpen(false);
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 lg:px-8">
      <div className="liquid-glass-strong mx-auto flex max-w-6xl items-center justify-between rounded-full bg-background/60 px-5 py-3 sm:px-6">
        {/* Logo */}
        <Link
          href="/"
          className="group flex items-center gap-1 font-serif text-xl font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80 sm:text-2xl"
        >
          <span>our story</span>
          <span className="text-dusty-pink-dark transition-transform duration-300 group-hover:scale-125">
            .
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          <Link
            href="/"
            className={`rounded-full px-3 py-1.5 text-sm transition-all duration-200 ${
              pathname === "/"
                ? "liquid-glass-pill font-medium text-dusty-pink-dark"
                : "text-muted hover:bg-dusty-pink-light/40 hover:text-foreground"
            }`}
          >
            Home
          </Link>
          {MEMORY_CATEGORIES.map((cat) => {
            const href = `/memories/${cat.slug}`;
            const isActive = pathname === href;
            return (
              <Link
                key={cat.slug}
                href={href}
                className={`rounded-full px-3 py-1.5 text-sm transition-all duration-200 ${
                  isActive
                    ? "liquid-glass-pill font-medium text-dusty-pink-dark"
                    : "text-muted hover:bg-dusty-pink-light/40 hover:text-foreground"
                }`}
              >
                {cat.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Action & Theme Toggle (Desktop) */}
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {userEmail ? (
            <div className="flex items-center gap-2">
              <span
                title={userEmail}
                className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-dusty-pink-dark"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-muted hover:text-foreground disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                {isLoggingOut ? "Keluar..." : "Logout"}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="btn-animate liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium text-foreground"
            >
              <LogIn className="h-3.5 w-3.5 text-dusty-pink-dark" />
              Admin Login
            </Link>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            className="liquid-glass-pill inline-flex items-center justify-center rounded-full p-2 text-foreground"
          >
            {menuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Floating Glass Drawer */}
      {menuOpen && (
        <div className="liquid-glass-strong animate-liquid-in mx-auto mt-2.5 max-w-6xl rounded-3xl p-4 md:hidden">
          <nav className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className={`rounded-2xl px-3.5 py-2.5 text-sm transition-colors ${
                pathname === "/"
                  ? "liquid-glass-pill font-medium text-dusty-pink-dark"
                  : "text-muted hover:bg-dusty-pink-light/35 hover:text-foreground"
              }`}
            >
              Home
            </Link>
            {MEMORY_CATEGORIES.map((cat) => {
              const href = `/memories/${cat.slug}`;
              const isActive = pathname === href;
              return (
                <Link
                  key={cat.slug}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-2xl px-3.5 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "liquid-glass-pill font-medium text-dusty-pink-dark"
                      : "text-muted hover:bg-dusty-pink-light/35 hover:text-foreground"
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}

            <div className="mt-2 border-t border-border-soft/60 pt-3">
              {userEmail ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 truncate text-xs font-medium text-dusty-pink-dark">
                    <Heart className="h-3.5 w-3.5 shrink-0 fill-dusty-pink text-dusty-pink-dark" />
                    <span className="truncate">{userEmail}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="liquid-glass-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted hover:text-foreground"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="btn-animate liquid-glass-btn-primary flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-medium text-white dark:text-[#0c1320]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Admin Login
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
