"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";

const ABOUT_DROPDOWN = [
  { href: "/about", label: "About Us" },
  { href: "/about/our-team", label: "Our Team" },
];

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { label: "About Us", dropdown: ABOUT_DROPDOWN },
  { href: "/schools", label: "Our Schools" },
  { href: "/facilities", label: "Facilities" },
  { href: "/admissions", label: "Admissions" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
] as const;

export default function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isAboutActive = pathname.startsWith("/about");

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-0 flex justify-between items-center h-20">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold font-display text-xl">
            F
          </div>
          <span className="font-display font-bold text-xl text-primary dark:text-white">
            Fruitful Vines
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center space-x-1 text-sm font-medium">
          <Link
            href="/"
            className={cn(
              "px-3 py-2 rounded-md transition-colors",
              pathname === "/"
                ? "text-primary font-semibold"
                : "text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-secondary"
            )}
          >
            Home
          </Link>

          {/* About Us Dropdown */}
          <div
            className="relative"
            ref={dropdownRef}
            onMouseEnter={() => setAboutOpen(true)}
            onMouseLeave={() => setAboutOpen(false)}
          >
            <button
              className={cn(
                "flex items-center gap-1 px-3 py-2 rounded-md transition-colors",
                isAboutActive
                  ? "text-primary font-semibold"
                  : "text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-secondary"
              )}
              aria-haspopup="true"
              aria-expanded={aboutOpen}
            >
              About Us
              <ChevronDown
                size={14}
                className={cn("transition-transform duration-200", aboutOpen ? "rotate-180" : "")}
              />
            </button>

            {/* Dropdown panel */}
            <div
              className={cn(
                "absolute top-full left-0 mt-1 w-44 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden transition-all duration-200 origin-top",
                aboutOpen ? "opacity-100 scale-y-100 pointer-events-auto" : "opacity-0 scale-y-95 pointer-events-none"
              )}
            >
              {ABOUT_DROPDOWN.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "block px-4 py-3 text-sm transition-colors",
                    pathname === item.href
                      ? "bg-primary/5 text-primary font-semibold"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-primary"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {[
            { href: "/schools", label: "Our Schools" },
            { href: "/facilities", label: "Facilities" },
            { href: "/admissions", label: "Admissions" },
            { href: "/blog", label: "Blog" },
            { href: "/contact", label: "Contact" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "px-3 py-2 rounded-md transition-colors",
                pathname === link.href
                  ? "text-primary font-semibold"
                  : "text-gray-700 dark:text-gray-300 hover:text-primary dark:hover:text-secondary"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/portal"
            className="bg-primary hover:bg-primary-light text-white px-5 py-2 rounded-full text-sm font-medium transition-all shadow-md"
          >
            School Portal
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "md:hidden overflow-hidden transition-all duration-300",
          mobileOpen ? "max-h-screen pb-4" : "max-h-0"
        )}
      >
        <nav className="max-w-7xl mx-auto px-4 flex flex-col gap-1">
          <Link
            href="/"
            className="py-2.5 text-gray-700 dark:text-gray-300 hover:text-primary font-medium border-b border-gray-100 dark:border-gray-800"
            onClick={() => setMobileOpen(false)}
          >
            Home
          </Link>

          {/* About accordion */}
          <div className="border-b border-gray-100 dark:border-gray-800">
            <button
              className="w-full flex items-center justify-between py-2.5 text-gray-700 dark:text-gray-300 font-medium"
              onClick={() => setMobileAboutOpen(!mobileAboutOpen)}
            >
              <span>About Us</span>
              <ChevronDown
                size={16}
                className={cn("transition-transform duration-200", mobileAboutOpen ? "rotate-180" : "")}
              />
            </button>
            <div
              className={cn(
                "overflow-hidden transition-all duration-200",
                mobileAboutOpen ? "max-h-40" : "max-h-0"
              )}
            >
              {ABOUT_DROPDOWN.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block pl-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-primary"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {[
            { href: "/schools", label: "Our Schools" },
            { href: "/facilities", label: "Facilities" },
            { href: "/admissions", label: "Admissions" },
            { href: "/blog", label: "Blog" },
            { href: "/contact", label: "Contact" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="py-2.5 text-gray-700 dark:text-gray-300 hover:text-primary font-medium border-b border-gray-100 dark:border-gray-800"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/portal"
            className="mt-2 bg-primary text-white px-5 py-2.5 rounded-full text-center font-medium"
            onClick={() => setMobileOpen(false)}
          >
            School Portal
          </Link>
        </nav>
      </div>
    </header>
  );
}
