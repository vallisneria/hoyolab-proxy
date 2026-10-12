# hoyolab-proxy
Generate RSS feeds for Hoyoverse game news.

## Disclaimer
This is an unofficial fan-made project and is not affiliated with, endorsed by, or connected to HoYoverse. All game content and materials are trademarks and copyrights of HoYoverse.

## Is this really a proxy?
**No**. Technically, this is not a proxy server in the usual meaning of the term. However, it's a playful reference to the protagonist in *Zenless Zone Zero*, who is called a "Proxy". 📺

## Development

Install Nix with flakes enabled, then enter the pinned Node.js 24 environment:

```sh
nix develop
npm ci
npm run check
npm test
npm run build
npm run dev
```

If you use direnv with nix-direnv, run `direnv allow` to load the same shell
automatically through `.envrc`. `flake.lock` pins nixpkgs; npm dependencies
remain pinned by `package-lock.json`.

Wrangler serves the app at http://localhost:8787. JSX uses Hono's automatic
JSX runtime. Workers handles compression; no Node compatibility or Temporal
flags are needed. Games are registered in `src/games.ts`; each data source
lives under `src/adapters/` and returns source-neutral feed items that
`src/feed/` renders as RSS.

## Deployment

Production runs on Cloudflare Workers at **hoyolab-proxy.neria.link**, attached
as a [Custom Domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
in `wrangler.toml`. The workers.dev URL is disabled (`workers_dev = false`).

1. Run `npx wrangler whoami` to confirm the intended Cloudflare account.
2. Deploy from an up-to-date `main` with `npm run deploy`. Deploying from
   another branch or a dirty working tree publishes that code to production.
3. Check the home page, `/genshin-impact/info/rss?lang=ko-kr`, and
   `/hsr/notices/rss?lang=en-us` on the production domain.
4. To roll back, run `npx wrangler deployments list` and
   `npx wrangler rollback <version-id>`.

Keep all existing paths and query parameters; subscribers use them directly.

### Deno Deploy retirement

The domain moved from Deno Deploy to Workers. Before deleting the Deno Deploy
app, check whether any subscribers still use its `*.deno.dev` hostname. Such
URLs need a redirect at that hostname or a subscriber migration; the Workers
custom domain cannot redirect them. Removing Deno configuration from this
repository does not delete the deployed app.

## RSS dependency

`@vallisneria/rss` 0.2.0 is installed from JSR through its npm compatibility
registry. Commit `.npmrc` and `package-lock.json` along with `package.json`;
`npm ci` then installs the published version without a sibling checkout or
local archive. No JSR credentials are needed to install this public package.
