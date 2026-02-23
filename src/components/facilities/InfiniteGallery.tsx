"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const TOTAL_IMAGES = 49;
const INITIAL_BATCH = 8;
const LOAD_BATCH = 6;

export default function InfiniteGallery() {
  const images = useMemo(
    () =>
      Array.from({ length: TOTAL_IMAGES }, (_, i) =>
        `/assets/images/gallery/g-${String(i + 1).padStart(2, "0")}.png`
      ),
    []
  );

  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const loaderRef = useRef<HTMLDivElement | null>(null);

  const hasMore = visibleCount < images.length;

  useEffect(() => {
    if (!hasMore || !loaderRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setVisibleCount((prev) => Math.min(prev + LOAD_BATCH, images.length));
      },
      { rootMargin: "240px" }
    );

    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, images.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % images.length));
      if (event.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + images.length) % images.length));
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex, images.length]);

  function goNext() {
    setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % images.length));
  }

  function goPrev() {
    setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + images.length) % images.length));
  }

  return (
    <>
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {images.slice(0, visibleCount).map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-white shadow-md transition hover:-translate-y-0.5"
            >
              <Image
                src={src}
                alt={`Gallery image ${index + 1}`}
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
              src={images[activeIndex]}
              alt={`Gallery image ${activeIndex + 1}`}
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
