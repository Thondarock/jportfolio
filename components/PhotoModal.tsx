"use client";

import { useEffect, useRef } from "react";
import { PhotoData } from "@/firebase/firestore";

interface Props {
  photo: PhotoData | null;
  onClose: () => void;
}

/**
 * Render description text with basic markdown-like formatting:
 * **bold**, *italic*, lines starting with - become bullets.
 */
function RichDescription({ text }: { text: string }) {
  const lines = text.split("\n").filter(Boolean);

  return (
    <div className="rich-text space-y-3">
      {lines.map((line, i) => {
        if (line.startsWith("- ")) {
          return (
            <ul key={i} className="list-disc list-inside">
              <li className="text-sm text-gray-600 leading-relaxed">
                {renderInline(line.slice(2))}
              </li>
            </ul>
          );
        }
        if (line.startsWith("## ")) {
          return (
            <h3 key={i} className="font-serif text-lg font-bold text-gray-900 mt-4">
              {line.slice(3)}
            </h3>
          );
        }
        return (
          <p key={i} className="text-sm text-gray-600 leading-relaxed">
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
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={i} className="italic text-amber-600">{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

export default function PhotoModal({ photo, onClose }: Props) {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!photo) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [photo, onClose]);

  if (!photo) return null;

  const hasContent = photo.description || photo.link;

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/75 backdrop-blur-sm"
      style={{ animation: "fadeIn 0.25s ease both" }}
      onClick={(e) => e.target === backdropRef.current && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
    >
      {/* Close button — always visible, top-right */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-50 w-9 h-9 flex items-center justify-center rounded-full bg-black/50 hover:bg-black/80 text-white transition-colors duration-200 shadow-lg"
        aria-label="Close photo"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
          <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
        </svg>
      </button>

      <div
        className="relative w-full max-w-5xl flex flex-col md:flex-row rounded-2xl overflow-hidden shadow-2xl"
        style={{ animation: "scaleIn 0.3s cubic-bezier(0.16,1,0.3,1) both", maxHeight: "92vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Image panel — FULL image, no cropping ────────────── */}
        <div
          className={`bg-black flex items-center justify-center overflow-hidden ${
            hasContent
              ? "md:w-[55%] max-h-[55vh] md:max-h-[92vh]"
              : "w-full max-h-[85vh]"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.imageURL}
            alt={photo.title}
            className="w-full h-full object-contain"
            style={{ maxHeight: "inherit" }}
          />
        </div>

        {/* ── Content panel — only if there's something to show ── */}
        {hasContent && (
          <div className="md:w-[45%] flex flex-col bg-white p-6 sm:p-8 overflow-y-auto">
            {/* Label */}
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-600 mb-3 block">
              Photography
            </span>

            {/* Title */}
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-gray-900 leading-tight mb-4">
              {photo.title}
            </h2>

            {/* Amber bar */}
            <div className="w-10 h-0.5 bg-amber-500 mb-5 rounded-full" />

            {/* Description */}
            {photo.description && (
              <div className="flex-1 mb-6">
                <RichDescription text={photo.description} />
              </div>
            )}

            {/* External link */}
            {photo.link && (
              <a
                href={photo.link}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex items-center gap-2 px-5 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-amber-600 transition-colors duration-200 self-start mb-4 shadow-sm"
              >
                View Project
                <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
                  <path d="M6 3H3a1 1 0 00-1 1v9a1 1 0 001 1h9a1 1 0 001-1v-3M9 2h5m0 0v5m0-5L8 9"
                    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            )}

            <button
              onClick={onClose}
              className="self-start text-xs text-gray-400 hover:text-gray-700 transition-colors duration-150 uppercase tracking-wider font-medium"
            >
              ← Back to Gallery
            </button>
          </div>
        )}

        {/* If no content: show title overlay at bottom of image */}
        {!hasContent && (
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent px-6 py-5">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-400 block mb-1">
              Photography
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-white leading-tight">
              {photo.title}
            </h2>
          </div>
        )}
      </div>
    </div>
  );
}
