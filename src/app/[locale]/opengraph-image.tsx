import { ImageResponse } from "next/og";
import { getPlans } from "@/lib/plans-server";

export const runtime = "edge";
export const alt = "RUTA34 Telecom — eSIM para Europa";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// ── Image ────────────────────────────────────────────────────────────────────
export default async function OgImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Get minimum price from database (always fresh)
  let minPrice = 19.90;
  try {
    const plans = await getPlans({ webOnly: true });
    if (plans.length > 0) {
      minPrice = Math.min(...plans.map((p) => p.price_usd));
    }
  } catch {
    // Fallback to default price if DB fails
  }

  // Format price based on locale
  const formattedPrice =
    locale === "pt"
      ? `A partir de USD ${minPrice.toFixed(2).replace(".", ",")}`
      : `Desde USD ${minPrice.toFixed(2)}`;

  // Per-locale copy
  const copy =
    locale === "pt"
      ? {
          headline: "Chega na Europa",
          accent: "e já está conectado.",
          sub: `eSIM instantâneo · 30+ países · ${formattedPrice}`,
        }
      : {
          headline: "Llegás a Europa",
          accent: "y ya estás conectado.",
          sub: `eSIM instantánea · 30+ países · ${formattedPrice}`,
        };

  // Inter 700 via JSDelivr (fontsource mirror) — woff is Satori-compatible
  let fontData: ArrayBuffer | undefined;
  try {
    fontData = await fetch(
      "https://cdn.jsdelivr.net/npm/@fontsource/inter@5/files/inter-latin-700-normal.woff"
    ).then((r) => r.arrayBuffer());
  } catch {
    // Falls back to system-ui — image still renders, just without Inter
  }

  const fonts = fontData
    ? [
        {
          name: "Inter",
          data: fontData,
          style: "normal" as const,
          weight: 700 as const,
        },
      ]
    : [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          backgroundColor: "#FAF7F2",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        }}
      >
        {/* ── Main content ── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 80px 60px 88px",
            width: "100%",
          }}
        >
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "28px",
                backgroundColor: "#F26B4A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                fontWeight: 700,
                color: "#FFFFFF",
              }}
            >
              34
            </div>
            <span
              style={{
                color: "#1B2F4E",
                fontSize: "34px",
                fontWeight: 700,
                letterSpacing: "-0.8px",
                lineHeight: 1,
              }}
            >
              RUTA34
            </span>
          </div>

          {/* Headline block */}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                color: "#1B2F4E",
                fontSize: "84px",
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: "-2.5px",
              }}
            >
              {copy.headline}
            </span>
            <span
              style={{
                color: "#F26B4A",
                fontSize: "84px",
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: "-2.5px",
              }}
            >
              {copy.accent}
            </span>
          </div>

          {/* Bottom row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            <span
              style={{
                color: "#59677C",
                fontSize: "22px",
                fontWeight: 700,
                letterSpacing: "-0.3px",
              }}
            >
              {copy.sub}
            </span>
            <span
              style={{
                color: "#59677C",
                fontSize: "16px",
                fontWeight: 700,
                letterSpacing: "0.05em",
              }}
            >
              esimruta34.com
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
