import type { Metadata } from "next";
import { EntryForm } from "@/components/EntryForm";
import { COUNTRIES } from "@/lib/countries";

export const metadata: Metadata = {
  title: "Find My Spotify Audio Twin: Enter Your Wrapped 2026 Card",
  description: "Type in your Spotify Wrapped 2026 Audio Twin card: their star sign, country, top song and the songs you share. You match when your twin does the same.",
  alternates: { canonical: "/find" },
};

export default function Find() {
  return (
    <div className="app-wrap">
      <div className="app-head">
        <p className="kicker">About one minute</p>
        <h1>Type in your Audio Twin card</h1>
        <p>Open Wrapped, find the Audio Twin card and copy what it says. Then tell us a little about you, so your twin’s card can point back at you.</p>
      </div>
      <EntryForm countries={COUNTRIES} />
    </div>
  );
}
