export const metadata = { title: "Privacy — Listening Twin" };

export default function Privacy() {
  return (
    <article className="space-y-4 text-muted [&_h1]:text-cream [&_strong]:text-cream">
      <h1 className="font-display text-4xl font-extrabold">Privacy</h1>
      <p>We store only what you type: your star sign, country, optional city, your top song, what your Wrapped card says about your twin, and (if you&apos;re 18+) one social handle.</p>
      <p><strong>Your handle is never shown to anyone</strong> unless you and your match both press Reveal.</p>
      <p>There are no public profiles and no way to search or browse people. Share links show only what your Wrapped says about your twin.</p>
      <p>There&apos;s no login — your private link is your key. Anyone with it can manage your entry, so don&apos;t post it.</p>
      <p>Delete your entry anytime from your private page; it&apos;s removed immediately. We don&apos;t sell data or run ads.</p>
      <p>This is a fan project and is not affiliated with or endorsed by Spotify.</p>
    </article>
  );
}
