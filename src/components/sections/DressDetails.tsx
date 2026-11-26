"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { invite } from "@/config/invite";
import {
  revealPreset,
  settle,
  reducedMotion,
  refreshWhenReady,
} from "@/lib/motion";

/**
 * DressDetails (P4) — ivory, one calm section.
 *
 * Header — tracked-caps label, Cormorant "Dress code" title (config),
 * subtitle line in ink-soft. Palette guidance — a row of small color-chip
 * dots (18px, 1px hairline ring) each with a Manrope caps name (the chip's
 * `title` attr carries the hex). No fabric swatch cards.
 *
 * Details — the 3 config.details items as typographic cards (card-paper,
 * hairline, 3px radius, 24–32px padding): Cormorant 24–28px titles in ink,
 * 15px/1.6 bodies in ink-soft. Desktop 3-across grid, mobile stacked.
 *
 * Motion (transform/opacity only, spec §7): revealPreset stagger on
 * header + chips + cards; reduced-motion settles to final state.
 */
export default function DressDetails() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = reducedMotion();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (ref.current) revealPreset(ref.current, ".dd-item");
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (ref.current) settle(ref.current, ".dd-item");
      });
      refreshWhenReady();
    },
    { scope: ref }
  );

  const { heading, subtitle, palette } = invite.dressCode;

  return (
    <section id="details" ref={ref} className="bg-ivory px-6 py-20 md:py-28">
      <div className="section-wide w-full">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="dd-item font-sans text-[11px] uppercase tracking-[0.3em] text-ink-soft md:text-xs">
            Attire
          </span>
          <h2 className="dd-item font-display text-4xl font-medium leading-tight text-ink md:text-5xl">
            {heading}
          </h2>
          <p className="dd-item max-w-xl font-sans text-sm leading-relaxed text-ink-soft md:text-base">
            {subtitle}
          </p>
        </div>

        {/* Palette guidance — chips only, no swatch cards. */}
        <ul
          aria-label="Suggested colours"
          className="dd-item mt-8 flex flex-wrap items-start justify-center gap-x-7 gap-y-4 md:mt-10"
        >
          {palette.map((swatch) => (
            <li
              key={swatch.name}
              className="flex flex-col items-center gap-2"
            >
              <span
                aria-hidden="true"
                title={swatch.hex}
                className="block h-[18px] w-[18px] rounded-full border border-hairline"
                style={{ background: swatch.hex }}
              />
              <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-ink-soft md:text-[11px]">
                {swatch.name}
              </span>
            </li>
          ))}
        </ul>

        <hr className="hairline dd-item mt-10 md:mt-14" />

        {/* Details — typographic cards. */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {invite.details.map((card) => (
            <article
              key={card.title}
              className="dd-item card-paper grain flex flex-col gap-4 p-6 md:p-8"
            >
              <h3 className="font-display text-[24px] leading-tight text-ink md:text-[28px]">
                {card.title}
              </h3>
              <p className="font-sans text-[15px] leading-[1.6] text-ink-soft">
                {card.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
