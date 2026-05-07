import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CinemaQuote from "@/components/CinemaQuote";
import { getPortfolio } from "@/firebase/firestore";
import Image from "next/image";
import Link from "next/link";

const FALLBACK = {
  name: "Alex",
  role: "Creator / Developer",
  bio: "I craft visual stories that bridge aesthetic form and human emotion — through photography, film, and design.",
  profileImage:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuDm0gK7UOm3WGkwotJ7RKkuNLccr8hnOdARn59fgN-kxNCELqsvgHTFr-Wz9vfjPiPGz0xjZLXNXvpro9ss9bSzNYW-MX0UQ6qcCmZs2PfC3Q7tkl1wQAg3iiHZ_jSLliyVgS_xJOoBTdIuuU84lLCx_53FtWNTW3c2eXKcQP4l39kDkt-xkKecAKdK2azHuzxMZxT7BTTNCM51-A8bwDYLUTGUt0s9B94Dxw5uBUt8OZf-7JybN9GpX5i1GrJTKYdLGfRdhFN0eg",
  email: "hello@portfolio.com",
  stat1Value: "5+",
  stat1Label: "Years Exp.",
  stat2Value: "∞",
  stat2Label: "Projects",
  stat3Value: "❤️",
  stat3Label: "Passion",
};

export const revalidate = 60;

export default async function AboutPage() {
  const p = { ...FALLBACK, ...(await getPortfolio()) };

  const stats = [
    { value: p.stat1Value || "5+", label: p.stat1Label || "Years Exp." },
    { value: p.stat2Value || "∞",  label: p.stat2Label || "Projects"   },
    { value: p.stat3Value || "❤️", label: p.stat3Label || "Passion"    },
  ];

  return (
    <>
      <Navbar />

      <main className="flex-grow">
        {/* ── Hero ──────────────────────────────────────────────── */}
        <section className="pt-20 pb-12 sm:pt-24 sm:pb-16 md:pt-16 md:min-h-screen md:flex md:items-center px-4 sm:px-6 md:px-12 max-w-6xl mx-auto w-full">
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 md:gap-16 items-center">

            {/* ── Image ── */}
            <div
              className="relative order-1 md:order-2 flex justify-center"
              style={{ animation: "heroImageIn 0.9s cubic-bezier(0.16,1,0.3,1) both" }}
            >
              <div className="absolute inset-0 rounded-3xl bg-amber-100/60 blur-2xl scale-95 pointer-events-none" />
              {/* Constrain image height on mobile so content isn't buried */}
              <div className="relative w-full max-w-[260px] sm:max-w-xs md:max-w-md">
                <div className="absolute -bottom-3 -right-3 w-16 h-16 sm:w-24 sm:h-24 rounded-2xl border-2 border-amber-300/50 z-0 pointer-events-none" />
                <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl aspect-[3/4] border border-white/60">
                  <Image
                    src={p.profileImage}
                    alt={`Portrait of ${p.name}`}
                    fill className="object-cover"
                    sizes="(max-width: 640px) 260px, (max-width: 768px) 320px, 420px"
                    priority
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <p className="font-serif text-white text-base font-bold leading-tight">{p.name}</p>
                    <p className="text-white/70 text-xs mt-0.5">{p.role}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Text ── */}
            <div
              className="order-2 md:order-1 flex flex-col"
              style={{ animation: "heroTextIn 0.9s cubic-bezier(0.16,1,0.3,1) both" }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-7 h-0.5 bg-amber-500 rounded-full" />
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-amber-600">
                  {p.role}
                </span>
              </div>

              {/* Smaller on mobile — 5xl would overflow */}
              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 leading-[1.05] mb-5">
                Hello,<br />I&apos;m{" "}
                <span className="italic text-amber-600">{p.name}.</span>
              </h1>

              <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-6 max-w-md">
                {p.bio}
              </p>

              {/* Cinema quote */}
              <div
                className="mb-6"
                style={{ animation: "fadeUp 0.8s 0.3s cubic-bezier(0.16,1,0.3,1) both" }}
              >
                <CinemaQuote
                  quote="Cinema is a matter of what's in the frame and what's out."
                  author="Martin Scorsese"
                  delay="0.4s"
                />
              </div>

              {/* CTA buttons — full-width on tiny screens */}
              <div className="flex flex-col xs:flex-row flex-wrap gap-3">
                <Link
                  href="/photos"
                  className="btn-press inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-amber-600 transition-colors duration-200 shadow-md"
                >
                  View Portfolio →
                </Link>
                <Link
                  href="/contact"
                  className="btn-press inline-flex items-center justify-center gap-2 px-6 py-3 border-2 border-gray-900 text-gray-900 text-sm font-bold rounded-xl hover:bg-gray-900 hover:text-white transition-all duration-200"
                >
                  Get in Touch
                </Link>
              </div>

              {/* Stats */}
              <div
                className="mt-10 pt-7 border-t border-gray-200 grid grid-cols-3 gap-4"
                style={{ animation: "fadeUp 0.8s 0.5s cubic-bezier(0.16,1,0.3,1) both" }}
              >
                {stats.map(({ value, label }) => (
                  <div key={label} className="text-center md:text-left cursor-default">
                    <p className="font-serif text-2xl sm:text-3xl font-bold text-amber-600">{value}</p>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">{label}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </section>

        {/* ── Quote Strip ───────────────────────────────────────── */}
        <section
          className="w-full bg-gray-900 py-12 sm:py-16 px-4 sm:px-6 md:px-12"
          style={{ animation: "fadeIn 1s 0.2s ease both" }}
        >
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-400 mb-4 sm:mb-6">
              Cinema is Passion
            </p>
            <blockquote className="font-serif text-xl sm:text-2xl md:text-3xl text-white italic leading-relaxed">
              &ldquo;Every great film should seem new every time you see it.&rdquo;
            </blockquote>
            <p className="mt-3 sm:mt-4 text-amber-400 text-sm font-semibold">— Roger Ebert</p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
