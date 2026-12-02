import { EntryForm } from "@/components/EntryForm";
import { COUNTRIES } from "@/lib/countries";

export default function Home() {
  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">
          Somewhere out there, someone plays <span className="text-pink">your</span> songs.
        </h1>
        <p className="text-lg text-muted">
          Wrapped gave you an anonymous listening twin. Tell us what your card says. When your twin does too, you two
          find each other.
        </p>
        <ol className="grid gap-2 text-sm sm:grid-cols-3">
          {["Copy your Wrapped twin card", "See your closest twin instantly", "Both press reveal → swap handles"].map((t, i) => (
            <li key={t} className="rounded-xl bg-ink-2/80 px-3 py-2">
              <span className="font-display font-extrabold text-sun">{i + 1}.</span> {t}
            </li>
          ))}
        </ol>
      </div>
      <EntryForm countries={COUNTRIES} />
    </div>
  );
}
