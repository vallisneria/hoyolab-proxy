import { Hono } from "hono";
import { HsrService } from "../service/hsr.ts";
import i18n from "../i18n/mod.ts";
import { HoyolabRssRouter } from "./rssrouter.ts";

const router = new Hono();

class HsrRssRouter extends HoyolabRssRouter {
  override service: HsrService = new HsrService();
  override i18n = i18n.game.hsr;
  override infoLink =
    "https://www.hoyolab.com/circles/6/39/official?page_sort=news";
  override noticesLink =
    "https://www.hoyolab.com/circles/6/39/official?page_sort=notice";
}

const routerHelper = new HsrRssRouter();

router.get("/info.rss", routerHelper.info.bind(routerHelper));
router.get("/notices.rss", routerHelper.notices.bind(routerHelper));

export default router;
