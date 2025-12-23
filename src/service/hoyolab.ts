import { type HoyolabNews, newsSchema } from "../scheme/hoyolab_news.ts";
import { HoyoverseGame } from "../scheme/hoyoverse_game.ts";
import { z } from "@zod/zod";

const USER_AGENT =
  "Mozilla/5.0 (compatible; Hoyolab-Proxy; +https://gitlab.com/vallisneria/hoyolab-proxy)";

export abstract class HoyolabService {
  abstract gameId: HoyoverseGame;

  private async getNews(
    language: string,
    type: "1" | "3",
    pageSize: number = 15,
  ): Promise<Array<HoyolabNews>> {
    const url = new URL(
      "https://bbs-api-os.hoyolab.com/community/post/wapi/getNewsList",
    );
    url.searchParams.set("gids", this.gameId.toString());
    url.searchParams.set("page_size", pageSize.toString());
    url.searchParams.set("type", type);

    const headers = {
      "x-rpc-language": language,
      "User-Agent": USER_AGENT,
    };

    try {
      const response = await fetch(url, { headers });
      const responseJson = await response.json();
      return z.array(newsSchema).parse(responseJson["data"]["list"]);
    } catch (error) {
      console.error(error);
      return [];
    }
  }

  getInfo(
    language: string,
    pageSize: number = 15,
  ): Promise<Array<HoyolabNews>> {
    return this.getNews(language, "3", pageSize);
  }

  getNotice(
    language: string,
    pageSize: number = 15,
  ): Promise<Array<HoyolabNews>> {
    return this.getNews(language, "1", pageSize);
  }
}
