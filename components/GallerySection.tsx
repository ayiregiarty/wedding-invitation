"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

interface GalleryPhoto {
  src: string;
  alt: string;
  caption: string;
  tilt: string;
}

const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    src: "/images/gallery/background-3.jpg",
    alt: "Eninta and Lukas pre-wedding portrait",
    caption: "From this love, we step into our forever",
    tilt: "-rotate-1",
  },
  {
    src: "/images/gallery/background-4.jpg",
    alt: "Eninta and Lukas pre-wedding portrait",
    caption: "Side by side, today, tomorrow, and always",
    tilt: "-rotate-1",
  },
  {
    src: "/images/gallery/background-1.jpg",
    alt: "Pre-wedding moment at the venue",
    caption: "Through every season, I will be right here beside you",
    tilt: "rotate-1",
  },
  {
    src: "/images/gallery/background-2.jpg",
    alt: "Candid moment together",
    caption: "In your eyes, I found my home",
    tilt: "-rotate-1",
  },
];

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const currentPhoto = GALLERY_PHOTOS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? GALLERY_PHOTOS.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === GALLERY_PHOTOS.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <section className="px-6 py-16 bg-[#08101e] border-t border-white/10">
      <div className="text-center mb-8">
        <p className="text-[10px] tracking-[0.35em] uppercase text-white/60 mb-2">
          Moments Together
        </p>
        <h2 className="font-serif-editorial text-3xl text-white">
          Pre-Wedding Gallery
        </h2>
      </div>

      {/* Single Polaroid Frame */}
      <div className="relative max-w-[290px] mx-auto">
        <button
          type="button"
          onClick={() => setIsLightboxOpen(true)}
          aria-label={`View larger: ${currentPhoto.caption}`}
          className={`w-full bg-[#f4efe6] p-3 pb-7 rounded-sm shadow-[0_20px_45px_rgba(0,0,0,0.75)] transition-all duration-500 ease-out cursor-pointer group ${currentPhoto.tilt}`}
        >
          <div className="aspect-[4/5] w-full overflow-hidden bg-[#122136]">
            <img
              key={currentPhoto.src}
              src={currentPhoto.src}
              alt={currentPhoto.alt}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </div>
          <p className="font-serif-editorial italic text-xs text-[#08101e]/90 mt-3.5 px-2 leading-snug tracking-wide text-center">
            {currentPhoto.caption}
          </p>
        </button>

        {/* Subtle Side Step Controls */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous photo"
          className="absolute -left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#050911]/85 border border-white/20 text-white/80 hover:text-white flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next photo"
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#050911]/85 border border-white/20 text-white/80 hover:text-white flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Bullet Indicators */}
      <div className="flex items-center justify-center gap-2.5 mt-7">
        {GALLERY_PHOTOS.map((photo, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={photo.src}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={isActive ? "true" : "false"}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                isActive
                  ? "w-6 bg-white"
                  : "w-2 bg-white/30 hover:bg-white/60"
              }`}
            />
          );
        })}
      </div>

      {/* Lightbox Preview */}
      {isLightboxOpen && (
        <div
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-[#04070d]/90 backdrop-blur-sm flex items-center justify-center p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[400px] space-y-3"
          >
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close photo preview"
              className="ml-auto flex items-center justify-center w-9 h-9 rounded-full bg-white/10 text-white hover:bg-white/20 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="bg-[#f4efe6] p-3 pb-7 rounded-sm">
              <img
                src={currentPhoto.src}
                alt={currentPhoto.alt}
                className="w-full max-h-[68dvh] object-contain bg-[#050911]"
              />
              <p className="font-serif-editorial italic text-sm text-center text-[#08101e]/90 mt-3.5 px-3 leading-snug tracking-wide">
                {currentPhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
