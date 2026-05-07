"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CinemaQuote from "@/components/CinemaQuote";
import { useState, useEffect } from "react";
import { getPortfolio, PortfolioData } from "@/firebase/firestore";

const FALLBACK_EMAIL = "jagadeeshch8712@gmail.com";

const inputCls =
  "w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all duration-200";

function igHandle(raw: string): string {
  try {
    const url = raw.startsWith("http") ? new URL(raw) : null;
    if (url) return url.pathname.replace(/^\//, "").replace(/\/$/, "");
  } catch { /* not a URL */ }
  return raw.replace(/^@/, "").split("?")[0].replace(/\/$/, "");
}

function igURL(raw: string): string {
  return `https://www.instagram.com/${igHandle(raw)}/`;
}

// ── Social card ───────────────────────────────────────────────────────────────

interface SocialCardProps {
  id: string;
  href: string;
  target?: "_blank";
  gradient: string;
  headerIcon: React.ReactNode;
  headerLabel: string;
  avatarContent: React.ReactNode;
  username: string;
  subtext: string;
  arrowBg: string; // inline style background for arrow button
}

function SocialCard({
  id, href, target, gradient, headerIcon, headerLabel,
  avatarContent, username, subtext, arrowBg,
}: SocialCardProps) {
  return (
    <a
      id={id}
      href={href}
      target={target}
      rel="noopener noreferrer"
      className="group block rounded-2xl overflow-hidden border border-gray-200 hover:border-transparent hover:shadow-xl transition-all duration-300"
    >
      {/* Gradient header */}
      <div
        className="h-11 w-full flex items-center justify-between px-4"
        style={{ background: gradient }}
      >
        {headerIcon}
        <span className="text-white text-xs font-bold tracking-wider">{headerLabel}</span>
        <svg viewBox="0 0 20 20" fill="white" className="w-4 h-4 opacity-80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200">
          <path fillRule="evenodd" d="M5.22 14.78a.75.75 0 001.06 0l7.22-7.22v5.69a.75.75 0 001.5 0v-7.5a.75.75 0 00-.75-.75h-7.5a.75.75 0 000 1.5h5.69l-7.22 7.22a.75.75 0 000 1.06z" clipRule="evenodd" />
        </svg>
      </div>

      {/* Body */}
      <div className="bg-white px-4 py-3 flex items-center gap-3">
        {/* Avatar ring */}
        <div className="relative w-9 h-9 shrink-0">
          <div className="absolute inset-0 rounded-full" style={{ background: gradient }} />
          <div className="absolute inset-[2px] rounded-full bg-white flex items-center justify-center">
            {avatarContent}
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-gray-900 truncate">{username}</p>
          <p className="text-xs text-gray-400 truncate">{subtext}</p>
        </div>
        <div className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200" style={{ background: arrowBg }}>
          <svg viewBox="0 0 16 16" fill="none" className="w-3.5 h-3.5">
            <path d="M3 8h10M9 4l4 4-4 4" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </a>
  );
}

// ─────────────────────────────────────────────────────────────────────────────

export default function ContactPage() {
  const [profile, setProfile] = useState<Partial<PortfolioData>>({});
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent]       = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    getPortfolio().then((p) => { if (p) setProfile(p); });
  }, []);

  const toEmail = (profile.email?.trim()) || FALLBACK_EMAIL;
  const handle  = profile.instagram ? igHandle(profile.instagram) : null;
  const igLink  = profile.instagram ? igURL(profile.instagram) : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to send.");
      setSent(true);
      setName(""); setEmail(""); setMessage("");
    } catch (err) {
      setApiError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="flex-grow pt-20 sm:pt-24 pb-16 sm:pb-20 px-4 sm:px-6 md:px-12 max-w-6xl mx-auto w-full">
        <div className="pt-6 sm:pt-10 max-w-4xl mx-auto">

          {/* ── Header ─────────────────────────────────────────── */}
          <div
            className="mb-6 sm:mb-10"
            style={{ animation: "fadeUp 0.7s cubic-bezier(0.16,1,0.3,1) both" }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-7 h-px bg-amber-500" />
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-amber-600">
                Get in Touch
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-3">
              Let&apos;s Work<br />Together
            </h1>
            <p className="text-sm sm:text-base text-gray-500 max-w-md leading-relaxed">
              Have a project in mind, want to collaborate, or just say hello?
              I&apos;d love to hear from you.
            </p>
          </div>

          {/* ── Cinema quote ───────────────────────────────────── */}
          <div
            className="mb-6 sm:mb-10"
            style={{ animation: "fadeUp 0.7s 0.1s cubic-bezier(0.16,1,0.3,1) both" }}
          >
            <CinemaQuote
              quote="Cinema is passion — it starts with a conversation and becomes a story."
              author="Federico Fellini"
              delay="0.2s"
            />
          </div>

          {/*
            Grid layout:
            • Mobile  : single column — FORM first, SOCIAL CARDS below
            • Desktop : 5-col grid   — SOCIAL CARDS left (2), FORM right (3)
            We use CSS order to achieve this without duplicating JSX.
          */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-12">

            {/* ── FORM — appears first on mobile ─────────────────── */}
            <div
              className="order-1 md:order-2 md:col-span-3"
              style={{ animation: "fadeUp 0.8s 0.15s cubic-bezier(0.16,1,0.3,1) both" }}
            >
              {sent ? (
                <div
                  className="flex flex-col items-center justify-center py-12 text-center gap-4 bg-amber-50 border border-amber-200 rounded-2xl px-6"
                  style={{ animation: "scaleIn 0.4s cubic-bezier(0.16,1,0.3,1) both" }}
                >
                  <span className="text-5xl">🎉</span>
                  <p className="font-serif text-2xl font-bold text-gray-900">Message Sent!</p>
                  <p className="text-sm text-gray-500 max-w-xs">
                    Delivered to{" "}
                    <span className="font-semibold text-amber-700">{FALLBACK_EMAIL}</span>.
                    I&apos;ll reply soon!
                  </p>
                  <button
                    id="send-another-btn"
                    onClick={() => setSent(false)}
                    className="btn-press mt-2 px-6 py-2.5 text-sm font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-200"
                  >
                    Send another
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
                >
                  {/* Delivery notice */}
                  <div className="flex items-start gap-2 text-xs text-gray-400 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2.5">
                    <span className="shrink-0 mt-0.5">✉️</span>
                    <span>
                      Sent to{" "}
                      <span className="font-semibold text-amber-700 break-all">
                        jagadeeshch8712@gmail.com
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="contact-name" className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                        Your Name *
                      </label>
                      <input id="contact-name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Smith" required className={inputCls} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor="contact-email" className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                        Your Email *
                      </label>
                      <input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com" required className={inputCls} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-message" className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
                      Message *
                    </label>
                    <textarea id="contact-message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell me about your project, idea, or collaboration…"
                      required className={`${inputCls} resize-none`} />
                  </div>

                  {apiError && (
                    <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
                      <span>⚠️</span><span>{apiError}</span>
                    </div>
                  )}

                  <button
                    id="contact-submit-btn"
                    type="submit"
                    disabled={sending}
                    className="btn-press w-full py-3.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-amber-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-200 shadow-md flex items-center justify-center gap-2"
                  >
                    {sending ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                        </svg>
                        Sending…
                      </>
                    ) : "Send Message ✉️"}
                  </button>

                  <p className="text-xs text-center text-gray-400">
                    Sent directly — no email client needed.
                  </p>
                </form>
              )}
            </div>

            {/* ── SOCIAL CARDS — appears second on mobile ─────────── */}
            <div
              className="order-2 md:order-1 md:col-span-2 space-y-3"
              style={{ animation: "fadeUp 0.8s 0.25s cubic-bezier(0.16,1,0.3,1) both" }}
            >
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400 pb-1">
                Connect With Me
              </p>

              {/* Email */}
              <SocialCard
                id="email-card"
                href={`mailto:${toEmail}`}
                gradient="linear-gradient(135deg,#374151 0%,#111827 100%)"
                headerIcon={
                  <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                    <path d="M1.5 8.67v8.58a3 3 0 003 3h15a3 3 0 003-3V8.67l-8.928 5.493a3 3 0 01-3.144 0L1.5 8.67z"/>
                    <path d="M22.5 6.908V6.75a3 3 0 00-3-3h-15a3 3 0 00-3 3v.158l9.714 5.978a1.5 1.5 0 001.572 0L22.5 6.908z"/>
                  </svg>
                }
                headerLabel="Email"
                avatarContent={<span className="text-sm leading-none">✉️</span>}
                username={toEmail}
                subtext="Click to send an email"
                arrowBg="#111827"
              />

              {/* LinkedIn */}
              {profile.linkedin && (
                <SocialCard
                  id="linkedin-card"
                  href={profile.linkedin}
                  target="_blank"
                  gradient="linear-gradient(135deg,#0077b5 0%,#00a0dc 100%)"
                  headerIcon={
                    <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                  }
                  headerLabel="LinkedIn"
                  avatarContent={<span className="text-sm leading-none">💼</span>}
                  username="LinkedIn Profile"
                  subtext="Connect professionally"
                  arrowBg="#0077b5"
                />
              )}

              {/* Instagram */}
              {handle && igLink && (
                <SocialCard
                  id="instagram-card"
                  href={igLink}
                  target="_blank"
                  gradient="linear-gradient(135deg,#f9ce34 0%,#ee2a7b 50%,#6228d7 100%)"
                  headerIcon={
                    <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  }
                  headerLabel="Instagram"
                  avatarContent={<span className="text-sm leading-none">📷</span>}
                  username={`@${handle}`}
                  subtext="View photos & reels"
                  arrowBg="linear-gradient(135deg,#ee2a7b,#6228d7)"
                />
              )}

              {/* Status */}
              <div className="flex items-start gap-3 pt-2">
                <div className="w-2 h-2 rounded-full bg-green-400 mt-1.5 shrink-0" style={{ animation: "pulse 2s ease-in-out infinite" }} />
                <p className="text-sm text-gray-500 leading-relaxed">
                  <span className="font-semibold text-gray-900">Typically replies within 24 hours.</span>{" "}
                  Currently open to freelance and collaborative work.
                </p>
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
