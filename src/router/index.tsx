import { Hono } from "hono";

const router = new Hono();

router.get("/favicon.ico", (c) => {
  return c.redirect("https://www.hoyolab.com/favicon.ico");
});

router.get("/", (c) => {
  return c.html(Index());
});

const Index = () => {
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Hoyolab Proxy</title>
        <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4">
        </script>
      </head>
      <body class="bg-gray-50 min-h-screen flex items-center justify-center p-6">
        <div class="bg-white rounded-lg shadow max-w-2xl w-full p-8">
          <div class="text-center pb-8">
            <h1 class="text-3xl font-bold text-gray-900 pb-1">Hoyolab Proxy</h1>
            <p class="text-gray-600">RSS feeds for Hoyoverse game news</p>
          </div>

          <div class="pb-8">
            <h2 class="text-xl font-semibold text-gray-900 pb-4">
              Available Feeds
            </h2>
            <ul class="flex flex-col gap-3">
              {FeedList("Honkai Impact 3rd", "honkai-impact-3rd")}
              {FeedList("Genshin Impact", "genshin-impact")}
              {FeedList("Honkai: Star Rail", "honkai-star-rail")}
              {FeedList("Zenless Zone Zero", "zenless-zone-zero")}
              {FeedList("Tears of Themis", "tears-of-themis")}
              {FeedList("Honkai: Nexus Anima", "honkai-nexus-anima")}
              {FeedList("Petit Planet", "petit-planet")}
            </ul>
          </div>

          <div class="flex flex-col gap-2">
            <div class="text-sm text-neutral-500">
              This is an unofficial fan-made project and is not affiliated with,
              endorsed by, or connected to HoYoverse. All game content and
              materials are trademarks and copyrights of HoYoverse.
            </div>
            <div class="flex gap-4">
              <a
                class="text-blue-600 hover:underline text-sm"
                href="https://gitlab.com/vallisneria/hoyolab-proxy"
              >
                Source Code
              </a>

              <a
                class="text-blue-600 hover:underline text-sm"
                href="https://gitlab.com/vallisneria/hoyolab-proxy/-/blob/main/THIRD-PARTY-LICENSES.md"
              >
                Open Source License
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
};

const FeedList = (
  name: string,
  shortName: string,
) => (
  <li class="border rounded p-4 flex items-center justify-between">
    <span class="font-medium text-gray-900">
      {name}
    </span>
    <div class="flex gap-4">
      <a
        href={`/${shortName}/info/rss`}
        class="text-blue-600 hover:underline text-sm"
      >
        Info
      </a>

      <a
        href={`/${shortName}/notices/rss`}
        class="text-blue-600 hover:underline text-sm"
      >
        Notices
      </a>
    </div>
  </li>
);

export default router;
