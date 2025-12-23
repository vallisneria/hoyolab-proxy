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
          <div class="text-center mb-8">
            <div class="text-5xl mb-2">📺</div>
            <h1 class="text-3xl font-bold text-gray-900 mb-1">Hoyolab Proxy</h1>
            <p class="text-gray-600">RSS feeds for Hoyoverse games news</p>
          </div>

          <div class="mb-8">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">
              Available Feeds
            </h2>
            <ul class="space-y-3">
              {FeedList("🌟", "Genshin Impact", "genshin")}
              {FeedList("🚂", "Honkai: Star Rail", "hsr")}
              {FeedList("⚡", "Zenless Zone Zero", "zzz")}
            </ul>
          </div>
        </div>
      </body>
    </html>
  );
};

const FeedList = (
  emoji: string,
  name: string,
  shortName: string,
) => (
  <li class="border rounded p-4 flex items-center justify-between">
    <span class="font-medium text-gray-900">
      {emoji} {name}
    </span>
    <div class="flex gap-4">
      <a
        href={`/${shortName}/info.rss`}
        class="text-blue-600 hover:underline text-sm"
      >
        Info
      </a>

      <a
        href={`/${shortName}/notices.rss`}
        class="text-blue-600 hover:underline text-sm"
      >
        Notices
      </a>
    </div>
  </li>
);

export default router;
