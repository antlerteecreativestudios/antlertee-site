# CLAUDE.md

@AGENTS.md

Antlertee Creative Studios production website (antlerteecreativestudios.com). Next.js on Vercel: statically generated pages, a leads inbox and a Shopify-style `/admin` (Neon Postgres + Vercel Blob). See `README.md` and `docs/`.

## Worktrees (same repo)
- `site` (this folder, branch `admin-cms`): live code + 14 Nov work (blog posts, tech pack builder, SEO fixes) + the admin. Port 5192.
- `site-baseline`: exact live code (c338e78), port 5193.
- `site-release` (branch `release/2026-11-14`): the public-site release without the half-built admin.

## Commands
- `npm run dev` (http://127.0.0.1:5192), `npm run build`
- `npm test`, `npm run lint`, `npm run typecheck`
- `npm run db:migrate` (reads `.env.local`)

## Rules
- Production deploys come from the client's GitHub repo and the client's own Vercel team `antlertee`, not the user's account. Never deploy, change DNS or push without the user's approval.
- One admin user. Leads stay in the Neon admin.
- Client logos (Spotify, Valour and others) are approved for the site.
- No bracket labels in UI copy. CTAs are short and click-worthy.
- Back up before big rebuilds (`../site-backups/`). Never discard uncommitted work.
