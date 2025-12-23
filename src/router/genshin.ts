import { Hono } from "hono";
import i18n from "../i18n/mod.ts";
import { GenshinService } from "../service/genshin.ts";
import { HoyolabRssRouter } from "./rssrouter.ts";

const router = new Hono();

class GenshinRouter extends HoyolabRssRouter {
  override service = new GenshinService();
  override i18n = i18n.game.genshin;
  override infoLink =
    "https://www.hoyolab.com/circles/2/27/official?page_sort=news";
  override noticesLink =
    "https://www.hoyolab.com/circles/2/27/official?page_sort=notices";
}

const routerHelper = new GenshinRouter();

router.get("/info.rss", routerHelper.info.bind(routerHelper));
router.get("/notices.rss", routerHelper.notices.bind(routerHelper));

export default router;
