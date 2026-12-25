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
    <header className="sticky top-0 z-40 border-b border-border-soft bg-background/90 backdrop-blur-md transition-colors">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="group flex items-center gap-1.5 font-serif text-2xl font-semibold tracking-tight text-foreground transition-opacity hover:opacity-80"
        >
          <span>our story</span>
          <span className="text-dusty-pink-dark transition-transform duration-300 group-hover:scale-125">
            .
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/"
            className={`text-sm transition-colors duration-200 ${
              pathname === "/"
                ? "font-medium text-dusty-pink-dark"
                : "text-muted hover:text-foreground"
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
                className={`text-sm transition-colors duration-200 ${
                  isActive
                    ? "font-medium text-dusty-pink-dark"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {cat.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Action & Theme Toggle (Desktop) */}
        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeToggle />
          {userEmail ? (
            <div className="flex items-center gap-2.5">
              <span
                title={userEmail}
                className="inline-flex items-center gap-1.5 rounded-full bg-dusty-pink-light px-3 py-1 text-xs font-medium text-dusty-pink-dark"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface px-3.5 py-1.5 text-xs font-medium text-muted hover:border-dusty-pink hover:text-foreground hover:shadow-sm disabled:opacity-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                {isLoggingOut ? "Keluar..." : "Logout"}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="btn-animate inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-cream px-4 py-1.5 text-xs font-medium text-foreground hover:border-dusty-pink hover:bg-dusty-pink-light hover:shadow-sm"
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
            className="inline-flex items-center justify-center rounded-full border border-border-soft bg-surface p-2 text-foreground transition-colors hover:bg-cream"
          >
            {menuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="animate-fade-in border-t border-border-soft bg-background px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className={`rounded-xl px-3 py-2 text-sm transition-colors ${
                pathname === "/"
                  ? "bg-dusty-pink-light font-medium text-dusty-pink-dark"
                  : "text-muted hover:bg-cream hover:text-foreground"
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
                  className={`rounded-xl px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-dusty-pink-light font-medium text-dusty-pink-dark"
                      : "text-muted hover:bg-cream hover:text-foreground"
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}

            <div className="mt-2 border-t border-border-soft pt-3">
              {userEmail ? (
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-dusty-pink-dark">
                    <Heart className="h-3.5 w-3.5 fill-dusty-pink text-dusty-pink-dark" />
                    Admin: {userEmail}
                  </span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border-soft px-3 py-1.5 text-xs font-medium text-muted hover:text-foreground"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="btn-animate flex w-full items-center justify-center gap-2 rounded-full bg-dusty-pink-light px-4 py-2 text-xs font-medium text-dusty-pink-dark hover:shadow-sm"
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
