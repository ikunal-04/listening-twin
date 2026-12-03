import { SITE_URL } from "./site";

/**
 * Render the share page's card image once, right after an entry is made, so the CDN has it
 * before anyone posts the link. X drops the image from a card when the first fetch is slow.
 */
export async function warmShareCard(id: string) {
  if (!process.env.VERCEL) return;
  try {
    const html = await (await fetch(`${SITE_URL}/l/${id}`, { headers: { "user-agent": "Twitterbot/1.0" } })).text();
    const img = html.match(/name="twitter:image" content="([^"]+)"/)?.[1]?.replace(/&amp;/g, "&");
    if (img) await fetch(img, { headers: { "user-agent": "Twitterbot/1.0" } });
  } catch (e) {
    console.error("[warm]", e);
  }
}
