import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="bg-navy dark:bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-white font-bold text-lg">
                F
              </div>
              <span className="text-lg font-bold">Fruitful Vines Schools</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Nurturing excellence from Crèche to College in Ibadan, Nigeria. We
              are committed to holistic education and character development.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold text-secondary mb-4 uppercase text-xs tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              {[
                { href: "/about", label: "About Us" },
                { href: "/schools", label: "Our Schools" },
                { href: "/admissions", label: "Admissions" },
                { href: "/blog", label: "Blog & News" },
                { href: "/contact", label: "Contact" },
                { href: "/portal", label: "Student Portal" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-gray-400 hover:text-secondary transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-secondary mb-4 uppercase text-xs tracking-wider">
              Contact Us
            </h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <MapPin size={16} className="mt-0.5 text-primary flex-shrink-0" />
                <span>
                  Elewuro Area, Off Akobo-Olorunda Road,
                  <br />
                  Ibadan, Oyo State.
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-primary flex-shrink-0" />
                <span>(+234) 706 044 9278 | 0816 203 1717</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-primary flex-shrink-0" />
                <span>info@fruitfulvines.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-10 pt-6 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} Fruitful Vines Schools. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
