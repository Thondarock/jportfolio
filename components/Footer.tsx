"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPortfolio, PortfolioData } from "@/firebase/firestore";

function igHandle(raw: string): string {
  try {
    const url = raw.startsWith("http") ? new URL(raw) : null;
    if (url) return url.pathname.replace(/^\//, "").replace(/\/$/, "");
  } catch { /* not a valid URL */ }
  return raw.replace(/^@/, "").split("?")[0].replace(/\/$/, "");
}

function igURL(raw: string): string {
  const handle = igHandle(raw);
  return `https://www.instagram.com/${handle}/`;
}

export default function Footer() {
  const [profile, setProfile] = useState<Partial<PortfolioData>>({});

  useEffect(() => {
    getPortfolio().then((p) => { if (p) setProfile(p); });
  }, []);

  const year      = new Date().getFullYear();
  const email     = profile.email     ?? "hello@portfolio.com";
  const linkedin  = profile.linkedin;
  const instagram = profile.instagram;
  const name      = profile.name      ?? "Portfolio";

  return (
    <footer className="w-full border-t border-gray-200 bg-white font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-12 py-10 sm:py-12">

        {/* ── Cinema quote ──────────────────── */}
        <div className="mb-8 sm:mb-10 pb-8 sm:pb-10 border-b border-gray-100 text-center px-2">
          <p className="font-serif text-base sm:text-lg md:text-xl text-gray-500 italic">
            &ldquo;Cinema is passion — every frame a heartbeat.&rdquo;
          </p>
          <p className="mt-1.5 text-xs font-bold uppercase tracking-[0.14em] text-amber-500">
            Cinema Is Passion
          </p>
        </div>

        {/* ── 3-col layout: stacks on mobile, row on md ─ */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-10 md:gap-0 md:flex md:justify-between md:items-start">

          {/* Brand — spans full width on very small, 1 col on sm, auto on md */}
          <div className="col-span-2 sm:col-span-1 max-w-xs">
            <Link
              href="/"
              className="font-serif text-xl font-bold text-gray-900 hover:text-amber-600 transition-colors duration-200 block mb-2"
            >
              {name}
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed">
              Crafting visual stories, one frame at a time.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3 sm:mb-4">
              Navigate
            </p>
            <div className="flex flex-col gap-2">
              {[
                { href: "/",        label: "About"   },
                { href: "/photos",  label: "Photos"  },
                { href: "/videos",  label: "Videos"  },
                { href: "/contact", label: "Contact" },
              ].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="text-sm text-gray-600 hover:text-amber-600 transition-colors duration-150"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Connect */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3 sm:mb-4">
              Connect
            </p>
            <div className="flex flex-col gap-2.5">
              <a
                href={`mailto:${email}`}
                className="text-sm text-gray-600 hover:text-amber-600 transition-colors duration-150 flex items-center gap-2 min-w-0"
              >
                <span>✉️</span>
                <span className="truncate">{email}</span>
              </a>
              {linkedin && (
                <a
                  href={linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-600 hover:text-amber-600 transition-colors duration-150 flex items-center gap-2"
                >
                  <span>💼</span> LinkedIn
                </a>
              )}
              {instagram && (
                <a
                  href={igURL(instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-600 hover:text-amber-600 transition-colors duration-150 flex items-center gap-2"
                >
                  <span>📷</span> @{igHandle(instagram)}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-3">
          <span className="text-xs text-gray-400 text-center sm:text-left">
            © {year} {name}. All rights reserved.
          </span>
          <span className="text-xs text-gray-400">Built with Next.js &amp; Firebase</span>
        </div>
      </div>
    </footer>
  );
}
