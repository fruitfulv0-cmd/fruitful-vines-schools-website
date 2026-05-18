import { siteMedia } from "@/lib/media/assetLinks";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";

const QUICK_LINKS = [
  { href: "/about", label: "About" },
  { href: "/schools", label: "Our Schools" },
  { href: "/facilities", label: "Facilities" },
  { href: "/admissions", label: "Admissions" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-navy/10 bg-white text-navy dark:border-white/10 dark:bg-navy dark:text-white">
      <div className="section-shell py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-full border border-navy/20 bg-white dark:border-white/30">
                <Image
                  src={siteMedia.footer.logo}
                  alt="Fruitful Vines logo"
                  fill
                  className="object-contain p-1"
                />
              </div>
              <div>
                <p className="font-display text-lg font-bold">Fruitful Vines Schools</p>
                <p className="text-xs uppercase tracking-[0.15em] text-muted-light dark:text-gray-300">Officially Fruitful Vines Comprehensive College</p>
              </div>
            </div>
            <div className="mb-4 flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-full border border-navy/20 bg-white dark:border-white/30">
                <Image
                  src={siteMedia.footer.logoPrep}
                  alt="Fruitful Vines Preparatory School NP logo"
                  fill
                  className="object-contain p-1"
                />
              </div>
              <div>
                <p className="font-display text-lg font-bold">Fruitful Vines Preparatory <br />NP School</p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted-light dark:text-gray-300">
              A faith-based learning community in Akobo, Ibadan focused on academic excellence,
              character formation, and future-ready students.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-primary dark:text-secondary">Navigate</h4>
            <ul className="space-y-2">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-light transition hover:text-navy dark:text-gray-300 dark:hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/portal/login" className="text-sm text-muted-light transition hover:text-navy dark:text-gray-300 dark:hover:text-white">
                  Student Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-primary dark:text-secondary">Contact</h4>
            <div className="space-y-4 text-sm text-muted-light dark:text-gray-300">
              <p className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 text-primary dark:text-secondary" />
                <span>Elewuro, Off Ojurin-Olorunda Road, Akobo, Ibadan, Oyo State, Nigeria</span>
              </p>
              <p className="flex items-start gap-2">
                <Phone size={16} className="mt-0.5 text-primary dark:text-secondary" />
                <span>
                  <a href="tel:+2347060449278" className="hover:text-navy dark:hover:text-white">+234 706 044 9278</a>
                  {" · "}
                  <span>Additional line: 0816 203 1717</span>
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Mail size={16} className="mt-0.5 text-primary dark:text-secondary" />
                <span>
                  <a href="mailto:fvcollege@gmail.com" className="hover:text-navy dark:hover:text-white">fvcollege@gmail.com</a>
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-navy/10 pt-5 text-center text-xs text-muted-light dark:border-white/15 dark:text-gray-400">
          © {new Date().getFullYear()} Fruitful Vines Schools. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
