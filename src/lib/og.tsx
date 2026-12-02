import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

export function ogCard({ kicker, title, lines }: { kicker: string; title: string; lines: string[] }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: 64, color: "#e9edf3",
          background: "radial-gradient(circle at 0% 0%, #123a5c 0%, #0a0d14 60%), #0a0d14",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#5ab9fc" }}>{kicker}</div>
          <div style={{ fontSize: 68, fontWeight: 400, letterSpacing: -2, lineHeight: 1.02, maxWidth: 1050 }}>{title}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {lines.slice(0, 4).map((l) => (
            <div key={l} style={{ fontSize: 32, color: "#e9edf3", display: "flex" }}>♪ {l}</div>
          ))}
          <div style={{ fontSize: 26, color: "#8891a1", marginTop: 16, display: "flex" }}>Is this you? listening-twin.vercel.app</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
