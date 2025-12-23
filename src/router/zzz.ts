import { Hono } from "hono";
import i18n from "../i18n/mod.ts";
import { ZzzService } from "../service/zzz.ts";
import { HoyolabRssRouter } from "./rssrouter.ts";

const router = new Hono();

class ZzzRouter extends HoyolabRssRouter {
  override service = new ZzzService();
  override i18n = i18n.game.zenless;
  override infoLink =
    "https://www.hoyolab.com/circles/8/47/official?page_sort=news";
  override noticesLink =
    "https://www.hoyolab.com/circles/8/47/official?page_sort=notices";
}

const routerHelper = new ZzzRouter();

router.get("/info.rss", routerHelper.info.bind(routerHelper));
router.get("/notices.rss", routerHelper.notices.bind(routerHelper));

export default router;
