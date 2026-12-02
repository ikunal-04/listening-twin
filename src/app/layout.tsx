import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import "./globals.css";

const body = Geist({ variable: "--font-body", subsets: ["latin"] });
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["600", "800"] });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  ),
  title: "Listening Twin — find the stranger from your Wrapped",
  description:
    "Your Wrapped says someone out there plays the same songs as you. Enter what your card says. When your twin does too, you'll find each other.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className="glow min-h-full flex flex-col font-sans">
        <header className="mx-auto w-full max-w-2xl px-4 pt-6">
          <Link href="/" className="font-display text-lg font-extrabold tracking-tight">
            listening<span className="text-pink">twin</span>
          </Link>
        </header>
        <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">{children}</main>
        <footer className="mx-auto w-full max-w-2xl px-4 pb-8 text-xs text-muted">
          Not affiliated with Spotify. Fan-made. · <Link href="/privacy" className="underline">Privacy</Link>
        </footer>
      </body>
    </html>
  );
}
