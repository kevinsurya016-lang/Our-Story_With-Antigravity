"use client";

import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const toggleTheme = () => {
    const root = document.documentElement;
    const nextIsDark = !root.classList.contains("dark");
    root.classList.toggle("dark", nextIsDark);
    try {
      localStorage.setItem("our-story-theme", nextIsDark ? "dark" : "light");
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      title="Ganti Mode Terang / Gelap"
      className="liquid-glass-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground"
    >
      <Moon className="h-4 w-4 text-dusty-pink-dark dark:hidden" />
      <Sun className="hidden h-4 w-4 text-dusty-pink-dark dark:block" />
    </button>
  );
}
