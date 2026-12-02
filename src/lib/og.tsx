import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

export function ogCard({ kicker, title, lines }: { kicker: string; title: string; lines: string[] }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: 64, color: "#fdf3e7",
          background: "radial-gradient(circle at 0% 0%, #6b2153 0%, #120d1d 55%), #120d1d",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#ff5fa2", letterSpacing: 4, textTransform: "uppercase" }}>{kicker}</div>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.02, maxWidth: 1050 }}>{title}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {lines.slice(0, 4).map((l) => (
            <div key={l} style={{ fontSize: 32, color: "#fdf3e7", display: "flex" }}>🎧 {l}</div>
          ))}
          <div style={{ fontSize: 26, color: "#ffc94d", marginTop: 16, display: "flex" }}>Is this you? → listeningtwin</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
