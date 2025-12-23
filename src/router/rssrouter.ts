import { RssBuilder } from "@vallisneria/rss";
import { HoyolabNews, Languages } from "../scheme/mod.ts";
import { HoyolabService } from "../service/hoyolab.ts";
import { HoyolabItemDirector } from "../util/itemdirector.ts";
import type { Context } from "hono";
import i18n from "../i18n/mod.ts";

export abstract class HoyolabRssRouter {
  abstract service: HoyolabService;
  abstract i18n: Record<Languages, string>;
  abstract infoLink: string;
  abstract noticesLink: string;

  private async createRssResponse(
    c: Context,
    fetcher: (lang: Languages) => Promise<Array<HoyolabNews>>,
    i18nCategory: Record<Languages, string>,
    link: string,
  ) {
    const lang: Languages = c.get("language");
    const rss = new RssBuilder()
      .title(`${this.i18n[lang]} ${i18nCategory[lang]}`)
      .description("")
      .language(lang)
      .link(new URL(link));

    const news = await fetcher(lang);
    const director = new HoyolabItemDirector();
    const item = news.map(director.buildItem);

    return c.body(rss.item(item).buildRss(), {
      headers: {
        "Content-Type": "application/rss+xml",
      },
    });
  }

  public async info(c: Context) {
    return await this.createRssResponse(
      c,
      this.service.getInfo.bind(this.service),
      i18n.info,
      this.infoLink,
    );
  }

  public async notices(c: Context) {
    return await this.createRssResponse(
      c,
      this.service.getNotice.bind(this.service),
      i18n.notices,
      this.noticesLink,
    );
  }
}
