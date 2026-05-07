"use client";

interface CinemaQuoteProps {
  quote: string;
  author: string;
  className?: string;
  delay?: string;
}

export default function CinemaQuote({
  quote,
  author,
  className = "",
  delay = "0s",
}: CinemaQuoteProps) {
  return (
    <div
      className={`cinema-quote relative pl-4 sm:pl-8 py-3 sm:py-4 ${className}`}
      style={{ animation: `fadeUp 0.7s ${delay} cubic-bezier(0.16,1,0.3,1) both` }}
    >
      {/* Amber left bar */}
      <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-amber-400 to-amber-200 rounded-full" />

      {/* Quote text — smaller on mobile to prevent overflow */}
      <p className="font-serif text-base sm:text-lg md:text-xl text-gray-700 italic leading-relaxed">
        {quote}
      </p>
      <p className="mt-1.5 sm:mt-2 text-xs font-bold uppercase tracking-[0.14em] text-amber-600">
        — {author}
      </p>
    </div>
  );
}
