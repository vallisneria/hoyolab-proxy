# Agent Memo: hoyolab-proxy

## Runtime and development

This is a Cloudflare Workers application using Hono, Zod, and
`@vallisneria/rss` 0.2.0 (Date-based, with no Temporal dependency).
Use `nix develop` for Node.js 24 from the pinned `flake.lock`, then `npm ci`.
With direnv and nix-direnv installed, `direnv allow` loads `.envrc` automatically.

- `npm run dev`: local Wrangler/workerd server.
- `npm run check`: strict TypeScript check.
- `npm test`: Vitest suite under `test/`.
- `npm run build`: bundle for Workers without deploying.
- `npm run deploy`: deploy to Cloudflare (requires account access).

`test/app.test.ts` replaces upstream `fetch` with synthetic fixtures and pins
the whole app's responses: landing page and RSS bodies as file snapshots under
`test/__snapshots__/`, plus upstream parameters, language negotiation,
redirects, and error responses. An unexpected snapshot diff is a behavior
change; update snapshots (`npx vitest run -u`) only when the change is
intended. Tests run in Node, so still check workerd with `npm run dev`.

## Structure and request flow

- `src/main.ts`: Hono middleware, errors, and default Worker export.
  Workers handles response compression.
- `src/router/`: landing page and `/:game/:type/rss`, including short-name
  redirects and `?lang=` / Accept-Language support.
- `src/games.ts`: game registry (slug, aliases, names, data source). The
  router and landing page read only this list.
- `src/feed/`: source-neutral `Game` interface and `FeedItem` model,
  `buildFeed` (title and common categories), and `renderRss`.
- `src/adapters/hoyolab/`: HoYoLab HTTP integration (`repository.ts`),
  response validation (`news.ts`), circle IDs (`game.ts`), and the
  `hoyolabGame` factory that maps posts to `FeedItem` (`source.ts`).
- `src/scheme/`: shared language definitions.
- `src/i18n/`, `src/error/`, `src/util/`: translations, errors, media helpers.

Requests go router → registry `Game` → adapter → `buildFeed` → `renderRss`.
Adapters return `FeedItem`s and know nothing about RSS; the renderer knows
nothing about upstream formats. A new data source is a new adapter under
`src/adapters/` that implements `Game`, plus registry entries. Keep feed
paths, aliases, language parameters, and article GUIDs stable.

## Deployment

`wrangler.toml` deploys to the custom domain `hoyolab-proxy.neria.link`
(production); workers.dev is disabled. `npm run deploy` publishes the current
working tree straight to production, so never run it from a feature branch or
without being asked. See README.md for deployment, rollback, and Deno Deploy
retirement. Local verification is not evidence of production state.
