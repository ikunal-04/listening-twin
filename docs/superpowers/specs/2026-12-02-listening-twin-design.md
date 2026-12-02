# Listening Twin — Design Spec

Date: 2026-12-02
Status: Approved design, pre-implementation

> **Ship-today cut (2026-12-02, supersedes conflicting sections below):**
> - Age is NOT a matching factor anywhere. No age fields; only an "I'm 18+" checkbox (gates reveal).
> - No email / magic link / Resend. On submit the user gets a private secret link
>   (`/me/<secret>`) to bookmark; that link is their session for viewing matches, reveal, edit, delete.
> - No Upstash rate limiting in v1 (add if abused).
> - Deferred: match emails, reports table, unverified-entry cleanup.

## 1. Problem

Spotify Wrapped 2026 shows each user an anonymous "listening twin": age, star sign,
rough location, the twin's top song, and songs you both play (e.g. "Khat — Navjot
Ahuja, played 58 times more"). Users can't find out who that person is.

**Listening Twin** lets both twins find each other: each enters what their Wrapped
card says, and when two entries describe each other, both are told. Contact handles
are swapped only after both agree.

We do not and cannot de-anonymize anyone. A match needs both people to have signed up.

## 2. Goals / Non-goals

**Goals**
- Entering your details takes under 60 seconds, and every user gets a result right away (their closest twin on the site).
- Detect exact twins: two people whose Wrapped cards describe each other.
- Mutual, opt-in handle reveal (Twitter/Instagram).
- Share cards made for Twitter, to drive viral growth.

**Non-goals (v1)**
- No LLM or OCR, and no screenshot uploads. Everything is entered by hand.
- No Spotify login or Spotify API (new dev apps are capped at 25 users).
- No in-app chat, no public profiles, and no way to browse or search users.
- No Spotify branding or logo. A "Not affiliated with Spotify" line goes in the footer.

## 3. User flow

1. **Landing** → headline "Find your Wrapped listening twin" → CTA "Find mine".
2. **Form** (a single page with three sections):
   - *About you*: age (number), star sign (select), country (select) + optional region/state (text), your #1 Wrapped song (song picker).
   - *Your twin (copy from your Wrapped card)*: twin age, twin sign, twin country + optional region, twin's top song (song picker), shared songs (1–5 rows: song picker + optional "played N times more" number).
   - *Reveal details*: handle platform (Twitter/Instagram) + handle, email, checkbox "I'm 18+" (required for the reveal), consent checkbox.
3. **Email magic link** → verifies the email and creates the session. The entry stays `pending_verification` until the link is clicked and isn't matchable before then.
4. **Results page** (`/me`):
   - Exact twin, if found: a "It's them 🎯" card with a Reveal button.
   - Otherwise: the closest twin, "78% twin · 3 shared songs", with a Reveal button (the other side must also accept).
   - A "Help me find my twin" share card.
5. **Reveal**: A presses Reveal → B gets an email "Your twin wants to connect" → B presses Reveal → both see each other's handle. Either side can decline or block.
6. Each user can **edit or delete** their entry at any time. Deleting is a hard delete.

## 4. Song identity

- The song picker calls the **iTunes Search API** (`https://itunes.apple.com/search?term=…&entity=song&limit=8`) through our own `/api/songs/search` proxy, cached for 24h per query. This uses no key.
- The chosen song is stored as `{ itunes_track_id, title, artist }`.
- Free-text fallback: if the user can't find the song, they type a title + artist. We store `song_key = normalize(title) + "|" + normalize(artist)`.
- `normalize`: lowercase, strip accents, remove bracketed parts `(…)`/`[…]`, remove `feat./ft./with …`, remove punctuation, collapse whitespace.
- **Song identity for matching**: `song_key` is always computed (for picked songs too), and two songs are equal if their `itunes_track_id`s are equal OR their `song_key`s are equal. This handles the same song appearing under several iTunes IDs (single vs album).

## 5. Data model (Postgres)

```
users          (id, email unique, created_at)
entries        (id, user_id unique, status enum[pending_verification, active, deleted],
                age int, sign enum, country char(2), region text null,
                top_song_key text, top_song_id bigint null, top_song_label text,
                twin_age int, twin_sign enum, twin_country char(2), twin_region text null,
                twin_top_song_key text, twin_top_song_id bigint null, twin_top_song_label text,
                handle_platform enum[twitter, instagram], handle text,
                is_adult bool, created_at, updated_at)
shared_songs   (entry_id, song_key, song_id bigint null, label text, plays_more int null)
matches        (id, entry_a, entry_b, kind enum[exact, closest], score int,
                a_revealed bool, b_revealed bool, blocked bool, created_at)
                unique(entry_a, entry_b) with entry_a < entry_b
reports        (id, reporter_entry, reported_entry, reason, created_at)
```

## 6. Matching

All matching is plain SQL/TypeScript, with no ML.

### 6.1 Describes(X → Y)
X's twin description fits Y's real details when all of these hold:
- `X.twin_sign = Y.sign`
- `X.twin_country = Y.country` (region is ignored if either side left it blank; if both are given, it must match after normalization)

### 6.2 Exact twin
A and B are exact twins when:
- `Describes(A → B)` AND `Describes(B → A)`, AND
- `A.twin_top_song == B.top_song` AND `B.twin_top_song == A.top_song`, AND
- they share at least 1 song in their shared-songs lists.

If both top-song checks pass but there's no shared-song overlap, it still counts as exact (users often enter only a few of the shared songs).
If only one direction of `Describes` holds and both top songs match, it is a **likely** twin: shown as a closest match with a 95 score and the label "Very likely your twin".

### 6.3 Closest twin score (0–100)
For a pair that isn't exact, sum the following and cap at 100:
- Shared-song overlap (songs in both A's and B's shared-songs lists): 15 each, max 45
- Top song: `A.top == B.top` → 15; `A.twin_top == B.top` or `B.twin_top == A.top` → 15 each
- `Describes(A → B)` → 10; `Describes(B → A)` → 10
- If neither Describes holds: same country +5

Only pairs scoring ≥ 20 are shown. Each user sees their single best match.

### 6.4 When matching runs
- Synchronously, when an entry becomes `active` or is edited: candidates are fetched by SQL prefilter (any song-key overlap on top/twin_top/shared songs, OR `sign`/`twin_sign` cross-match within the same country), then scored in TS.
- New exact matches → an email to both sides ("We may have found your twin 🎯").
- The `matches` table holds the result, so `/me` reads it without recomputing. When a better match appears it replaces the old one, but never one that is mid-reveal or already revealed.

## 7. Reveal & safety

- A handle is shown only when `a_revealed && b_revealed`.
- The reveal requires **both** entries to have `is_adult = true`. Users under 18 still get scores and share cards, but the Reveal button is replaced with "Reveal is 18+ only".
- Block → `blocked = true`, the match is hidden on both sides and never recreated. Report → a `reports` row and a block.
- No endpoint returns another user's data except through a match row the requester belongs to.
- Rate limits: 5 song searches/sec per IP, 3 entry submissions/hour per IP, 10 reveal actions/day per user.
- Emails contain no handles, only "log in to see".
- Privacy page: what we store, deletion at any time, no selling of data, not affiliated with Spotify.

## 8. Share cards (`@vercel/og`)

- `/og/looking/[entryId]`: "Looking for my Wrapped twin: 20 · Libra · USA · ❤️ <twin top song> · Khat ×58 — is this you?" plus the site URL. It contains **only the twin's description and songs**: nothing about the poster, and no handle.
- `/og/found/[matchId]`: "Found my listening twin 🎯 · 92% · 4 shared songs". No handles.
- Share buttons: an X/Twitter intent with prefilled text + link, plus copy link and download PNG.
- The public `/l/[entryId]` page shows the "looking for" card + "Is this you? Enter your Wrapped". The entry ID is an unguessable random ID.

## 9. Stack

- Next.js (App Router) + TypeScript on Vercel
- Postgres on Neon, accessed with Drizzle ORM
- Auth: email magic link (Auth.js email provider or a custom signed token) + Resend
- `@vercel/og` for share images
- Rate limiting: Upstash Redis (`@upstash/ratelimit`)
- UI: Tailwind. A distinctive look that isn't Spotify-green-on-black.

## 10. Error handling

- iTunes API down or slow (>2s) → the picker switches to free-text mode with a notice.
- Invalid form values (age outside 13–99, missing top song, 0 shared songs) → inline validation. Under 13 is not allowed.
- Magic link expired → resend option. Unverified entries are deleted after 7 days.
- Email send failure → logged and retried once. The `/me` page always shows the current state, so email isn't critical.

## 11. Testing

- Unit: `normalize`, `Describes`, exact-twin detection, scoring (table-driven, including edge cases: age ±1, missing region, the same song under different iTunes IDs).
- Integration: the matching run against a test DB with seeded pairs (an exact pair, a likely pair, a decoy with the same sign and country but different songs).
- E2E (Playwright): two users submit mirrored entries → both see an exact match → both reveal → handles visible; a minor + adult pair → no reveal.

## 12. Launch checklist

- Seed the first users from your own Twitter post, with your own "looking for" card as the hero example.
- OG images checked in the Twitter card validator.
- Privacy page + "not affiliated with Spotify" footer.
- Load check: the matching prefilter uses indexes on `song_key`, `(country, sign)` and `(twin_country, twin_sign)`.
