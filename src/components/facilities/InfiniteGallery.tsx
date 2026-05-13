"use client";

import {
  GALLERY_IMAGE_COUNT,
  galleryImage,
  getGalleryCategory,
  type GalleryCategory,
} from "@/lib/media/assetLinks";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const INITIAL_BATCH = 8;
const LOAD_BATCH = 6;
const CATEGORIES: GalleryCategory[] = ["School", "Sports", "Activities"];

export default function InfiniteGallery() {
  const allImages = useMemo(
    () =>
      Array.from({ length: GALLERY_IMAGE_COUNT }, (_, i) => ({
        index: i + 1,
        src: galleryImage(i + 1),
        category: getGalleryCategory(i + 1),
      })),
    []
  );

  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory | null>(null);
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const loaderRef = useRef<HTMLDivElement | null>(null);

  const filteredImages = useMemo(
    () => (selectedCategory ? allImages.filter((img) => img.category === selectedCategory) : allImages),
    [selectedCategory, allImages]
  );

  const displayedImages = filteredImages.slice(0, visibleCount);
  const hasMore = visibleCount < filteredImages.length;

  useEffect(() => {
    setVisibleCount(INITIAL_BATCH);
  }, [selectedCategory]);

  useEffect(() => {
    if (!hasMore || !loaderRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setVisibleCount((prev) => Math.min(prev + LOAD_BATCH, filteredImages.length));
      },
      { rootMargin: "240px" }
    );

    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, filteredImages.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % filteredImages.length));
      if (event.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + filteredImages.length) % filteredImages.length));
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex, filteredImages.length]);

  function goNext() {
    setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % filteredImages.length));
  }

  function goPrev() {
    setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + filteredImages.length) % filteredImages.length));
  }

  return (
    <>
      <div className="mx-auto max-w-5xl">
        {/* Filter buttons */}
        <div className="mb-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={`rounded-full px-6 py-2 font-medium transition ${
              selectedCategory === null
                ? "bg-primary text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-6 py-2 font-medium transition ${
                selectedCategory === category
                  ? "bg-primary text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {displayedImages.map((img, index) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-0.5"
            >
              <Image
                src={img.src}
                alt={`Gallery image ${img.index}`}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
                sizes="(max-width: 640px) 100vw, 50vw"
              />
            </button>
          ))}
        </div>
      </div>

      {hasMore && (
        <div ref={loaderRef} className="py-8 text-center text-sm font-medium text-muted-light dark:text-gray-300">
          Loading more photos...
        </div>
      )}

      {activeIndex !== null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4">
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Close image"
          >
            <X size={18} />
          </button>

          <button
            type="button"
            onClick={goPrev}
            className="absolute left-3 rounded-full bg-white/15 p-2 text-white hover:bg-white/25 sm:left-6"
            aria-label="Previous image"
          >
            <ChevronLeft size={20} />
          </button>

          <div className="relative h-[75vh] w-full max-w-5xl overflow-hidden rounded-xl">
            <Image
              src={filteredImages[activeIndex].src}
              alt={`Gallery image ${filteredImages[activeIndex].index}`}
              fill
              className="object-contain"
              sizes="100vw"
              priority
            />
          </div>

          <button
            type="button"
            onClick={goNext}
            className="absolute right-3 rounded-full bg-white/15 p-2 text-white hover:bg-white/25 sm:right-6"
            aria-label="Next image"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </>
  );
}
