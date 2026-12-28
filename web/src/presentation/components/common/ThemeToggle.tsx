"use client";

import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-border bg-surface-subtle opacity-50" />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle theme"
      className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-border bg-surface-subtle text-foreground hover:border-border-strong hover:bg-surface-elevated flex items-center justify-center transition-all duration-200 cursor-pointer select-none active:scale-95"
    >
      {isDark ? (
        <Sun className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-primary transition-transform duration-200" />
      ) : (
        <Moon className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-primary transition-transform duration-200" />
      )}
    </button>
  );
}
