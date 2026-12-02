import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getById } from "@/lib/entries";
import { countryName } from "@/lib/countries";

export const instant = false;

export async function generateMetadata({ params }: PageProps<"/l/[id]">): Promise<Metadata> {
  const e = await getById((await params).id);
  if (!e) return {};
  const title = `Looking for my listening twin: a ${e.twinSign} in ${countryName(e.twinCountry)}`;
  return { title, description: `Top song: ${e.twinTopLabel}. Is this you?`, twitter: { card: "summary_large_image" } };
}

export default async function Looking({ params }: PageProps<"/l/[id]">) {
  const e = await getById((await params).id);
  if (!e) notFound();
  return (
    <div className="space-y-8">
      <p className="font-display text-sm font-extrabold uppercase tracking-widest text-pink">Missing: one listening twin</p>
      <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight">
        A {e.twinSign} in {e.twinRegion ? `${e.twinRegion}, ` : ""}{countryName(e.twinCountry)}.
      </h1>
      <div className="space-y-3 rounded-3xl border border-ink-3 bg-ink-2 p-6">
        <p className="text-muted">Their top song: <span className="text-cream">{e.twinTopLabel}</span></p>
        <ul className="space-y-1">
          {e.shared.map((s) => (
            <li key={s.key}>🎧 {s.label}{s.plays ? <span className="text-sun"> · ×{s.plays}</span> : null}</li>
          ))}
        </ul>
      </div>
      <p className="text-lg">Is this you? Enter your Wrapped and see if you match.</p>
      <Link href="/" className="block rounded-2xl bg-pink px-6 py-4 text-center font-display text-lg font-extrabold text-ink">
        Check if it&apos;s me
      </Link>
    </div>
  );
}
