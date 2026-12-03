import type { Metadata } from "next";
import { EntryForm } from "@/components/EntryForm";
import { COUNTRIES } from "@/lib/countries";

export const metadata: Metadata = { title: "Find your Wrapped Audio Twin: Listening Twin" };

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
