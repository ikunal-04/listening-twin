import type { Metadata } from "next";
import { TwinForm } from "@/components/TwinForm";
import { COUNTRIES } from "@/lib/countries";

export const metadata: Metadata = {
  title: "Find My Spotify Audio Twin: Add Your Wrapped 2026 Screenshot",
  description: "Add a screenshot of your Spotify Wrapped 2026 Audio Twin card. We read it on your phone, then match you when your twin does the same.",
  alternates: { canonical: "/find" },
};

export default function Find() {
  return (
    <div className="app-wrap">
      <div className="app-head">
        <p className="kicker">About 20 seconds</p>
        <h1>Find your Audio Twin</h1>
        <p>Screenshot the Audio Twin card in your Wrapped and add it here. When your twin does the same, you match.</p>
      </div>
      <TwinForm countries={COUNTRIES} />
    </div>
  );
}
