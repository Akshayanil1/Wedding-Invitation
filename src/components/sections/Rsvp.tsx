"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { invite } from "@/config/invite";
import {
  revealPreset,
  settle,
  reducedMotion,
  refreshWhenReady,
} from "@/lib/motion";

/**
 * RSVP (P5) — ivory, one calm section.
 *
 * Header — tracked-caps label, Cormorant title (config rsvp.heading, or
 * "RSVP" while empty), one calm intro line in ink-soft.
 *
 * Form — fields stacked with hairline separators (no boxes):
 *   1. Your name — underline input (border-bottom hairline, champagne
 *      focus ring via the global :focus-visible rule).
 *   2. Guests — minimal select, 1..config.rsvp.maxGuests.
 *   3. Attending — three radio pills from config.rsvp.options
 *      (sr-only <input type=radio> + label pills; checked = champagne
 *      fill with ink text — 5.7:1 AA; focus-within champagne ring).
 *   4. Note — optional, hairline underline.
 * Submit — ONE champagne pill (ink text, 5.7:1 AA; hover inverts to
 * ink/ivory — 16:1). No red anywhere; validation errors use
 * deep-champagne #8A6D3B (≈4.5:1 on ivory).
 *
 * States:
 *   idle → sending (button "Sending…", disabled, form aria-busy)
 *   → success = THANK-YOU SCREEN (form swaps to a calm panel: Cormorant
 *     "Thank you, {name}" + one honest line per actual outcome —
 *     sheet-saved / WhatsApp-opened / both)
 *   → error (sheet failed AND WhatsApp blocked/absent: message + Retry).
 *   No channel configured → no button; "Our RSVP line is coming soon".
 *
 * Delivery logic (spec §5.8, preserved exactly):
 *  0. Filled honeypot (name="website", sr-only) → silent abort (bot).
 *     Empty name → inline error "Please add your name" (role=alert).
 *     No option → inline error "Please choose an option" (role=alert).
 *  1. Compose the message (couple / date / venue + option label + guest
 *     count + optional note, signed "— {name}").
 *  2a. whatsappNumber set → window.open(wa.me URL) is called
 *      SYNCHRONOUSLY inside the click handler (before any await) so the
 *      user gesture survives the popup blocker; win.opener = null severs
 *      the opener link; blocked vs opened is recorded.
 *  2b. sheetEndpoint set → parallel POST (text/plain body + mode cors —
 *      avoids a CORS preflight); {ok:true} = saved. NEVER claims
 *      "saved" without the confirmed response.
 *  3. Popup blocked → <details> "Copy your reply" + clipboard copy
 *     (graceful fallback), also shown alongside a sheet save.
 *  4. Sheet payload: {name, guests, reply, note, ts, website}.
 *
 * Motion: revealPreset stagger on header + form; reduced-motion settles
 * to final state. (Starfield/glow ornaments removed with the redesign.)
 */

type Status = "idle" | "sending" | "success" | "error";

export default function Rsvp() {
  const ref = useRef<HTMLElement>(null);

  const { rsvp, couple, wedding, venue } = invite;
  const hasNumber = rsvp.whatsappNumber.trim() !== "";
  const sheetEndpoint = rsvp.sheetEndpoint.trim();
  const hasSheet = sheetEndpoint !== "";
  const hasChannel = hasNumber || hasSheet;

  const [name, setName] = useState("");
  const [nameError, setNameError] = useState(false);
  const [guests, setGuests] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const [optionError, setOptionError] = useState(false);
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  /** The wa.me popup actually opened. */
  const [waOpened, setWaOpened] = useState(false);
  /** The WA popup was blocked (the copy-reply fallback renders). */
  const [waBlocked, setWaBlocked] = useState(false);
  /** Sheet POST confirmed {ok:true} — null while never attempted. */
  const [sheetOk, setSheetOk] = useState<boolean | null>(null);
  const [composed, setComposed] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  /** Step 1 — message composition (couple / date / venue / option /
   * guest count / note / signature). */
  const composeMessage = (guestName: string, optionLabel: string): string => {
    const base =
      `Hello ${couple.display},\n\n` +
      `My reply to your wedding invitation (${wedding.label}, ${venue.name}):\n\n` +
      `${optionLabel} — ${guests} ${guests === 1 ? "guest" : "guests"}`;
    const withNote = note.trim() !== "" ? `\n\nA note: ${note.trim()}` : "";
    return `${base}${withNote}\n\n— ${guestName}`;
  };

  /**
   * Step 2a — open wa.me inside the user gesture. Returns true when the
   * popup opened, false when it was blocked. The opener link is severed
   * manually (win.opener = null) — equivalent to the "noopener" feature,
   * which this window.open call deliberately does NOT pass: with that
   * feature the browser returns null by spec even when the popup opens,
   * which would make "blocked" indistinguishable from "opened".
   */
  const openWhatsApp = (message: string): boolean => {
    const url = `https://wa.me/${rsvp.whatsappNumber}?text=${encodeURIComponent(message)}`;
    let win: Window | null = null;
    try {
      win = window.open(url, "_blank");
    } catch {
      win = null;
    }
    if (win) {
      try {
        win.opener = null; // sever — the child page can't reach this one
      } catch {
        // Cross-origin pages can't be touched; the popup still opens.
      }
      return true;
    }
    return false;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;

    // Step 0a — honeypot filled → silent abort (bot, no error shown).
    const honeypot =
      (e.currentTarget.elements.namedItem("website") as HTMLInputElement | null)
        ?.value ?? "";
    if (honeypot.trim() !== "") return;

    // Step 0b — required name, inline validation.
    const guestName = name.trim();
    if (guestName === "") {
      setNameError(true);
      return;
    }

    // Step 0c — required option, inline validation.
    const chosen = rsvp.options.find((o) => o.id === selected);
    if (!chosen) {
      setOptionError(true);
      return;
    }

    const message = composeMessage(guestName, chosen.label);
    setComposed(message);
    setCopied(false);
    setCopyFailed(false);
    setNameError(false);
    setOptionError(false);

    // Step 2a — open WhatsApp SYNCHRONOUSLY, inside the user gesture,
    // BEFORE any await, so the popup blocker allows it.
    const opened = hasNumber ? openWhatsApp(message) : false;
    setWaOpened(opened);
    setWaBlocked(hasNumber && !opened);

    // Step 2b — sheet endpoint set → guest-list POST in parallel.
    if (hasSheet) {
      setStatus("sending");
      setSheetOk(false);
      let ok = false;
      try {
        const res = await fetch(sheetEndpoint, {
          method: "POST",
          // text/plain avoids a CORS preflight against Apps Script.
          headers: { "Content-Type": "text/plain" },
          mode: "cors",
          body: JSON.stringify({
            name: guestName,
            guests,
            reply: chosen.label,
            note: note.trim(),
            ts: new Date().toISOString(),
            website: honeypot,
          }),
        });
        if (res.ok) {
          const data: unknown = await res.json();
          ok =
            typeof data === "object" &&
            data !== null &&
            (data as { ok?: unknown }).ok === true;
        }
      } catch {
        ok = false; // network failure or bad JSON
      }
      setSheetOk(ok);

      if (ok) {
        // Saved (with or without the popup) — the thank-you screen's
        // line states exactly what happened.
        setStatus("success");
      } else if (opened) {
        // Sheet failed but WhatsApp opened — still the thank-you
        // screen, with honest wording (guest list couldn't be reached).
        setStatus("success");
      } else {
        // Sheet failed AND WhatsApp blocked/absent → error + Retry.
        setStatus("error");
      }
      return;
    }

    // Endpoint empty → legacy WhatsApp-only flow.
    if (opened) {
      setStatus("success");
      return;
    }
    // WA blocked (no number can't happen — the button only renders when a
    // channel exists) → error + copy fallback.
    setStatus("error");
  };

  const reset = () => {
    setStatus("idle");
    setWaOpened(false);
    setWaBlocked(false);
    setSheetOk(null);
    setComposed("");
    setCopied(false);
    setCopyFailed(false);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(composed);
      setCopied(true);
      setCopyFailed(false);
    } catch {
      // Graceful fallback — select + legacy copy command.
      try {
        const ta = document.createElement("textarea");
        ta.value = composed;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        setCopied(true);
        setCopyFailed(false);
      } catch {
        setCopyFailed(true); // user selects the text manually
      }
    }
  };

  // Copy fallback visible when the popup was blocked on a real attempt
  // (whether the sheet still saved or not).
  const showCopy = waBlocked && (status === "success" || status === "error");

  // One honest line per actual outcome (never claims "sent" / "saved"
  // without the confirmed {ok:true}).
  const outcomeLine = (() => {
    if (sheetOk) {
      if (waOpened) {
        return "Saved to the couple's guest list, and WhatsApp opened with your reply ready to send.";
      }
      if (waBlocked) {
        return "Saved to the couple's guest list — WhatsApp was blocked, so copy your reply below and paste it into WhatsApp.";
      }
      return "Saved to the couple's guest list.";
    }
    if (waOpened) {
      return hasSheet
        ? "WhatsApp opened with your reply ready to send — the guest list couldn't be reached, so please hit send in WhatsApp."
        : "WhatsApp opened with your reply ready to send — we can't confirm delivery from here, so please hit send in WhatsApp.";
    }
    return "";
  })();

  const errorLine = hasSheet
    ? hasNumber
      ? "We couldn't reach the guest list, and WhatsApp didn't open. Please try again in a moment."
      : "We couldn't reach the guest list. Please try again in a moment."
    : "WhatsApp didn't open — copy your reply below and paste it into WhatsApp.";

  const copyFallback = showCopy && (
    <details className="w-full rounded-[3px] border border-hairline bg-ivory px-5 py-4 text-left">
      <summary className="cursor-pointer list-none font-sans text-[12px] tracking-[0.18em] text-ink">
        Copy your reply
      </summary>
      <pre className="mt-3 max-h-40 overflow-y-auto whitespace-pre-wrap font-sans text-[13px] leading-snug text-ink-soft">
        {composed}
      </pre>
      <button
        type="button"
        onClick={() => void copyToClipboard()}
        className="mt-3 h-10 w-full select-none cursor-pointer rounded-full border border-hairline font-sans text-[11px] tracking-[0.18em] text-ink transition-transform duration-150 active:scale-[.98]"
      >
        {copied ? "Copied — paste into WhatsApp" : "Copy to clipboard"}
      </button>
      {copyFailed && (
        <p className="mt-2 font-sans text-[12px] text-ink-soft">
          Copy failed — select the text above and copy it, then paste it into WhatsApp.
        </p>
      )}
    </details>
  );

  const labelCls =
    "font-sans text-[11px] uppercase tracking-[0.2em] text-ink-soft";

  useGSAP(
    () => {
      const scope = ref.current;
      if (!scope) return;
      const mm = reducedMotion();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealPreset(scope, ".rsvp-reveal");
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        settle(scope, ".rsvp-reveal");
      });
      refreshWhenReady();
    },
    { scope: ref }
  );

  return (
    <section
      id="rsvp"
      ref={ref}
      className="grain bg-ivory safe-top safe-bottom px-6 py-20 md:py-28"
    >
      <div className="section-wide w-full">
        {/* Header — label + title + one calm intro line. */}
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="rsvp-reveal font-sans text-[11px] uppercase tracking-[0.3em] text-ink-soft md:text-xs">
            Kindly reply
          </span>
          <h2 className="rsvp-reveal font-display text-4xl font-medium leading-tight text-ink md:text-5xl">
            {rsvp.heading || "RSVP"}
          </h2>
          <p className="rsvp-reveal max-w-xl font-sans text-sm leading-relaxed text-ink-soft md:text-base">
            Let us know whether you&apos;ll join us on {wedding.label}, and how
            many guests will be with you.
          </p>
        </div>

        {/* Persistent live region — wraps the form and the thank-you
            panel, so the swap itself is announced (a live region that
            mounts with its content would not). */}
        <div aria-live="polite">
        {status === "success" ? (
          /* Thank-you screen — the form swaps to a calm panel. */
          <div className="mx-auto mt-12 flex max-w-[560px] flex-col items-center gap-4 text-center">
            <span className="font-sans text-[11px] uppercase tracking-[0.3em] text-ink-soft md:text-xs">
              With love
            </span>
            <h3 className="font-display text-4xl leading-tight text-ink md:text-5xl">
              Thank you, {name.trim()}
            </h3>
            <p className="max-w-md font-sans text-[15px] leading-relaxed text-ink-soft">
              {outcomeLine}
            </p>
            <div className="flex w-full flex-col gap-4">{copyFallback}</div>
            <button
              type="button"
              onClick={reset}
              className="mt-2 select-none font-sans text-[12px] tracking-[0.18em] text-ink-soft underline underline-offset-4 transition-colors duration-150 hover:text-ink"
            >
              Send another reply
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            aria-busy={status === "sending"}
            className="rsvp-reveal mx-auto mt-10 max-w-[560px]"
          >
            {/* Honeypot — visually hidden; if a bot fills it we abort silently */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="sr-only"
            />

            {/* Fields — stacked, hairline separators, no boxes. */}
            <div className="divide-y divide-hairline border-y border-hairline">
              {/* 1 — Your name (underline input, champagne focus). */}
              <div className="py-5">
                <label htmlFor="rsvp-name" className={labelCls}>
                  {rsvp.nameLabel}
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setNameError(false);
                  }}
                  placeholder="Your full name"
                  autoComplete="name"
                  className="mt-3 w-full border-b border-hairline bg-transparent pb-2 font-display text-[18px] text-ink placeholder:text-ink-soft/50"
                />
                {nameError && (
                  <p role="alert" className="mt-3 font-sans text-[13px] text-[#8a6d3b]">
                    Please add your name
                  </p>
                )}
              </div>

              {/* 2 — Guests (minimal select, 1..maxGuests). */}
              <div className="py-5">
                <label htmlFor="rsvp-guests" className={labelCls}>
                  Guests
                </label>
                <div className="relative mt-3">
                  <select
                    id="rsvp-guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full cursor-pointer appearance-none border-b border-hairline bg-transparent pb-2 font-display text-[18px] text-ink"
                  >
                    {Array.from({ length: rsvp.maxGuests }, (_, i) => i + 1).map(
                      (n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "guest" : "guests"}
                        </option>
                      )
                    )}
                  </select>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 font-sans text-sm text-ink-soft"
                  >
                    ▾
                  </span>
                </div>
              </div>

              {/* 3 — Attending (radio pills). */}
              <fieldset className="py-5">
                <legend className={labelCls}>Attending</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {rsvp.options.map((opt) => {
                    const isSel = selected === opt.id;
                    return (
                      <label
                        key={opt.id}
                        className={`cursor-pointer select-none rounded-full border px-5 py-2.5 font-sans text-[13px] tracking-[0.04em] transition-colors duration-150 focus-within:ring-2 focus-within:ring-champagne focus-within:ring-offset-2 focus-within:ring-offset-ivory ${
                          isSel
                            ? "border-champagne bg-champagne text-ink"
                            : "border-hairline text-ink hover:border-champagne"
                        }`}
                      >
                        {opt.label}
                        <input
                          type="radio"
                          name="rsvp-option"
                          value={opt.id}
                          checked={isSel}
                          onChange={() => {
                            setSelected(opt.id);
                            setOptionError(false);
                          }}
                          className="sr-only"
                        />
                      </label>
                    );
                  })}
                </div>
                {optionError && (
                  <p role="alert" className="mt-3 font-sans text-[13px] text-[#8a6d3b]">
                    Please choose an option
                  </p>
                )}
              </fieldset>

              {/* 4 — Note (optional, hairline underline). */}
              <div className="py-5">
                <label htmlFor="rsvp-note" className={labelCls}>
                  {rsvp.noteLabel}
                </label>
                <textarea
                  id="rsvp-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional"
                  className="mt-3 min-h-[72px] w-full resize-y border-b border-hairline bg-transparent pb-2 font-sans text-[15px] leading-relaxed text-ink placeholder:text-ink-soft/50"
                />
              </div>
            </div>

            {/* Feedback zone — announced by the section-level live region. */}
            <div className="mt-8 flex flex-col gap-5">
              {status === "error" && (
                <p
                  role="alert"
                  className="font-sans text-[14px] leading-relaxed text-[#8a6d3b]"
                >
                  {errorLine}
                </p>
              )}

              {hasChannel ? (
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="h-[52px] w-full select-none cursor-pointer rounded-full bg-champagne font-sans text-[12px] tracking-[0.18em] text-ink transition-all duration-200 hover:bg-ink hover:text-ivory active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "sending"
                    ? "Sending…"
                    : status === "error"
                      ? "Try again"
                      : "Send my reply"}
                </button>
              ) : (
                /* No channel configured — graceful degradation. */
                <p className="text-center font-sans text-[13px] text-ink-soft">
                  Our RSVP line is coming soon
                </p>
              )}

              {copyFallback}
            </div>
          </form>
        )}
        </div>

        {/* Deadline hint (config), quiet on ivory. */}
        <p className="mt-8 text-center font-sans text-[12px] tracking-[0.08em] text-ink-soft">
          {`Kindly reply ${rsvp.deadlineLabel}`}
        </p>
      </div>
    </section>
  );
}
