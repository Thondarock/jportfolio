"use client";

import { useEffect, useRef } from "react";
import { VideoData } from "@/firebase/firestore";

interface Props {
  video: VideoData | null;
  onClose: () => void;
}

function isYouTube(url: string) {
  return url.includes("youtube.com") || url.includes("youtu.be");
}

function getYouTubeEmbedUrl(url: string) {
  const match = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
  return match ? `https://www.youtube.com/embed/${match[1]}?autoplay=1` : url;
}

/** Render markdown-lite description: **bold**, *italic*, - bullets */
function RichDescription({ text }: { text: string }) {
  const lines = text.split("\n").filter(Boolean);
  return (
    <div className="space-y-2">
      {lines.map((line, i) => {
        if (line.startsWith("- ")) {
          return (
            <ul key={i} className="list-disc list-inside">
              <li className="text-sm text-gray-300 leading-relaxed">
                {renderInline(line.slice(2))}
              </li>
            </ul>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h3 key={i} className="font-serif text-base font-bold text-white mt-3">
              {line.slice(3)}
            </h3>
          );
        }
        return (
          <p key={i} className="text-sm text-gray-300 leading-relaxed">
            {renderInline(line)}
          </p>
        );
      })}
    </div>
  );
}

function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*"))
      return <em key={i} className="italic text-amber-400">{part.slice(1, -1)}</em>;
    return part;
  });
}

export default function VideoModal({ video, onClose }: Props) {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!video) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [video, onClose]);

  if (!video) return null;

  const isYT = isYouTube(video.videoURL);
  const hasDesc = Boolean(video.description);

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-5"
      style={{ animation: "fadeIn 0.2s ease both" }}
      onClick={(e) => e.target === backdropRef.current && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
    >
      <div
        className="relative w-full max-w-4xl bg-gray-950 rounded-2xl overflow-hidden shadow-2xl"
        style={{ animation: "scaleIn 0.28s cubic-bezier(0.16,1,0.3,1) both" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors duration-200"
          aria-label="Close video"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
            <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
          </svg>
        </button>

        {/* ── Video player ──────────────────────────────────────── */}
        <div className="aspect-video w-full bg-black">
          {isYT ? (
            <iframe
              src={getYouTubeEmbedUrl(video.videoURL)}
              title={video.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          ) : (
            <video
              src={video.videoURL}
              controls
              autoPlay
              className="w-full h-full"
            />
          )}
        </div>

        {/* ── Info panel ───────────────────────────────────────── */}
        <div className="px-5 sm:px-6 py-4 sm:py-5">
          {/* Label + Title */}
          <div className="mb-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-400">
              Cinema Portfolio
            </span>
          </div>
          <h2 className="font-serif text-lg sm:text-xl font-bold text-white leading-snug pr-10">
            {video.title}
          </h2>

          {/* Amber divider */}
          {hasDesc && (
            <div className="w-8 h-0.5 bg-amber-500 rounded-full mt-3 mb-4" />
          )}

          {/* Description */}
          {hasDesc && (
            <div className="max-h-40 overflow-y-auto pr-1 custom-scrollbar">
              <RichDescription text={video.description!} />
            </div>
          )}

          {/* Close link */}
          <button
            onClick={onClose}
            className="mt-4 text-xs text-gray-500 hover:text-gray-300 transition-colors duration-150 uppercase tracking-wider font-medium"
          >
            ← Close
          </button>
        </div>
      </div>
    </div>
  );
}
