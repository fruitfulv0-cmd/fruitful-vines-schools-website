"use client";

import { useState } from "react";
import Image from "next/image";
import GalleryLightbox from "@/components/shared/GalleryLightbox";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Classroom", "Sports", "Events", "Laboratory", "Graduation"];

const GALLERY_DATA = [
  { src: "/assets/images/gallery/g-01.png", category: "Classroom" },
  { src: "/assets/images/gallery/g-02.png", category: "Sports" },
  { src: "/assets/images/gallery/g-03.png", category: "Events" },
  { src: "/assets/images/gallery/g-04.png", category: "Laboratory" },
  { src: "/assets/images/gallery/g-05.png", category: "Graduation" },
  { src: "/assets/images/gallery/g-06.png", category: "Classroom" },
  { src: "/assets/images/gallery/g-07.png", category: "Sports" },
  { src: "/assets/images/gallery/g-08.png", category: "Events" },
  { src: "/assets/images/gallery/g-09.png", category: "Laboratory" },
  { src: "/assets/images/gallery/g-10.png", category: "Graduation" },
  { src: "/assets/images/gallery/g-11.png", category: "Classroom" },
  { src: "/assets/images/gallery/g-12.png", category: "Sports" },
  { src: "/assets/images/gallery/g-13.png", category: "Events" },
  { src: "/assets/images/gallery/g-14.png", category: "Laboratory" },
  { src: "/assets/images/gallery/g-15.png", category: "Graduation" },
  { src: "/assets/images/gallery/g-16.png", category: "Classroom" },
  { src: "/assets/images/gallery/g-17.png", category: "Sports" },
  { src: "/assets/images/gallery/g-18.png", category: "Events" },
  { src: "/assets/images/gallery/g-19.png", category: "Laboratory" },
  { src: "/assets/images/gallery/g-20.png", category: "Graduation" },
  { src: "/assets/images/gallery/g-21.png", category: "Classroom" },
  { src: "/assets/images/gallery/g-22.png", category: "Sports" },
  { src: "/assets/images/gallery/g-23.png", category: "Events" },
  { src: "/assets/images/gallery/g-24.png", category: "Laboratory" },
];

export default function FacilitiesPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [displayCount, setDisplayCount] = useState(12);
  const [lightbox, setLightbox] = useState<{ isOpen: boolean; index: number }>({
    isOpen: false,
    index: 0,
  });

  const filteredGallery = activeCategory === "All"
    ? GALLERY_DATA
    : GALLERY_DATA.filter(item => item.category === activeCategory);

  const visibleGallery = filteredGallery.slice(0, displayCount);
  const hasMore = displayCount < filteredGallery.length;

  const openLightbox = (index: number) => {
    setLightbox({ isOpen: true, index });
  };

  const closeLightbox = () => {
    setLightbox({ ...lightbox, isOpen: false });
  };

  const prevImage = () => {
    setLightbox(prev => ({
      ...prev,
      index: (prev.index - 1 + filteredGallery.length) % filteredGallery.length
    }));
  };

  const nextImage = () => {
    setLightbox(prev => ({
      ...prev,
      index: (prev.index + 1) % filteredGallery.length
    }));
  };

  return (
    <>
      <section className="relative overflow-hidden py-24 text-navy dark:text-white">
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-white via-gray-50 to-[#f4eefc] dark:from-navy dark:to-primary" />
        <div className="section-shell text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary">Campus Experience</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold md:text-5xl">Facilities & Gallery</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-light dark:text-gray-300 md:text-base">
            From modern classrooms and science labs to vibrant sports fields, explore the
            learning environment that fosters excellence at Fruitful Vines.
          </p>
        </div>
      </section>

      <main className="section-shell pb-24">
        {/* Filters */}
        <div className="mb-12 flex flex-wrap justify-center gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setDisplayCount(12);
              }}
              className={cn(
                "rounded-full px-6 py-2.5 text-sm font-semibold transition-all duration-300",
                activeCategory === cat
                  ? "bg-navy text-white shadow-lg shadow-navy/20 dark:bg-primary dark:shadow-primary/20"
                  : "border border-navy/10 bg-white text-navy hover:bg-navy/5 dark:border-white/10 dark:bg-slate-900 dark:text-white dark:hover:bg-white/5"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleGallery.map((item, index) => (
            <div
              key={`${item.src}-${index}`}
              className="group relative aspect-square cursor-pointer overflow-hidden rounded-2xl bg-gray-100 shadow-md transition-all duration-500 hover:shadow-xl dark:bg-slate-800"
              onClick={() => openLightbox(index)}
            >
              <Image
                src={item.src}
                alt={`Fruitful Vines ${item.category}`}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-110"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <div className="absolute inset-0 bg-navy/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="flex h-full flex-col items-center justify-center p-6 text-white translate-y-4 transition-transform duration-300 group-hover:translate-y-0">
                  <span className="text-xs font-bold uppercase tracking-widest text-secondary">{item.category}</span>
                  <div className="mt-4 rounded-full bg-white/20 p-3 backdrop-blur-md">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Load More */}
        {hasMore && (
          <div className="mt-16 text-center">
            <button
              onClick={() => setDisplayCount(prev => prev + 12)}
              className="inline-flex items-center gap-2 rounded-full border border-navy/15 bg-white px-8 py-3.5 text-sm font-bold text-navy transition-all hover:bg-navy/5 hover:shadow-lg dark:border-white/20 dark:bg-slate-900 dark:text-white dark:hover:bg-white/10"
            >
              Load More Gallery
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        )}
      </main>

      <GalleryLightbox
        images={filteredGallery.map(i => i.src)}
        currentIndex={lightbox.index}
        isOpen={lightbox.isOpen}
        onClose={closeLightbox}
        onPrev={prevImage}
        onNext={nextImage}
      />
    </>
  );
}
