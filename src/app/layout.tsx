import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  ),
  title: "Listening Twin: a twin finder for Spotify Wrapped listeners",
  description: "Type in what your Wrapped twin card says. When your twin does the same, the two of you match.",
  icons: { icon: "/favicon.svg" },
};

const PALETTE = `:root{--p-bg:#0a0d14;--p-surface:#131824;--p-ink:#e9edf3;--p-muted:#8891a1;--p-accent:#5ab9fc;--p-accent-ink:#0a0d14;--p-action:#5ab9fc;--p-action-ink:#0a0d14;--p-inv-bg:#e9edf3;--p-inv-surface:#d7dbe1;--p-inv-ink:#0a0d14;--p-inv-muted:#54575f;--p-inv-accent:#0a0d14;--p-inv-accent-ink:#e9edf3;--p-inv-action:#0a0d14;--p-inv-action-ink:#e9edf3;--font-display:"Epilogue",system-ui,sans-serif;--font-text:"Epilogue",system-ui,sans-serif;--font-mono:"JetBrains Mono",ui-monospace,Menlo,monospace;--display-weight:400;--display-tracking:-0.035em;--display-tracking-xl:-0.045em;--ly-scale:0.97}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-type="software" data-radius="round" data-buttons="pill">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Epilogue:wght@400..700&family=JetBrains+Mono:wght@400..500&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/assets/system.css" />
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <style dangerouslySetInnerHTML={{ __html: PALETTE }} />
        <meta name="theme-color" content="#0a0d14" />
      </head>
      <body>
        <header className="nav app-nav">
          <div className="wrap nav__bar">
            <a className="nav__logo" href="/">
              <span className="mark" data-mark="stack" aria-hidden="true"></span>Listening Twin
            </a>
            <div className="nav__actions">
              <a className="btn btn--primary" href="/find">Find my twin</a>
            </div>
          </div>
        </header>
        <main className="app-main" id="top">{children}</main>
        <footer className="app-footer">
          <div className="wrap">
            <span>© 2026 Listening Twin. Not affiliated with Spotify.</span>
            <span><a href="/privacy">Privacy</a> · <a href="/">How it works</a></span>
          </div>
        </footer>
      </body>
    </html>
  );
}
