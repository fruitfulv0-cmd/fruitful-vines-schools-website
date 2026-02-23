"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const saved = localStorage.getItem("theme");
    const dark = saved === "dark";
    console.log("[ThemeToggle] Initial mount. Saved:", saved, "Start dark:", dark);

    if (dark) {
      html.classList.add("dark");
    } else {
      html.classList.remove("dark");
    }

    setIsDark(dark);
    setMounted(true);
  }, []);

  function toggleTheme() {
    const html = document.documentElement;
    const next = !isDark;
    console.log("[ThemeToggle] Toggling. Next state dark?:", next);

    if (next) {
      html.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      html.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }

    setIsDark(next);
  }

  if (!mounted) {
    return <button className="h-9 w-9 rounded-full border border-gray-200" aria-hidden="true" />;
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="group relative inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-navy/15 bg-white text-navy transition-all hover:border-primary/30 hover:bg-navy/5 dark:border-white/20 dark:bg-slate-900 dark:text-white dark:hover:border-white/40 dark:hover:bg-white/10"
    >
      <div className="flex h-4 w-4 items-center justify-center transition-transform duration-500 group-hover:rotate-[360deg]">
        {isDark ? <Sun size={18} /> : <Moon size={18} />}
      </div>
    </button>
  );
}
