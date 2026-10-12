# Agent Memo: hoyolab-proxy

## Runtime and development

This is a Cloudflare Workers application using Hono, Zod, and
`@vallisneria/rss` 0.2.0 (Date-based, with no Temporal dependency).
Use `nix develop` for Node.js 24 from the pinned `flake.lock`, then `npm ci`.
With direnv and nix-direnv installed, `direnv allow` loads `.envrc` automatically.

- `npm run dev`: local Wrangler/workerd server.
- `npm run check`: strict TypeScript check.
- `npm run build`: bundle for Workers without deploying.
- `npm run deploy`: deploy to Cloudflare (requires account access).

There is no automated test suite. Review changes independently and check
routing, language negotiation, RSS output, and error behavior locally.

## Structure and request flow

- `src/main.ts`: Hono middleware, errors, and default Worker export.
  Workers handles response compression.
- `src/router/`: landing page and `/:game/:type/rss`, including short-name
  redirects and `?lang=` / Accept-Language support.
- `src/service.ts`: RSS metadata and item rendering.
- `src/adapters/hoyolab/repository.ts`: HoYoLab HTTP integration.
- `src/adapters/hoyolab/news.ts`: HoYoLab response validation and types.
- `src/scheme/`: shared language/game definitions and re-exports.
- `src/i18n/`, `src/error/`, `src/util/`: translations, errors, media helpers.

Requests pass through the router and service to the HoYoLab adapter, then
return RSS XML. Keep feed paths, aliases, language parameters, and article
GUIDs stable during migration. New data-source adapters belong under
`src/adapters/`; this migration does not change the feed's business behavior.

## Deployment

`wrangler.toml` deploys to the custom domain `hoyolab-proxy.neria.link`
(production); workers.dev is disabled. `npm run deploy` publishes the current
working tree straight to production, so never run it from a feature branch or
without being asked. See README.md for deployment, rollback, and Deno Deploy
retirement. Local verification is not evidence of production state.
