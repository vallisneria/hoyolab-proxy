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
npm run build
npm run dev
```

If you use direnv with nix-direnv, run `direnv allow` to load the same shell
automatically through `.envrc`. `flake.lock` pins nixpkgs; npm dependencies
remain pinned by `package-lock.json`.

Wrangler serves the app at http://localhost:8787. JSX uses Hono's automatic
JSX runtime. Workers handles compression; no Node compatibility or Temporal
flags are needed. HoYoLab fetching and response validation live under
`src/adapters/hoyolab/` so future sources can have their own adapters.

## Production migration

1. Run `npx wrangler login` and `npx wrangler whoami` to authenticate and
   verify the intended Cloudflare account, then deploy with `npm run deploy`. First validate the workers.dev URL: the home page,
   `/genshin-impact/info/rss?lang=ko-kr`, and `/hsr/notices/rss?lang=en-us`.
2. Keep **hoyolab-proxy.neria.link** and all existing paths and query parameters.
   No subscriber URL change is planned. Record the old DNS settings for rollback.
3. Once validation succeeds, ensure `neria.link` is an active Cloudflare zone,
   resolve any conflicting legacy DNS record, uncomment the custom-domain
   `routes` entry in `wrangler.toml`, and deploy again. Check HTTPS, RSS content,
   redirects, language negotiation, and cache headers on the original domain.
   See [Cloudflare Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/).
4. Monitor production requests and keep the Deno Deploy app available for
   rollback until the cutover is stable. Restore the previous DNS/domain
   configuration if needed.
5. Check whether any subscribers use the old `*.deno.dev` hostname before
   retiring it. Such URLs require a redirect service at that hostname or a
   subscriber migration; the Workers custom domain cannot redirect them itself.
6. Only after migration is verified, remove the legacy Deno Deploy domain
   binding and app in the Deno dashboard. Removing Deno configuration from
   this repository does not delete the deployed app.

### RSS dependency

`@vallisneria/rss` 0.2.0 is installed from JSR through its npm compatibility
registry. Commit `.npmrc` and `package-lock.json` along with `package.json`;
`npm ci` then installs the published version without a sibling checkout or
local archive. No JSR credentials are needed to install this public package.
