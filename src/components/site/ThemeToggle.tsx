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
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-navy/15 bg-white text-navy transition hover:bg-navy/5 dark:border-white/20 dark:bg-slate-900 dark:text-white dark:hover:bg-white/10"
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
