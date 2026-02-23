"use client";

import { useEffect } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface GalleryLightboxProps {
    images: string[];
    currentIndex: number;
    isOpen: boolean;
    onClose: () => void;
    onPrev: () => void;
    onNext: () => void;
}

export default function GalleryLightbox({
    images,
    currentIndex,
    isOpen,
    onClose,
    onPrev,
    onNext,
}: GalleryLightboxProps) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowLeft") onPrev();
            if (e.key === "ArrowRight") onNext();
        };

        window.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "auto";
        };
    }, [isOpen, onClose, onPrev, onNext]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-sm transition-opacity">
            {/* Close button */}
            <button
                onClick={onClose}
                className="absolute right-6 top-6 z-10 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
                aria-label="Close lightbox"
            >
                <X size={24} />
            </button>

            {/* Navigation Buttons */}
            <button
                onClick={onPrev}
                className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 disabled:opacity-30"
                aria-label="Previous image"
            >
                <ChevronLeft size={32} />
            </button>

            <button
                onClick={onNext}
                className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20 disabled:opacity-30"
                aria-label="Next image"
            >
                <ChevronRight size={32} />
            </button>

            {/* Image Container */}
            <div className="relative h-full w-full max-w-5xl p-4 md:p-12">
                <div className="relative h-full w-full overflow-hidden rounded-xl">
                    <Image
                        src={images[currentIndex]}
                        alt={`Gallery image ${currentIndex + 1}`}
                        fill
                        className="object-contain"
                        priority
                    />
                </div>
            </div>

            {/* Counter */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-sm font-medium text-white/60">
                {currentIndex + 1} / {images.length}
            </div>
        </div>
    );
}
