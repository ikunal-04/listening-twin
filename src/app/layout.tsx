import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Find Your Spotify Wrapped Audio Twin (2026) | Listening Twin", template: "%s | Listening Twin" },
  description:
    "Got an Audio Twin in Spotify Wrapped 2026? Type in what your card says and match with your real twin when they do too. Free, no login, about a minute.",
  applicationName: SITE_NAME,
  keywords: ["Spotify Audio Twin", "Wrapped 2026 Audio Twin", "find my Audio Twin", "Spotify Wrapped twin", "Audio Twin finder", "who is my Spotify Audio Twin"],
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US" },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};

const PALETTE = `:root{--p-bg:#0d0b12;--p-surface:#1b1722;--p-ink:#fff4e8;--p-muted:#b8ae9f;--p-accent:#c4f53a;--p-accent-ink:#0d0b12;--p-action:#c4f53a;--p-action-ink:#0d0b12;--p-inv-bg:#08070b;--p-inv-surface:#15121b;--p-inv-ink:#fff4e8;--p-inv-muted:#b8ae9f;--p-inv-accent:#c4f53a;--p-inv-accent-ink:#0d0b12;--p-inv-action:#c4f53a;--p-inv-action-ink:#0d0b12;--n-pink:#ff3d9a;--n-lime:#c4f53a;--n-orange:#ff7a2f;--n-yellow:#ffe23d;--n-cyan:#3ee0ff;--n-blue:#4b6bff;--rainbow:#ff3d9a,#ff7a2f,#ffe23d,#c4f53a,#3ee0ff,#4b6bff,#ff3d9a;--font-display:"Bricolage Grotesque",system-ui,sans-serif;--font-text:"Epilogue",system-ui,sans-serif;--font-mono:"JetBrains Mono",ui-monospace,Menlo,monospace;--display-weight:700;--display-tracking:-0.04em;--display-tracking-xl:-0.045em;--ly-scale:0.97}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-type="software" data-radius="round" data-buttons="pill">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Epilogue:wght@400..700&family=JetBrains+Mono:wght@400..500&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/assets/system.css" />
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <style dangerouslySetInnerHTML={{ __html: PALETTE }} />
        <meta name="theme-color" content="#0d0b12" />
      </head>
      <body>
        <header className="nav app-nav">
          <div className="wrap nav__bar">
            <a className="nav__logo" href="/">
              <img src="/favicon.svg" width="28" height="28" alt="" style={{ borderRadius: 7 }} />Listening Twin
            </a>
            <div className="nav__actions">
              <a className="btn btn--primary" href="/find">Find my twin</a>
            </div>
          </div>
        </header>
        <main className="app-main" id="top"><div className="topo" aria-hidden="true"></div>{children}</main>
        <footer className="app-footer">
          <div className="wrap">
            <span>© 2026 Listening Twin. Not affiliated with Spotify.</span>
            <span><a href="/guide/spotify-audio-twin">Audio Twin guide</a> · <a href="/privacy">Privacy</a> · <a href="/">How it works</a></span>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
