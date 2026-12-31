"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { THEME_STORAGE_KEY } from "@/lib/constants";

type ThemeMode = "light" | "dark" | "unknown";

const listeners = new Set<() => void>();

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getClientSnapshot(): ThemeMode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function getServerSnapshot(): ThemeMode {
  return "unknown";
}

function notifyThemeChange() {
  for (const listener of listeners) {
    listener();
  }
}

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const theme = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const isDark = theme === "dark";

  function handleToggle() {
    const nextDark = !isDark;
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextDark ? "dark" : "light");
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    notifyThemeChange();
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-label={isDark ? "Ganti ke Cream Look" : "Ganti ke Obsidian Dark"}
        title={isDark ? "Cream Look" : "Obsidian Dark"}
        className="flex h-9 w-9 items-center justify-center rounded-full text-[#161918]/75 transition hover:bg-[#161918]/[0.06] hover:text-[#161918] dark:text-[#f2f1ec]/75 dark:hover:bg-white/[0.08] dark:hover:text-white cursor-pointer"
      >
        {theme === "unknown" ? (
          <span className="h-4 w-4" />
        ) : isDark ? (
          <Sun className="h-4 w-4 text-amber-300" />
        ) : (
          <Moon className="h-4 w-4 text-[#137a6d]" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Ganti ke Cream Look" : "Ganti ke Obsidian Dark"}
      title={isDark ? "Cream Look" : "Obsidian Dark"}
      className="inline-flex items-center gap-2 rounded-full border border-[#161918]/12 bg-white/75 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#161918]/85 backdrop-blur-md transition hover:border-[#161918]/25 hover:bg-white focus:outline-none focus:ring-2 focus:ring-[#137a6d]/30 dark:border-white/12 dark:bg-white/[0.04] dark:text-[#f2f1ec]/85 dark:hover:border-white/25 dark:hover:bg-white/[0.08] cursor-pointer"
    >
      {theme === "unknown" ? (
        <span className="h-3.5 w-3.5" />
      ) : isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-300" />
          <span className="hidden sm:inline">Cream Look</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-[#137a6d]" />
          <span className="hidden sm:inline">Obsidian</span>
        </>
      )}
    </button>
  );
}
