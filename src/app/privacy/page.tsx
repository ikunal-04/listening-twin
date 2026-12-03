export const metadata = { title: "Privacy", description: "What Listening Twin stores about you, who can see it and how to delete it.", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <div className="app-wrap">
      <div className="app-head"><p className="kicker">Privacy</p><h1>What we keep, and who sees it</h1></div>
      <div className="prose">
        <p>We store only what you submit: your age, star sign, country, optional city, what your Wrapped card says about your twin and, if you are 18 or older, one social handle. Your screenshot is read on your device and never uploaded.</p>
        <p>If you give us an email address, we use it only to send your private link and to tell you when your twin, a closer twin, or a Reveal happens. It is never shown to anyone, and you can stop the emails from your private page.</p>
        <p><strong>Your handle is never shown to anyone</strong> unless you and your match both press Reveal.</p>
        <p>There are no public profiles and no way to search or browse people. Share links show only what your Wrapped says about your twin.</p>
        <p>There is no login. Your private link is your key: anyone with it can manage your entry, so do not post it.</p>
        <p>Delete your entry any time from your private page; it is removed at once. We do not sell data or run ads.</p>
        <p>Listening Twin is a fan project and is not affiliated with or endorsed by Spotify.</p>
      </div>
    </div>
  );
}
