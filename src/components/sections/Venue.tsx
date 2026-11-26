"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { invite } from "@/config/invite";
import {
  revealPreset,
  settle,
  reducedMotion,
  refreshWhenReady,
} from "@/lib/motion";

/**
 * Venue (P3) — ivory, two-column on desktop (cols-2).
 *
 * Left — photo slot: `invite.photos.venue` (next/image, 4/5 aspect,
 * object-cover, small blur placeholder) or a refined tonal placeholder
 * (ivory → champagne-soft gradient, 3px radius, faint Cormorant "C & P"
 * monogram, "Photograph to come" caps caption). Never a broken glyph.
 *
 * Right — card-paper: venue name (Cormorant 32–40px), address (Manrope
 * 14px ink-soft), hairline, two actions: "Get directions" (champagne
 * outline pill) + "Open in Maps" (hairline text link), both
 * target _blank rel noopener.
 *
 * Below — a STATIC SVG map card (ivory ground, 1px hairline road grid,
 * champagne pin + pulse-free dot, small compass rose, city label).
 * A hairline toggle button mounts the real map iframe on click
 * (loading="lazy", title attr, 3px-radius overflow-hidden frame);
 * button flips to "Hide map". Iframe is client state only — no SSR.
 *
 * Motion (transform/opacity only, spec §7): revealPreset on scroll;
 * reduced-motion settles to final state.
 */
export default function Venue() {
  const ref = useRef<HTMLElement>(null);
  const [showMap, setShowMap] = useState(false);

  useGSAP(
    () => {
      const mm = reducedMotion();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (ref.current) revealPreset(ref.current, ".v-item");
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (ref.current) settle(ref.current, ".v-item");
      });
      refreshWhenReady();
    },
    { scope: ref }
  );

  const venuePhoto = invite.photos.venue.trim();
  const city = cityLabel();

  return (
    <section id="venue" ref={ref} className="flex items-center px-6 py-20 md:py-28">
      <div className="section-wide w-full">
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="v-item font-sans text-[11px] uppercase tracking-[0.3em] text-ink-soft md:text-xs">
            Where
          </span>
          <h2 className="v-item font-display text-4xl font-medium leading-tight text-ink md:text-5xl">
            The venue
          </h2>
        </div>

        <div className="cols-2 mt-10 md:mt-14">
          {/* Left — photo slot. */}
          <div className="v-item flex flex-col gap-3">
            {venuePhoto ? (
              <div className="relative aspect-[4/5] overflow-hidden rounded-[3px]">
                <Image
                  src={venuePhoto}
                  alt={`Photograph of ${invite.venue.name}`}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  style={{ objectFit: "cover" }}
                  loading="lazy"
                  placeholder="blur"
                  blurDataURL="data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Crect width='10' height='10' fill='%23F1E6D2'/%3E%3C/svg%3E"
                />
              </div>
            ) : (
              <div
                role="img"
                aria-label="Photograph of the venue to come"
                className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-[3px] border border-hairline"
                style={{
                  background:
                    "linear-gradient(165deg, #FAF7F2 0%, #F4EBDC 55%, #EBDCC2 100%)",
                }}
              >
                <span
                  aria-hidden="true"
                  className="font-display text-5xl italic text-[#B8955A]/35 md:text-6xl"
                >
                  C&nbsp;&amp;&nbsp;P
                </span>
              </div>
            )}
            <span className="font-sans text-[11px] uppercase tracking-[0.25em] text-ink-soft">
              {venuePhoto ? invite.venue.name : "Photograph to come"}
            </span>
          </div>

          {/* Right — venue card. */}
          <div className="card-paper grain v-item flex flex-col gap-5 p-6 md:p-8">
            <h3 className="font-display text-[32px] leading-tight text-ink md:text-[40px]">
              {invite.venue.name}
            </h3>
            <p className="font-sans text-sm leading-relaxed text-ink-soft">
              {invite.venue.address}
            </p>
            <hr className="hairline" />
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={invite.venue.directionsUrl}
                target="_blank"
                rel="noopener"
                className="rounded-full border border-champagne px-5 py-2 font-sans text-[11px] uppercase tracking-[0.18em] text-[#8A6D3B] transition-colors duration-200 hover:bg-[#8A6D3B] hover:text-ivory md:text-xs"
              >
                Get directions
              </a>
              <a
                href={invite.venue.mapUrl}
                target="_blank"
                rel="noopener"
                className="border-b border-hairline pb-0.5 font-sans text-[11px] uppercase tracking-[0.18em] text-ink-soft transition-colors duration-200 hover:border-champagne hover:text-[#8A6D3B] md:text-xs"
              >
                Open in Maps
              </a>
            </div>
          </div>
        </div>

        {/* Static map card + lazy iframe toggle (client state only). */}
        <div className="v-item mt-8 md:mt-10">
          {showMap ? (
            <div className="overflow-hidden rounded-[3px] border border-hairline">
              <iframe
                title={`Map of ${invite.venue.name}`}
                src={invite.venue.mapUrl}
                loading="lazy"
                className="h-[320px] w-full border-0 md:h-[420px]"
              />
            </div>
          ) : (
            <div
              role="img"
              aria-label={`A quiet map sketch showing ${city} and the venue marker`}
              className="overflow-hidden rounded-[3px] border border-hairline"
            >
              <StaticMapCard city={city} />
            </div>
          )}
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setShowMap((v) => !v)}
              aria-expanded={showMap}
              className="border-b border-hairline pb-1 font-sans text-[11px] uppercase tracking-[0.2em] text-ink-soft transition-colors duration-200 hover:border-champagne hover:text-[#8A6D3B] md:text-xs"
            >
              {showMap ? "Hide map" : "View interactive map"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Static map sketch — ivory ground, 1px hairline road grid, a faint
 * river curve, champagne pin + pulse-free dot, small compass rose,
 * city label. Deliberately calm; no Google iframe by default.
 */
function StaticMapCard({ city }: { city: string }) {
  const hairline = "rgba(42, 33, 27, 0.16)";
  const road = "rgba(42, 33, 27, 0.10)";
  const champagne = "#B8955A";

  return (
    <svg
      viewBox="0 0 720 400"
      className="block h-auto w-full"
      style={{ background: "#F6F1E9" }}
      aria-hidden="true"
    >
      {/* Road grid — 1px hairlines. */}
      <g stroke={road} strokeWidth="1">
        <line x1="0" y1="80" x2="720" y2="80" />
        <line x1="0" y1="170" x2="720" y2="170" />
        <line x1="0" y1="260" x2="720" y2="260" />
        <line x1="0" y1="340" x2="720" y2="340" />
        <line x1="120" y1="0" x2="120" y2="400" />
        <line x1="300" y1="0" x2="300" y2="400" />
        <line x1="480" y1="0" x2="480" y2="400" />
        <line x1="620" y1="0" x2="620" y2="400" />
        {/* A couple of calmer diagonal avenues. */}
        <line x1="0" y1="300" x2="360" y2="0" />
        <line x1="380" y1="400" x2="720" y2="120" />
      </g>
      {/* Faint river. */}
      <path
        d="M -10 380 C 140 330, 240 390, 380 350 C 520 312, 620 368, 730 330"
        fill="none"
        stroke="rgba(184, 149, 90, 0.22)"
        strokeWidth="2"
      />
      {/* Compass rose — small, top-right. */}
      <g transform="translate(668, 44)">
        <circle r="16" fill="none" stroke={hairline} strokeWidth="1" />
        <path d="M 0 -11 L 4 4 L 0 1 L -4 4 Z" fill={champagne} />
        <text
          x="0"
          y="-20"
          textAnchor="middle"
          fontFamily="Manrope, sans-serif"
          fontSize="9"
          letterSpacing="1.5"
          fill="#6D5C4D"
        >
          N
        </text>
      </g>
      {/* Venue marker — champagne pin + pulse-free dot. */}
      <g transform="translate(360, 196)">
        <circle r="4" fill={champagne} />
        <circle r="9" fill="none" stroke={champagne} strokeWidth="1" opacity="0.4" />
        <path d="M 0 -6 C -7 -16, -11 -22, -11 -30 A 11 11 0 1 1 11 -30 C 11 -22, 7 -16, 0 -6 Z" fill={champagne} />
        <circle cy="-30" r="4" fill="#FAF7F2" />
      </g>
      {/* City label. */}
      <text
        x="360"
        y="252"
        textAnchor="middle"
        fontFamily="Manrope, sans-serif"
        fontSize="11"
        letterSpacing="4"
        fill="#6D5C4D"
      >
        {city.toUpperCase()}
      </text>
    </svg>
  );
}

/** City, derived from config.venue.address (same rule as Hero). */
function cityLabel(): string {
  const parts = invite.venue.address.split(",").map((p) => p.trim());
  const city = parts.length >= 3 ? parts[parts.length - 2] : "";
  return city || invite.venue.name;
}
