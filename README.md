# Listening Twin

Find the stranger from your Spotify Wrapped "listening twin" card. Both twins enter what their
card says; when the two entries describe each other, they match. Handles are swapped only when
both press Reveal (18+ only). Not affiliated with Spotify.

## Run locally

```bash
pnpm install
createdb listening_twin
echo 'DATABASE_URL=postgres://localhost:5432/listening_twin' > .env.local
export $(cat .env.local) && pnpm db:push
pnpm dev
pnpm test   # unit + DB integration tests (integration runs when DATABASE_URL is set)
```

## Deploy (Vercel + Neon)

1. Create a Neon Postgres database and copy its connection string.
2. `export DATABASE_URL=<neon url> && pnpm db:push`
3. Import the repo on Vercel and set the env vars `DATABASE_URL` and (optionally) `NEXT_PUBLIC_SITE_URL=https://your-domain`.
4. Deploy, and check a `/l/<id>` link in an X post preview.

## How matching works

See `src/lib/match.ts` and `docs/superpowers/specs/2026-12-02-listening-twin-design.md`.
Exact twin = each entry's twin description (sign + country) fits the other, and each person's
"twin's top song" is the other's actual top song. Otherwise a 0–94 closeness score is computed from shared songs.
