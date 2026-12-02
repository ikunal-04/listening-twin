# Listening Twin Implementation Plan

> **For Claude:** executed directly in-session (ship-today).

**Goal:** One-page Next.js app where Wrapped users enter their twin card and find each other via mutual opt-in.

**Architecture:** Pure matching module (unit-tested) + Postgres via Drizzle. Matches are computed on read
(SQL prefilter → TS scoring), so there is no fan-out recompute. Reveal state lives in a `reveals` table
(from → to); the handle is shown only when both directions exist and both people are 18+. A private secret
link acts as the session.

**Tech Stack:** Next.js (App Router, TS), Tailwind, Drizzle + postgres-js (Neon in prod), Vitest, next/og.

**Simplifications vs spec (ship-today):** song identity = normalized key only (no iTunes-ID equality);
region is display-only; no edit (delete + re-enter); no "found" OG card (tweet text only); no rate limiting.

---

### Task 1: Scaffold
- `create-next-app` (TS, Tailwind, App Router, src/), add drizzle-orm, postgres, drizzle-kit, vitest, nanoid.

### Task 2: Song normalization (TDD)
- `src/lib/normalize.ts`: `songKey(title, artist)`. It lowercases, strips accents and `(…)`/`[…]`, drops
  `feat./ft./with …`, uses the first artist only (split on `, & x feat`), removes punctuation, and collapses spaces.
- `src/lib/normalize.test.ts`: "Khat (feat. X)" by "Navjot Ahuja, Y" == "khat" by "navjot ahuja".

### Task 3: Matching (TDD)
- `src/lib/match.ts`: `describes`, `classify(a,b) → {kind: exact|likely|closest, score, shared}`, `best(me, candidates, excluded)`.
- Rules: describes = twinSign==sign && twinCountry==country. exact = both describe and both top-song
  crosses hold → 100. likely = one direction describes and both crosses hold → 95. Otherwise score:
  shared 15 each (max 45), same top +15, each cross +15, each describes +10, if neither describes then
  same country +5, capped at 99. Show only if ≥ 20.
- `src/lib/match.test.ts`: an exact pair, a likely pair, a decoy (same sign/country, no songs) < 20, and best() skips excluded pairs.

### Task 4: DB
- `src/db/schema.ts`: `entries` (id, secret, sign, country, region, top{key,label}, twin fields,
  shared jsonb [{key,label,plays}], song_keys text[] GIN, handle_platform, handle, is_adult, created_at),
  `reveals` (from_id, to_id, pk), `blocks` (from_id, to_id, pk).
- `src/db/index.ts`: a drizzle client from `DATABASE_URL`. Push with `drizzle-kit push`.

### Task 5: Server logic
- `src/lib/entries.ts`: `createEntry`, `getDashboard(secret)` (prefilter: song_keys overlap OR the sign/country
  cross-describes, limit 500 → best() + incoming reveals), `reveal`, `block`, `deleteEntry`.
- `src/app/actions.ts`: server actions wrapping the above, with input validation.
- `src/app/api/songs/route.ts`: iTunes Search proxy (`revalidate` 24h, 2s timeout).

### Task 6: UI
- `/`: hero + form (client `SongPicker` with debounced search + free-text fallback).
- `/me/[secret]`: best twin card (kind badge, score, shared songs, Reveal/Block), incoming requests,
  share buttons, delete. Remind the user to bookmark the link.
- `/l/[id]` + `opengraph-image.tsx`: the public "Looking for my twin" card (twin description only).
- `/privacy` + "Not affiliated with Spotify" footer.

### Task 7: Verify
- `vitest run`, `next build`, then a local smoke test against local Postgres: two mirrored entries → exact → both reveal → handles shown.
