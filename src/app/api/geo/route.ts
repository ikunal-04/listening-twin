import type { NextRequest } from "next/server";

/** Where the visitor is, from Vercel's IP lookup, so "you" comes prefilled. */
export function GET(req: NextRequest) {
  const h = req.headers;
  const dec = (v: string | null) => {
    try { return v ? decodeURIComponent(v) : null; } catch { return v; }
  };
  return Response.json(
    { country: h.get("x-vercel-ip-country"), city: dec(h.get("x-vercel-ip-city")) },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
