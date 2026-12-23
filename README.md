# Zoe Miller Film

Personal site, built with Vite + React + Tailwind and deployed to GitHub Pages. All copy and images come from [Sanity](https://www.sanity.io), so they can be changed without a code change.

## Content (Sanity)

Content is edited in the production studio, **https://zoe-miller-film.sanity.studio** (project `kplwjqr7`, dataset `production`). The site reads published content from Sanity's CDN in the browser, so a published edit shows up on the live site within about a minute, with no rebuild.

If `VITE_USE_SANITY` isn't `true`, the site instead renders the built-in defaults in `src/content/defaults.ts` (images in `src/assets/`) and never contacts Sanity.

- `studio/`: the Sanity Studio source. The schema is in `studio/schemaTypes/`.
  - **Site settings**: browser tab title, name, tagline and the tile wall (drag tiles to reorder them).
  - **About**: heading, portrait and bio.
  - **Films**: the section heading and which films it shows (drag to reorder). The section is hidden until it lists at least one film.
  - **All films**: one document per film, with its title, Zoe's role, an optional short description, a still and any awards. A film only appears on the site once it's added to **Films**.
  - **Social**: the section heading, an optional intro, and the social media posts to embed (drag to reorder). Paste the link to a public Instagram post or reel, TikTok video, or YouTube video or Short. TikTok and YouTube videos play right on the site. Instagram posts also need a cover photo: the site shows the photo, and clicking it opens the post on Instagram. Each post can have a short note under it. The section is hidden until it has at least one post.
- `src/sanity/`: the GROQ query, content types and image URL helpers the site uses.

### Setup

1. `cp .env.example .env.local` and `cp studio/.env.example studio/.env`. Both already point at the production project.
2. The project's **API → CORS origins** (at [sanity.io/manage](https://www.sanity.io/manage)) must include `http://localhost:5173` and `https://zoe-miller-film.github.io`. Credentials aren't needed.
3. In `studio/`: `bun install`, `bunx sanity login`. `bun run seed` loads the default copy and images; it's safe to re-run, as documents that already exist are never overwritten.
4. `bun run deploy` (in `studio/`) redeploys the studio to https://zoe-miller-film.sanity.studio. Invite editors from sanity.io/manage.

### Deploying

`.github/workflows/deploy.yml` builds on every push to `main`, with the production Sanity values set in the workflow itself (they're public, so no secrets are needed). Set **Settings → Pages → Source** to "GitHub Actions".

## Development

```sh
bun install
bun run dev                    # site, http://localhost:5173
cd studio && bun run dev       # studio, http://localhost:3333
```
