"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { siteMedia } from "@/lib/media/assetLinks";
import { cn } from "@/lib/utils";
import ThemeToggle from "./ThemeToggle";

const ABOUT_DROPDOWN = [
  { href: "/about", label: "About Us" },
  { href: "/about/our-team", label: "Our Team" },
];

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/schools", label: "Our Schools" },
  { href: "/facilities", label: "Facilities" },
  { href: "/admissions", label: "Admissions" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);

  const isAboutActive = pathname.startsWith("/about");

  return (
    <header className="sticky top-0 z-50 border-b border-primary/15 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-[rgba(7,13,30,0.82)]">
      <div className="section-shell flex h-20 items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="relative h-20 w-20 overflow-hidden">
            <Image
              src={siteMedia.header.logo}
              alt="Fruitful Vines logo"
              fill
              className="object-contain dark:hidden"
              priority
            />
            <Image
              src={siteMedia.header.logoDark}
              alt="Fruitful Vines logo"
              fill
              className="hidden object-contain dark:block"
              priority
            />
          </div>
          <div>
            <p className="font-display text-lg font-extrabold leading-tight text-primary dark:text-white">Fruitful Vines</p>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary dark:text-primary-darkMode">Schools</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link
            href="/"
            className={cn(
              "rounded-full px-4 py-2 text-sm font-semibold transition",
              pathname === "/" ? "bg-navy text-white dark:bg-white dark:text-[#07111F]" : "text-navy hover:bg-navy/10 dark:text-[#E5E7EB] dark:hover:bg-white/10"
            )}
          >
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setAboutOpen(true)}
            onMouseLeave={() => setAboutOpen(false)}
          >
            <button
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition",
                isAboutActive ? "bg-navy text-white dark:bg-white dark:text-[#07111F]" : "text-navy hover:bg-navy/10 dark:text-[#E5E7EB] dark:hover:bg-white/10"
              )}
              aria-expanded={aboutOpen}
              aria-haspopup="true"
            >
              About
              <ChevronDown size={14} className={cn("transition", aboutOpen && "rotate-180")} />
            </button>
            <div className="absolute left-0 top-full w-44 pt-1">
              <div
                className={cn(
                  "rounded-xl border border-primary/15 bg-white p-1 shadow-xl transition dark:border-white/10 dark:bg-[#0f172a]",
                  aboutOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
                )}
              >
                {ABOUT_DROPDOWN.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "block rounded-lg px-3 py-2 text-sm font-medium transition",
                      pathname === item.href ? "bg-navy text-white dark:bg-white dark:text-[#07111F]" : "text-navy hover:bg-navy/5 dark:text-[#E5E7EB] dark:hover:bg-white/10"
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {NAV_LINKS.slice(1).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition",
                pathname === link.href ? "bg-navy text-white dark:bg-white dark:text-[#07111F]" : "text-navy hover:bg-navy/10 dark:text-[#E5E7EB] dark:hover:bg-white/10"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <ThemeToggle />
        </div>

        <div className="hidden md:block">
          <Link href="/portal/login" className="brand-btn-primary px-5 py-2.5 text-sm dark:bg-white dark:text-[#07111F] dark:hover:bg-primary-darkMode dark:hover:text-white">
            School Portal
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            className="rounded-lg border border-navy/15 p-2 text-navy dark:border-white/20 dark:text-white"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <div className={cn("overflow-hidden transition-all md:hidden", mobileOpen ? "max-h-[36rem]" : "max-h-0")}>
        <div className="section-shell border-t border-gray-100 py-4 dark:border-white/10">
          <div className="flex flex-col gap-1">
            <Link href="/" className="rounded-lg px-3 py-2 font-medium text-navy dark:text-white" onClick={() => setMobileOpen(false)}>
              Home
            </Link>
            <button
              className="flex items-center justify-between rounded-lg px-3 py-2 font-medium text-navy dark:text-white"
              onClick={() => setMobileAboutOpen((v) => !v)}
            >
              About
              <ChevronDown size={16} className={cn("transition", mobileAboutOpen && "rotate-180")} />
            </button>
            <div className={cn("overflow-hidden pl-3 transition-all", mobileAboutOpen ? "max-h-24" : "max-h-0")}>
              {ABOUT_DROPDOWN.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block py-1.5 text-sm text-muted-light dark:text-gray-300"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            {NAV_LINKS.slice(1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 font-medium text-navy dark:text-white"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/portal/login"
              className="mt-2 rounded-lg bg-navy px-3 py-2 text-center font-semibold text-white"
              onClick={() => setMobileOpen(false)}
            >
              School Portal
            </Link>
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-white/10">
              <span className="text-sm font-medium text-navy dark:text-white">Switch Theme</span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    </header >
  );
}
