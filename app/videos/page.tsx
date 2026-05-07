"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VideoModal from "@/components/VideoModal";
import CinemaQuote from "@/components/CinemaQuote";
import { getVideos, VideoData } from "@/firebase/firestore";

function SkeletonCard() {
  return (
    <div className="rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm">
      <div className="skeleton aspect-video w-full" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-4 w-3/4 rounded" />
      </div>
    </div>
  );
}

export default function VideosPage() {
  const [videos, setVideos]   = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [selected, setSelected] = useState<VideoData | null>(null);

  function load() {
    setLoading(true);
    setError(null);
    getVideos()
      .then(setVideos)
      .catch(() => setError("Failed to load videos. Please try again later."))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  return (
    <>
      <Navbar />

      <main className="flex-grow pt-20 sm:pt-24 pb-16 sm:pb-20 px-4 sm:px-6 md:px-12 max-w-6xl mx-auto w-full">

        {/* ── Page header ──────────────────────────────────────── */}
        <div
          className="pt-6 sm:pt-10 mb-8 sm:mb-10"
          style={{ animation: "fadeUp 0.65s cubic-bezier(0.16,1,0.3,1) both" }}
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-7 h-px bg-amber-500" />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-amber-600">
              Motion Work
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                Videos
              </h1>
              <p className="text-sm sm:text-base text-gray-500 mt-2 sm:mt-3 max-w-lg leading-relaxed">
                Film, motion design, and video production.{" "}
                <span className="text-gray-700 font-medium">Click to play.</span>
              </p>
            </div>
            {!loading && videos.length > 0 && (
              <span className="self-start sm:self-auto shrink-0 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold rounded-full">
                {videos.length} {videos.length === 1 ? "video" : "videos"}
              </span>
            )}
          </div>
        </div>

        {/* ── Cinema quote ─────────────────────────────────────── */}
        <div
          className="mb-8 sm:mb-12"
          style={{ animation: "fadeUp 0.65s 0.1s cubic-bezier(0.16,1,0.3,1) both" }}
        >
          <CinemaQuote
            quote="Cinema is the art of showing nothing. It's the art of suggestion."
            author="Michelangelo Antonioni"
            delay="0.2s"
          />
        </div>

        {/* ── Loading ───────────────────────────────────────────── */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* ── Error ─────────────────────────────────────────────── */}
        {error && !loading && (
          <div
            className="flex flex-col items-center justify-center py-20 sm:py-28 gap-3 text-center px-4"
            style={{ animation: "scaleIn 0.4s cubic-bezier(0.16,1,0.3,1) both" }}
          >
            <span className="text-5xl">😔</span>
            <p className="font-serif text-xl font-bold text-gray-900">Something went wrong</p>
            <p className="text-sm text-gray-500">{error}</p>
            <button
              id="videos-retry-btn"
              onClick={load}
              className="btn-press mt-2 px-5 py-2.5 text-sm font-semibold bg-gray-900 text-white rounded-xl hover:bg-amber-600 transition-colors duration-200"
            >
              Try again
            </button>
          </div>
        )}

        {/* ── Empty ─────────────────────────────────────────────── */}
        {!loading && !error && videos.length === 0 && (
          <div
            className="flex flex-col items-center justify-center py-20 sm:py-28 gap-3 text-center"
            style={{ animation: "scaleIn 0.4s cubic-bezier(0.16,1,0.3,1) both" }}
          >
            <span className="text-5xl">🎬</span>
            <p className="font-serif text-xl font-bold text-gray-900">No videos yet</p>
            <p className="text-sm text-gray-500">
              Add some from the{" "}
              <a href="/admin" className="text-amber-600 underline hover:text-amber-700 transition-colors">
                admin panel
              </a>
              .
            </p>
          </div>
        )}

        {/* ── Video grid ────────────────────────────────────────── */}
        {!loading && !error && videos.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {videos.map((video, i) => (
              <button
                key={video.id}
                id={`video-card-${video.id}`}
                onClick={() => setSelected(video)}
                className="btn-press group text-left rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm hover:shadow-xl hover:border-amber-300 transition-all duration-300"
                style={{ animation: `fadeUp 0.6s ${i * 60}ms cubic-bezier(0.16,1,0.3,1) both` }}
                aria-label={`Play ${video.title}`}
              >
                {/* Thumbnail — 16:9 for video */}
                <div className="relative aspect-video bg-gray-100 overflow-hidden">
                  {video.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
                      <span className="text-5xl text-gray-300">🎬</span>
                    </div>
                  )}
                  {/* Play overlay */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-all duration-300">
                    <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 scale-75 group-hover:scale-100 w-14 h-14 rounded-full bg-white/95 shadow-xl flex items-center justify-center">
                      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                        <path d="M8 5.5L17 11L8 16.5V5.5Z" fill="#111" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Card body */}
                <div className="px-4 py-3">
                  <p className="font-serif font-bold text-gray-900 text-base leading-snug group-hover:text-amber-700 transition-colors duration-200 truncate">
                    {video.title}
                  </p>
                  {video.description ? (
                    <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {video.description.replace(/\*\*|##|\*/g, "")}
                    </p>
                  ) : (
                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                      <span>▶</span>
                      <span>Click to play</span>
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ── Bottom quote ──────────────────────────────────────── */}
        {!loading && !error && videos.length > 0 && (
          <div className="mt-12 sm:mt-16 text-center animate-fade-up delay-300 px-4">
            <p className="font-serif text-lg sm:text-xl md:text-2xl text-gray-400 italic">
              &ldquo;Film is a mirror that reflects the passions of those who create it.&rdquo;
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-widest text-amber-500">
              — Ingmar Bergman
            </p>
          </div>
        )}
      </main>

      <Footer />
      <VideoModal video={selected} onClose={() => setSelected(null)} />
    </>
  );
}
