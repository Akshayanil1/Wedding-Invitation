// ---------------------------------------------------------------------------
// src/lib/motion.ts — shared GSAP motion primitives (spec §7).
//
// Conventions every section component follows:
//   const ref = useRef<HTMLElement>(null);
//   useGSAP(() => {
//     const mm = reducedMotion();           // gsap.matchMedia, inside the hook
//     mm.add("(prefers-reduced-motion: no-preference)", () => {
//       const reveal = revealPreset(ref, selectors);   // standard scroll reveal
//       // + any section-specific motion (parallax, draw-on, twinkle)
//     });
//     mm.add("(prefers-reduced-motion: reduce)", () => {
//       settle(ref, selectors);            // final states, no motion
//       // + section-specific: set end states (e.g. arch stroke-dashoffset: 0)
//     });
//     // ScrollTrigger.refresh once, after fonts settle (see refreshWhenReady).
//   }, { scope: ref });
//
// ScrollTrigger is registered exactly once (idempotent), at module load.
// ---------------------------------------------------------------------------
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger exactly once (guarded; SSR-safe).
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/** Standard Scroll Reveal preset (spec §7):
 *  opacity 0, y 24 → 1/0, .5s, stagger .08, power2.out, trigger "top 85%".
 *
 * `targets` — selector (scoped to `scope`) or element/array of elements
 *            inside the section that should reveal.
 * `scope`   — the section element (from the useGSAP scope ref);
 *            required so the selector is scoped to the section.
 *
 * Returns the created animation so callers can append extra tweens,
 * or ignore it.
 */
export function revealPreset(
  scope: HTMLElement,
  targets: string | HTMLElement | HTMLElement[]
): gsap.core.Animation {
  return gsap.fromTo(
    targets,
    { opacity: 0, y: 24 },
    {
      opacity: 1,
      y: 0,
      duration: 0.5,
      stagger: 0.08,
      ease: "power2.out",
      scrollTrigger: {
        trigger: scope,
        start: "top 85%",
        markers: false,
        toggleActions: "play none none none",
      },
    }
  );
}

/** Reduced-motion guard (spec §7): returns a gsap.matchMedia() instance.
 *
 * Call it INSIDE useGSAP() — matchMedia created inside an active
 * gsap.context() (useGSAP wraps one) is automatically reverted on
 * unmount, so no manual cleanup is needed.
 *
 * Usage:
 *   const mm = reducedMotion();
 *   mm.add("(prefers-reduced-motion: no-preference)", () => { /* motion *\/ });
 *   mm.add("(prefers-reduced-motion: reduce)", () => { /* final states *\/ });
 */
export function reducedMotion(): gsap.MatchMedia {
  return gsap.matchMedia();
}

/** Settle the standard reveal targets to their final state (opacity 1, y 0),
 *  immediately — used in the reduced-motion branch. Same signature as
 * revealPreset so call sites read symmetrically.
 */
export function settle(
  scope: HTMLElement,
  targets: string | HTMLElement | HTMLElement[]
): void {
  gsap.set(targets, { opacity: 1, y: 0, clearProps: "transform" });
}

/** Line-mask reveal (editorial direction): the target rises out of a
 *  clipped mask (yPercent 110 → 0, overflow hidden handled by the
 *  caller's wrapper). Same ScrollTrigger trigger as revealPreset;
 *  reduced-motion callers use gsap.set (or settle) instead.
 *
 * `targets` — selector (scoped to `scope`) or element/array of elements.
 * `opts`    — optional overrides: duration (0.7), stagger (0.1),
 *            ease ("power3.out"), start ("top 85%").
 */
export interface MaskRevealOpts {
  duration?: number;
  stagger?: number;
  ease?: string;
  start?: string;
}

export function maskReveal(
  scope: HTMLElement,
  targets: string | HTMLElement | HTMLElement[],
  opts: MaskRevealOpts = {}
): gsap.core.Animation {
  const {
    duration = 0.7,
    stagger = 0.1,
    ease = "power3.out",
    start = "top 85%",
  } = opts;
  return gsap.fromTo(
    targets,
    { yPercent: 110 },
    {
      yPercent: 0,
      duration,
      stagger,
      ease,
      scrollTrigger: {
        trigger: scope,
        start,
        markers: false,
        toggleActions: "play none none none",
      },
    }
  );
}

/** Soft fade-up (no ScrollTrigger): opacity 0, y 16 → 1/0, 0.6s,
 *  power2.out. Use inside the section's gsap context (useGSAP) so the
 *  tween is auto-reverted on unmount. Reduced-motion callers simply
 *  gsap.set to final state instead.
 */
export function fadeUp(
  targets: string | HTMLElement | HTMLElement[]
): gsap.core.Animation {
  return gsap.fromTo(
    targets,
    { opacity: 0, y: 16 },
    { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
  );
}

/** Recalc ScrollTrigger after fonts/images settle (spec §7).
 *  Safe to call multiple times. No-op on the server.
 */
export function refreshWhenReady(): void {
  if (typeof window === "undefined") return;
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts && typeof document.fonts.ready.then === "function") {
    document.fonts.ready.then(refresh).catch(() => {});
  } else {
    refresh();
  }
}
