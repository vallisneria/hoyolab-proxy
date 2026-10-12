import { Hono } from "hono";
import { ACCEPT_LANGUAGES, Languages } from "../scheme/mod.ts";
import { findGame } from "../games.ts";
import { buildFeed } from "../feed/build.ts";
import { renderRss } from "../feed/render_rss.ts";
import { z } from "zod";
import { InvalidParameterError } from "../error/mod.ts";

const router = new Hono();

router.get("/:game/:type/:ext", async (c) => {
  try {
    const game = findGame(c.req.param("game"));

    if (!game) {
      throw new InvalidParameterError("");
    }

    const type = z.enum(game.types).parse(c.req.param("type"));
    const ext = z.enum(["rss"]).parse(c.req.param("ext"));
    const lang: Languages = z.enum(ACCEPT_LANGUAGES).parse(c.get("language"));

    if (game.slug !== c.req.param("game")) {
      let redirectUrl = `/${game.slug}/${type}/${ext}`;
      const langParam = c.req.query("lang");

      if (langParam) {
        redirectUrl += `?lang=${langParam}`;
      }

      return c.redirect(redirectUrl);
    }

    const feed = await buildFeed(game, type, lang);

    return c.body(renderRss(feed), {
      headers: {
        "Content-Type": "application/rss+xml",
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof InvalidParameterError) {
      throw new InvalidParameterError("");
    }

    // 원인을 알 수 없는 일반 에러
    console.error(error);
    return c.json({
      message: "Internal server error",
    }, 500);
  }
});

export default router;
