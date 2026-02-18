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
    <footer className="mt-16 bg-navy text-white">
      <div className="section-shell py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-full border border-white/30 bg-white">
                <Image
                  src="/assets/logos/Fruitful-Logo-2-300x240.png"
                  alt="Fruitful Vines logo"
                  fill
                  className="object-contain p-1"
                />
              </div>
              <div>
                <p className="font-display text-lg font-bold">Fruitful Vines Schools</p>
                <p className="text-xs uppercase tracking-[0.15em] text-gray-300">Crèche to College</p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-gray-300">
              A faith-driven learning community in Ibadan focused on academic excellence,
              character formation, and future-ready students.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Navigate</h4>
            <ul className="space-y-2">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-gray-300 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/portal/login" className="text-sm text-gray-300 transition hover:text-white">
                  Student Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Contact</h4>
            <div className="space-y-4 text-sm text-gray-300">
              <p className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 text-secondary" />
                Elewuro Area, Off Akobo-Olorunda Road, Ibadan, Oyo State.
              </p>
              <p className="flex items-start gap-2">
                <Phone size={16} className="mt-0.5 text-secondary" />
                (+234) 706 044 9278, 0816 203 1717
              </p>
              <p className="flex items-start gap-2">
                <Mail size={16} className="mt-0.5 text-secondary" />
                info@fruitfulvines.com
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-5 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} Fruitful Vines Schools. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
