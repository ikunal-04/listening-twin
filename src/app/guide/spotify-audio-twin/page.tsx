import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

const TITLE = "What Is the Spotify Wrapped Audio Twin, and How Do You Find Yours?";
const DESC =
  "Spotify Wrapped 2026 matches you with an anonymous Audio Twin. What the card shows, who gets one, why you cannot message them in Spotify, and how to find your real twin.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} (2026)` },
  description: DESC,
  alternates: { canonical: "/guide/spotify-audio-twin" },
  openGraph: { type: "article", title: TITLE, description: DESC, url: "/guide/spotify-audio-twin" },
};

const FAQ = [
  ["What is a Spotify Audio Twin?", "A listener Spotify Wrapped 2026 paired you with because your listening is alike. They are usually in another country, and the match is anonymous both ways."],
  ["What does the Audio Twin card show?", "Reported details include your twin's age, city, star sign, when they joined Spotify and how much they usually listen, and sometimes a genre or song you both play on repeat."],
  ["Who gets an Audio Twin?", "Only listeners aged 18 or over, and not every listener gets one."],
  ["Can I message my Audio Twin on Spotify?", "No. Spotify shares no identifying details with either twin and has announced no way to contact them."],
  ["How do I find out who my Audio Twin is?", "Add a screenshot of your card on Listening Twin. When your twin adds theirs, the two cards point at each other and you match. Handles are swapped only if you both press Reveal."],
] as const;

const SOURCES = [
  ["Engadget", "https://www.engadget.com/2333246/spotify-wrapped-2026-will-reveal-an-audio-twin-that-shares-your-musical-tastes/"],
  ["Quartz", "https://qz.com/spotify-audio-twin-wrapped"],
  ["TechCrunch", "https://techcrunch.com/2026/12/02/spotify-wrapped-2026-introduces-audio-twins-artist-trading-cards-and-a-time-machine/"],
  ["Forbes", "https://www.forbes.com/sites/monicamercuri/2026/12/02/spotify-wrapped-2026-users-want-to-find-their-audio-twins-and-theyre-getting-creative/"],
  ["Yahoo", "https://www.yahoo.com/entertainment/music/article/whos-your-spotify-audio-twin-how-to-find-your-musical-match-in-wrapped-2026-125959973.html"],
] as const;

export default function Guide() {
  const url = `${SITE_URL}/guide/spotify-audio-twin`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: TITLE,
      description: DESC,
      datePublished: "2026-12-03",
      dateModified: "2026-12-03",
      mainEntityOfPage: url,
      author: { "@type": "Organization", name: "Listening Twin", url: SITE_URL },
      publisher: { "@type": "Organization", name: "Listening Twin", logo: { "@type": "ImageObject", url: `${SITE_URL}/icon` } },
      image: `${SITE_URL}/opengraph-image`,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Listening Twin", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Spotify Audio Twin guide", item: url },
      ],
    },
  ];

  return (
    <article className="app-wrap guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="app-head">
        <p className="kicker">Spotify Wrapped 2026 guide</p>
        <h1>What is the Spotify Audio Twin, and how do you find yours?</h1>
        <p>Wrapped 2026 paired listeners with a stranger who listens like they do. Here is what the Audio Twin card tells you, what it leaves out, and how to find the real person.</p>
      </div>

      <div className="prose">
        <h2>What the Audio Twin is</h2>
        <p>Spotify Wrapped 2026, released on 2 December 2026, matches you with an <strong>Audio Twin</strong>: an anonymous listener whose taste is close to yours. Your twin is usually in another country. Coverage says the match leans on one artist central to your listening and one that stands out from your usual rotation.</p>

        <h2>What the card shows</h2>
        <ul>
          <li>Your twin’s age, city and star sign</li>
          <li>When they joined Spotify and how much they usually listen</li>
          <li>Sometimes a top genre or a song you both play on repeat</li>
          <li>A gift: a song from your twin’s most-played tracks</li>
        </ul>
        <p>You find it in the Wrapped feed at the top of the Home screen in the Spotify mobile app.</p>

        <h2>Who gets one</h2>
        <p>Only listeners aged <strong>18 or over</strong> can get an Audio Twin, and not every listener gets one.</p>

        <h2>Why you cannot message your twin on Spotify</h2>
        <p>The match is anonymous in both directions. Spotify shares nothing that identifies either of you and has announced no way to contact your twin. So people are posting their cards online, hoping their twin sees them.</p>

        <h2>How to find your real Audio Twin</h2>
        <ol>
          <li><strong>Add your screenshot.</strong> Screenshot the Audio Twin card in Wrapped and add it. We read the age, star sign and city right on your phone.</li>
          <li><strong>Add yourself.</strong> Your own age, star sign and city, so your twin’s card can point back at you.</li>
          <li><strong>Match.</strong> When your twin adds theirs, both cards describe each other and you get an exact match. Until then you see the closest twin on the site.</li>
          <li><strong>Reveal.</strong> Handles stay hidden until you both press Reveal.</li>
        </ol>
        <p>Listening Twin is a free fan project. It never connects to your Spotify account and is not affiliated with Spotify.</p>
      </div>

      <a className="btn btn--primary btn-block" href="/find">Find my Audio Twin</a>

      <div className="prose">
        <h2>Questions</h2>
        {FAQ.map(([q, a]) => (
          <div key={q}><h3>{q}</h3><p>{a}</p></div>
        ))}
        <h2>Sources</h2>
        <ul>{SOURCES.map(([n, u]) => <li key={u}><a href={u} rel="noopener" target="_blank">{n}</a></li>)}</ul>
      </div>
    </article>
  );
}
