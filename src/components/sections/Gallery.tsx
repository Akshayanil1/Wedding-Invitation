"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { invite } from "@/config/invite";
import {
  revealPreset,
  settle,
  reducedMotion,
  refreshWhenReady,
} from "@/lib/motion";

/** Tonel blur-up placeholder (same family as the Venue slot). */
const BLUR =
  "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10'%3E%3Crect width='10' height='10' fill='%23F1E6D2'/%3E%3C/svg%3E";

/**
 * Gallery (P4) — ivory.
 *
 * Renders ONLY when invite.photos.gallery has entries — empty config hides
 * the whole section (no empty band).
 *
 * Layout — masonry via CSS columns (columns-2 / md:columns-3, 16px gap,
 * break-inside-avoid). Each item: next/image (4/5 box — the GalleryPhoto
 * interface carries no per-item aspect, so every photo takes the default;
 * object-cover, lazy, tonal blur placeholder, alt = caption) with a Manrope
 * 12px caps ink-soft caption under it. Each tile is a button that opens
 * the lightbox.
 *
 * Lightbox — fully keyboard-operable dialog:
 *   role="dialog" + aria-modal, dark ink-deep/95 backdrop, centered fixed
 *   box (height 72vh-capped, per-item aspect, next/image fill), caption,
 *   ✕ close (top-right), ←/→ previous/next (with wrap), ESC closes,
 *   backdrop click closes, body scroll locked while open, focus trapped
 *   inside the dialog while open and RESTORED to the triggering tile on
 *   close.
 *
 * Motion (transform/opacity only, spec §7): revealPreset stagger;
 * reduced-motion settles.
 */
export default function Gallery() {
  const ref = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const photos = invite.photos.gallery;

  useGSAP(
    () => {
      const mm = reducedMotion();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (ref.current) revealPreset(ref.current, ".g-item");
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        if (ref.current) settle(ref.current, ".g-item");
      });
      refreshWhenReady();
    },
    { scope: ref }
  );

  const close = useCallback(() => setOpenIndex(null), []);

  const step = useCallback(
    (delta: number) => {
      if (photos.length === 0) return;
      setOpenIndex((i) =>
        i === null ? null : (i + delta + photos.length) % photos.length
      );
    },
    [photos.length]
  );

  const open = openIndex !== null;

  // Focus management + body scroll lock, mounted only while open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      lastFocusedRef.current?.focus();
    };
  }, [open]);

  // Keyboard: ESC closes, ←/→ navigate, Tab is trapped inside the dialog.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key === "ArrowRight") {
        step(1);
        return;
      }
      if (e.key === "ArrowLeft") {
        step(-1);
        return;
      }
      if (e.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusables = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        } else if (!dialog.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close, step]);

  if (photos.length === 0) return null;

  const active = openIndex !== null ? photos[openIndex] : null;

  return (
    <section id="gallery" ref={ref} className="bg-ivory px-6 py-20 md:py-28">
      <div className="section-wide w-full">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="g-item font-sans text-[11px] uppercase tracking-[0.3em] text-ink-soft md:text-xs">
            Moments
          </span>
          <h2 className="g-item font-display text-4xl font-medium leading-tight text-ink md:text-5xl">
            Gallery
          </h2>
        </div>

        {/* Masonry — CSS columns. */}
        <div className="mt-10 columns-2 gap-4 md:columns-3">
          {photos.map((photo, i) => {
            const caption = photo.caption.trim();
            const label = caption || `Photograph ${i + 1}`;
            return (
              <div key={photo.src + i} className="mb-4 break-inside-avoid">
                <button
                  type="button"
                  onClick={() => {
                    lastFocusedRef.current =
                      document.activeElement instanceof HTMLElement
                        ? document.activeElement
                        : null;
                    setOpenIndex(i);
                  }}
                  aria-label={`View ${label} in full size`}
                  className="g-item block w-full text-left"
                >
                  <span className="relative block aspect-[4/5] overflow-hidden rounded-[3px] border border-hairline">
                    <Image
                      src={photo.src}
                      alt={label}
                      fill
                      sizes="(min-width: 768px) 33vw, 50vw"
                      style={{ objectFit: "cover" }}
                      loading="lazy"
                      placeholder="blur"
                      blurDataURL={BLUR}
                    />
                  </span>
                  <span className="mt-2 block truncate font-sans text-[12px] uppercase tracking-[0.18em] text-ink-soft">
                    {label}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lightbox — mounted only while open. */}
      {open && active && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink-deep/95 p-4 md:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={active.caption.trim() || "Wedding photograph"}
            className="relative flex flex-col items-center"
          >
            {/* Close — top-right. */}
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute -top-3 right-0 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-champagne-soft bg-ink-deep/70 font-sans text-lg text-ivory transition-colors duration-200 hover:border-champagne md:top-0 md:right-0"
            >
              <span aria-hidden="true">✕</span>
            </button>

            {/* Fixed box: 72vh-capped height, per-item aspect (default 4/5),
                width capped to 90vw; image fills with object-cover. */}
            <div
              className="relative overflow-hidden rounded-[3px] border border-champagne-soft"
              style={{
                height: "min(72vh, 640px)",
                aspectRatio: "4 / 5",
                maxWidth: "90vw",
              }}
            >
              <Image
                src={active.src}
                alt={active.caption.trim() || `Photograph ${(openIndex ?? 0) + 1}`}
                fill
                style={{ objectFit: "cover" }}
              />
            </div>

            {/* Caption. */}
            <p className="mt-4 max-w-full truncate px-2 text-center font-sans text-[12px] uppercase tracking-[0.18em] text-ivory/80">
              {active.caption.trim() || `Photograph ${(openIndex ?? 0) + 1}`}
            </p>

            {/* Previous / next — keyboard mirrors, with wrap. */}
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photograph"
              className="absolute left-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-soft bg-ink-deep/70 font-sans text-base text-ivory transition-colors duration-200 hover:border-champagne md:left-2"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photograph"
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-champagne-soft bg-ink-deep/70 font-sans text-base text-ivory transition-colors duration-200 hover:border-champagne md:right-2"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
