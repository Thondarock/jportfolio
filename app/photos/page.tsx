"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PhotoModal from "@/components/PhotoModal";
import CinemaQuote from "@/components/CinemaQuote";
import { getPhotos, PhotoData } from "@/firebase/firestore";

function SkeletonCard() {
  return (
    <div className="mb-4 break-inside-avoid rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm">
      <div className="skeleton w-full" style={{ height: "180px" }} />
      <div className="p-3 space-y-2">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
    </div>
  );
}

export default function PhotosPage() {
  const [photos, setPhotos]   = useState<PhotoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [selected, setSelected] = useState<PhotoData | null>(null);

  function load() {
    setLoading(true);
    setError(null);
    getPhotos()
      .then(setPhotos)
      .catch(() => setError("Failed to load photos. Please try again later."))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  return (
    <>
      <Navbar />

      <main className="flex-grow pt-20 sm:pt-24 pb-16 sm:pb-20 px-4 sm:px-6 md:px-12 max-w-6xl mx-auto w-full">

        {/* ── Page header ─────────────────────────────────────── */}
        <div
          className="pt-6 sm:pt-10 mb-8 sm:mb-10"
          style={{ animation: "fadeUp 0.65s cubic-bezier(0.16,1,0.3,1) both" }}
        >
          <div className="flex items-center gap-3 mb-2 sm:mb-3">
            <div className="w-7 h-px bg-amber-500" />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-amber-600">
              Visual Work
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                Photography
              </h1>
              <p className="text-sm sm:text-base text-gray-500 mt-2 sm:mt-3 max-w-lg leading-relaxed">
                A curated selection of visual work.{" "}
                <span className="text-gray-700 font-medium">Click any image</span>{" "}
                to explore the story behind it.
              </p>
            </div>
            {!loading && photos.length > 0 && (
              <span className="self-start sm:self-auto shrink-0 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold rounded-full">
                {photos.length} {photos.length === 1 ? "work" : "works"}
              </span>
            )}
          </div>
        </div>

        {/* ── Cinema quote ──────────────────────────────────── */}
        <div
          className="mb-8 sm:mb-12"
          style={{ animation: "fadeUp 0.65s 0.1s cubic-bezier(0.16,1,0.3,1) both" }}
        >
          <CinemaQuote
            quote="A photograph is a secret about a secret. The more it tells you, the less you know."
            author="Diane Arbus"
            delay="0.2s"
          />
        </div>

        {/* ── Loading ───────────────────────────────────────── */}
        {loading && (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 sm:gap-6">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* ── Error ─────────────────────────────────────────── */}
        {error && !loading && (
          <div className="flex flex-col items-center justify-center py-20 sm:py-28 gap-3 text-center px-4">
            <span className="text-5xl">😔</span>
            <p className="font-serif text-xl font-bold text-gray-900">Something went wrong</p>
            <p className="text-sm text-gray-500 max-w-xs sm:max-w-sm">{error}</p>
            <button
              id="photos-retry-btn"
              onClick={load}
              className="btn-press mt-2 px-5 py-2.5 text-sm font-semibold bg-gray-900 text-white rounded-xl hover:bg-amber-600 transition-colors duration-200"
            >
              Try again
            </button>
          </div>
        )}

        {/* ── Empty ─────────────────────────────────────────── */}
        {!loading && !error && photos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 sm:py-28 gap-3 text-center">
            <span className="text-5xl">🖼</span>
            <p className="font-serif text-xl font-bold text-gray-900">No photos yet</p>
            <p className="text-sm text-gray-500">
              Add some from the{" "}
              <a href="/admin" className="text-amber-600 underline hover:text-amber-700 transition-colors">
                admin panel
              </a>.
            </p>
          </div>
        )}

        {/* ── Masonry grid ──────────────────────────────────── */}
        {!loading && !error && photos.length > 0 && (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 sm:gap-6">
            {photos.map((photo, i) => (
              <button
                key={photo.id}
                id={`photo-card-${photo.id}`}
                onClick={() => setSelected(photo)}
                className="btn-press group w-full mb-4 sm:mb-6 break-inside-avoid text-left rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm hover:shadow-xl hover:border-amber-300 transition-all duration-300"
                style={{ animation: `fadeUp 0.6s ${i * 60}ms cubic-bezier(0.16,1,0.3,1) both` }}
                aria-label={`View ${photo.title}`}
              >
                <div className="relative overflow-hidden bg-gray-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.imageURL}
                    alt={photo.title}
                    className="w-full h-auto block group-hover:scale-[1.03] transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
                    <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 scale-75 group-hover:scale-100 w-10 h-10 rounded-full bg-white/95 flex items-center justify-center shadow-md">
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                        <path d="M10 6H6M8 4V8M13 13L10 10M11 6.5C11 9 9 11 6.5 11C4 11 2 9 2 6.5C2 4 4 2 6.5 2C9 2 11 4 11 6.5Z"
                          stroke="#111" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="px-3 sm:px-4 py-3">
                  <p className="font-serif font-bold text-gray-900 text-sm sm:text-base leading-snug group-hover:text-amber-700 transition-colors duration-200">
                    {photo.title}
                  </p>
                  {photo.description ? (
                    <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {photo.description.replace(/\*\*|##|\*/g, "")}
                    </p>
                  ) : (
                    <p className="text-xs text-gray-400 mt-1 italic">Click to explore →</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ── Bottom quote ──────────────────────────────────── */}
        {!loading && !error && photos.length > 0 && (
          <div className="mt-12 sm:mt-16 text-center animate-fade-up delay-300 px-4">
            <p className="font-serif text-lg sm:text-xl md:text-2xl text-gray-400 italic">
              &ldquo;Light is the most important person in the picture.&rdquo;
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-widest text-amber-500">
              — Claude Monet
            </p>
          </div>
        )}
      </main>

      <Footer />
      <PhotoModal photo={selected} onClose={() => setSelected(null)} />
    </>
  );
}
