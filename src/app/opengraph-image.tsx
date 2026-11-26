import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { invite } from "@/config/invite";

// Image metadata (consumed by Next for og:image:alt / width / height / type).
export const alt = `${invite.couple.display} — Wedding Invitation, ${invite.wedding.label}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Real editorial faces (woff1 — the only format satori can load besides
// ttf/otf), matched to the on-page Cormorant Garamond + Manrope.
const cormorant = await readFile(
  join(process.cwd(), "src/assets/fonts/cormorant-garamond-500.woff")
);
const manrope = await readFile(
  join(process.cwd(), "src/assets/fonts/manrope-400.woff")
);

// Palette (mirrors the editorial token set).
const ivory = "#FAF7F2";
const espresso = "#2A211B";
const champagne = "#B8955A";

// "28 · 02 · 2027" — derived from the config date (zero-padded D · M · YYYY).
const [yyyy, mm, dd] = invite.wedding.dateISO.slice(0, 10).split("-");
const dateLine = `${dd} · ${mm} · ${yyyy} — ${
  invite.venue.address.split(",")[1]?.trim().toUpperCase() ?? ""
}`;

const cormorantFont = {
  name: "Cormorant Garamond",
  data: cormorant,
  weight: 500 as const,
  style: "normal" as const,
};
const manropeFont = {
  name: "Manrope",
  data: manrope,
  weight: 400 as const,
  style: "normal" as const,
};

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: ivory,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Manrope",
        }}
      >
        {/* Champagne hairline frame, inset 40px. */}
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 40,
            right: 40,
            bottom: 40,
            border: `1px solid ${champagne}`,
          }}
        />

        {/* Centered stack. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              color: champagne,
              fontSize: 30,
              letterSpacing: 16,
              marginBottom: 48,
            }}
          >
            THE WEDDING OF
          </div>

          <div
            style={{
              fontFamily: "Cormorant Garamond",
              color: espresso,
              fontSize: 150,
              letterSpacing: 2,
            }}
          >
            {invite.couple.display}
          </div>

          {/* Champagne hairline divider. */}
          <div
            style={{
              width: 220,
              height: 1,
              backgroundColor: champagne,
              margin: "56px 0",
            }}
          />

          <div
            style={{
              color: espresso,
              fontSize: 34,
              letterSpacing: 10,
            }}
          >
            {dateLine}
          </div>

          {/* Hashtag — small caps, bottom of the stack. */}
          <div
            style={{
              marginTop: 48,
              color: champagne,
              fontSize: 24,
              letterSpacing: 8,
            }}
          >
            {invite.couple.hashtag}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [cormorantFont, manropeFont],
    }
  );
}
