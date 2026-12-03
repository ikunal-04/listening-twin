import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // private pages stay out; share pages (/l) stay crawlable for X previews but carry noindex
    rules: { userAgent: "*", allow: "/", disallow: ["/me/", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
