// src/components/ListingPhotoGallery.tsx
import React, { useState } from "react";

interface ListingPhotoGalleryProps {
  /**
   * Full image URLs (already mapped to CDN).
   */
  images: string[];
  /**
   * For alt text / accessibility.
   */
  title: string;
}

const ListingPhotoGallery: React.FC<ListingPhotoGalleryProps> = ({
  images,
  title,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  // Nothing to show
  if (!images || images.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="aspect-[4/3] w-full bg-gray-100 flex items-center justify-center">
          <p className="text-sm text-gray-400">No photos available</p>
        </div>
      </div>
    );
  }

  const safeIndex =
    activeIndex >= 0 && activeIndex < images.length ? activeIndex : 0;
  const mainImageUrl = images[safeIndex];

  return (
    <div className="space-y-3">
      {/* HERO IMAGE */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="aspect-[4/3] w-full bg-gray-100">
          <img
            src={mainImageUrl}
            alt={title || "Listing photo"}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      {/* THUMBNAILS STRIP */}
      {images.length > 1 && (
        <div className="bg-white rounded-2xl shadow-sm p-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-gray-700">
              Photo gallery
            </h3>
            <p className="text-[11px] text-gray-500">
              {safeIndex + 1} / {images.length}
            </p>
          </div>

          {/* You can switch between a horizontal scroll or a grid.
             Here we do a responsive grid of thumbs. */}
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
            {images.map((url, idx) => (
              <button
                key={url + idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative aspect-square rounded-lg overflow-hidden border ${
                  idx === safeIndex
                    ? "border-indigo-500 ring-2 ring-indigo-500"
                    : "border-gray-200 hover:border-indigo-400"
                }`}
              >
                <img
                  src={url}
                  alt={`Photo ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ListingPhotoGallery;
