import { Hono } from "hono";
import { Service } from "../service.ts";
import { ACCEPT_LANGUAGES, HoyoverseGame, Languages } from "../scheme/mod.ts";
import { Repository } from "../repository.ts";
import { z } from "@zod/zod";
import { InvalidParameterError } from "../error/mod.ts";

const router = new Hono();
const kv = await Deno.openKv();
const repo = new Repository(kv);
const service = new Service(repo);

const GAME: Record<string, HoyoverseGame> = {
  "honkai-impact-3rd": HoyoverseGame.Honkai3rd,
  "genshin-impact": HoyoverseGame.GenshinImpact,
  "honkai-star-rail": HoyoverseGame.HonkaiStarRail,
  "zenless-zone-zero": HoyoverseGame.ZenlessZoneZero,
  "tears-of-themis": HoyoverseGame.TearsOfThemis,
  "honkai-nexus-anima": HoyoverseGame.HonkaiNexusAnima,
  "petit-planet": HoyoverseGame.PetitPlanet,
} as const;

const GAME_REDIRECT: Record<string, string> = {
  "hi3": "honkai-impact-3rd",

  "genshin": "genshin-impact",

  "hsr": "honkai-star-rail",

  "zzz": "zenless-zone-zero",
  "zenless": "zenless-zone-zero",

  "tot": "tears-of-themis",

  "hna": "honkai-nexus-anima",

  "petitplanet": "petit-planet",
  "pp": "petit-planet",
} as const;

router.get("/:game/:type/:ext", async (c) => {
  try {
    const game = z
      .enum([...Object.keys(GAME), ...Object.keys(GAME_REDIRECT)])
      .parse(c.req.param("game"));
    const type = z.enum(["info", "notices"]).parse(c.req.param("type"));
    const ext = z.enum(["rss"]).parse(c.req.param("ext"));
    const lang: Languages = z.enum(ACCEPT_LANGUAGES).parse(c.get("language"));

    if (GAME_REDIRECT[game]) {
      let redirectUrl = `/${GAME_REDIRECT[game]}/${type}/${ext}`;
      const langParam = c.req.query("lang");

      if (langParam) {
        redirectUrl += `?lang=${langParam}`;
      }

      return c.redirect(redirectUrl);
    }

    if (ext === "rss") {
      const response = await service.rss(GAME[game], type, lang);

      return c.body(response, {
        headers: {
          "Content-Type": "application/rss+xml",
        },
      });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new InvalidParameterError("");
    }

    // 원인을 알 수 없는 일반 에러
    return c.json({
      message: "Internal server error",
    }, 500);
  }
});

export default router;
