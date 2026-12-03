import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const bold = readFile(join(process.cwd(), "assets/bricolage-800.ttf"));
const semi = readFile(join(process.cwd(), "assets/bricolage-600.ttf"));

export const ogSize = { width: 1200, height: 630 };

const SONG_COLOURS = ["#c4f53a", "#3ee0ff", "#ffe23d", "#ff7a2f"];

export async function ogCard({ kicker, title, lines, foot = "Is this you? twin-unwrapped.live", cache = false }: { kicker: string; title: string; lines: string[]; foot?: string; cache?: boolean }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: 64, color: "#0d0b12", fontFamily: "Bricolage",
          background: "linear-gradient(135deg, #ff3d9a 0%, #ff7a2f 55%, #ffe23d 100%)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex" }}>
            <div style={{ fontSize: 26, fontWeight: 600, background: "#0d0b12", color: "#c4f53a", padding: "8px 20px", borderRadius: 999 }}>{kicker}</div>
          </div>
          <div style={{ fontSize: 66, fontWeight: 800, letterSpacing: -2.5, lineHeight: 1.0, maxWidth: 1060 }}>{title}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {lines.slice(0, 4).map((l, i) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, fontWeight: 600 }}>
              <div style={{ width: 18, height: 18, borderRadius: 999, background: SONG_COLOURS[i % SONG_COLOURS.length], border: "3px solid #0d0b12" }} />
              {l}
            </div>
          ))}
          <div style={{ fontSize: 24, fontWeight: 600, marginTop: 14, display: "flex" }}>{foot}</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      // Let the CDN keep it: X gives up on slow card images, and a cold render is slow.
      headers: cache ? { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" } : undefined,
      fonts: [{ name: "Bricolage", data: await bold, weight: 800, style: "normal" }, { name: "Bricolage", data: await semi, weight: 600, style: "normal" }] },
  );
}
