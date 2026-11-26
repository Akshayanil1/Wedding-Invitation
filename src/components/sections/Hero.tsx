"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { invite } from "@/config/invite";
import {
  maskReveal,
  fadeUp,
  settle,
  reducedMotion,
  refreshWhenReady,
} from "@/lib/motion";

/**
 * Hero (P2) — full-viewport, editorial.
 *
 * Background: config.photos.hero (next/image, fill + cover, priority for LCP)
 * or a refined tonal gradient (ivory → faint champagne, CSS only). Never a
 * broken-image glyph when the photo slot is empty.
 *
 * Content: tracked-caps sans line → names (LARGE Cormorant Garamond,
 * tight leading, ampersand champagne italic) → date + city line → thin
 * champagne hairline → scroll cue (1px vertical line + "scroll" caps,
 * gentle y-loop).
 *
 * Motion (transform/opacity only, spec §7): maskReveal on the two name
 * lines on load (staggered), fadeUp on everything else; reduced-motion
 * settles immediately.
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  const heroPhoto = invite.photos.hero.trim();

  useGSAP(
    () => {
      const mm = reducedMotion();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const names = ref.current
          ? Array.from(ref.current.querySelectorAll<HTMLElement>(".h-name"))
          : [];
        const rest = ref.current
          ? Array.from(ref.current.querySelectorAll<HTMLElement>(".h-fade"))
          : [];
        // Load sequence: the two name lines rise out of their clipped mask
        // (staggered); the remaining lines follow with a soft fade-up.
        maskReveal(ref.current!, names, { duration: 0.7, stagger: 0.12 });
        fadeUp(rest);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (!ref.current) return;
        settle(
          ref.current,
          Array.from(ref.current.querySelectorAll<HTMLElement>(".h-name"))
        );
        settle(
          ref.current,
          Array.from(ref.current.querySelectorAll<HTMLElement>(".h-fade"))
        );
      });
      refreshWhenReady();
    },
    { scope: ref }
  );

  return (
    <section
      id="hero"
      ref={ref}
      className="section grain flex items-center justify-center overflow-hidden"
    >
      {/* Background slot — tonal gradient under everything. */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(175deg, #FAF7F2 0%, #F6F0E6 42%, #F1E6D2 72%, #EEDFC6 100%)",
        }}
      />
      {heroPhoto && (
        <div className="absolute inset-0">
          <Image
            src={heroPhoto}
            alt="Calvin and Pooja"
            fill
            // LCP image — `priority` is deprecated in Next 16; fetchPriority
            // is the recommended equivalent (docs §preload).
            fetchPriority="high"
            sizes="100vw"
            quality={75}
            style={{
              objectFit: "cover",
              objectPosition: "center 35%",
            }}
          />
          {/* Soft ivory lift keeps the ink copy legible over any photo. */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(250,247,242,0.55) 0%, rgba(250,247,242,0.22) 40%, rgba(250,247,242,0.62) 100%)",
            }}
          />
        </div>
      )}

      {/* Content — centered column; flex-centered so there are no empty
          bands at 640–900px-tall viewports. */}
      <div className="relative z-10 flex w-full max-w-[1200px] flex-col items-center gap-6 px-6 py-16 text-center md:gap-8">
        <p className="h-fade font-sans text-[11px] uppercase tracking-[0.35em] text-ink-soft md:text-xs">
          The wedding of
        </p>

        {/* Two name lines (mask reveal, staggered). */}
        <h1 className="flex flex-col items-center font-display font-medium leading-[0.95] text-ink">
          <span className="block overflow-hidden">
            <span className="h-name block text-[clamp(56px,12vw,128px)]">
              {invite.couple.groom.shortName}
            </span>
          </span>
          <span className="block overflow-hidden">
            <span className="h-name block text-[clamp(56px,12vw,128px)]">
              <span className="italic text-champagne-deep">&amp; </span>
              {invite.couple.bride.shortName}
            </span>
          </span>
        </h1>

        <div className="h-fade flex flex-col items-center gap-3">
          <span className="block h-px w-16 bg-champagne/70" aria-hidden="true" />
          <p className="font-sans text-[11px] uppercase tracking-[0.3em] text-ink md:text-xs">
            {invite.wedding.label}
          </p>
          <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ink-soft md:text-[11px]">
            {cityLabel()}
          </p>
        </div>

        {/* Scroll cue — 1px vertical line + tracked caps, gentle y-loop. */}
        <div
          className="h-fade mt-2 flex flex-col items-center gap-3"
          aria-hidden="true"
        >
          <span className="block h-10 w-px overflow-hidden">
            <span className="h-cue block h-10 w-px bg-champagne" />
          </span>
          <span className="font-sans text-[10px] uppercase tracking-[0.35em] text-ink-soft">
            scroll
          </span>
        </div>
        <style>{`
          @keyframes h-cue {
            0%, 100% { transform: translateY(-38%); }
            50% { transform: translateY(38%); }
          }
          .h-cue { animation: h-cue 2.6s ease-in-out infinite; }
          @media (prefers-reduced-motion: reduce) {
            .h-cue { animation: none; }
          }
        `}</style>
      </div>
    </section>
  );
}

function cityLabel(): string {
  // Venue city, derived from config.venue.address
  // ("123 Celebration Avenue, Kochi, Kerala 682001") → "Kochi".
  const parts = invite.venue.address.split(",").map((p) => p.trim());
  const city = parts.length >= 3 ? parts[parts.length - 2] : "";
  return city || invite.venue.name;
}
