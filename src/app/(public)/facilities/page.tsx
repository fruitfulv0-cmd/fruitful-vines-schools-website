import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Facilities",
  description: "Explore our campus life and facilities.",
};

const GALLERY = [
  "/assets/images/gallery/g-01.png",
  "/assets/images/gallery/g-07.png",
  "/assets/images/gallery/g-11.png",
  "/assets/images/gallery/g-17.png",
  "/assets/images/gallery/g-23.png",
  "/assets/images/gallery/g-31.png",
  "/assets/images/gallery/g-38.png",
  "/assets/images/gallery/g-47.png",
];

export default function FacilitiesPage() {
  return (
    <>
      <section className="section-shell py-16">
        <div className="rounded-3xl bg-white p-8 shadow-lg md:p-10 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Campus Experience</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold text-navy dark:text-white">Facilities & Gallery</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-light dark:text-gray-300">
            From classrooms and labs to collaborative spaces and play areas, our environment is
            designed for focused learning and healthy development.
          </p>
        </div>
      </section>

      <section className="section-shell pb-16">
        <div className="grid auto-rows-[220px] gap-4 md:grid-cols-3">
          {GALLERY.map((image, index) => (
            <div
              key={image}
              className={`relative overflow-hidden rounded-2xl shadow-md ${
                index % 5 === 0 ? "md:col-span-2" : ""
              }`}
            >
              <Image src={image} alt="Fruitful Vines facility" fill className="object-cover" />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
