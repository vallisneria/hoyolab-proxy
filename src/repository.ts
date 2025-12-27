import { APIRequestError, APIResponseValidateError } from "./error/mod.ts";
import type { HoyolabNews, HoyoverseGame, Languages } from "./scheme/mod.ts";
import { newsSchema } from "./scheme/mod.ts";
import { z } from "@zod/zod";
import { Cache } from "./util/cache.ts";

export class Repository {
  private readonly HOYOLAB_API_URL =
    "https://bbs-api-os.hoyolab.com/community/post/wapi/getNewsList";

  private readonly USER_AGENT =
    "Mozilla/5.0 (compatible; Hoyolab-Proxy; +https://gitlab.com/vallisneria/hoyolab-proxy)";

  private readonly NEWS_TYPE_MAP = { info: "1", notices: "3" };

  private cache: Cache<Array<HoyolabNews>>;

  constructor(kv: Deno.Kv) {
    this.cache = new Cache<Array<HoyolabNews>>(kv);
  }

  public async request(
    game: HoyoverseGame,
    type: "info" | "notices",
    language: Languages = "en-us",
  ): Promise<Array<HoyolabNews>> {
    const cachedData = await this.cache.get([game, type, language]);

    if (cachedData) {
      console.log("Cache hit");
      return cachedData;
    }

    const PAGE_SIZE = 15;
    const url = new URL(this.HOYOLAB_API_URL);
    url.searchParams.set("gids", game.toString());
    url.searchParams.set("page_size", PAGE_SIZE.toString());
    url.searchParams.set("type", this.NEWS_TYPE_MAP[type]);

    const headers = {
      "x-rpc-language": language,
      "User-Agent": this.USER_AGENT,
    };

    try {
      const response = await fetch(url, { headers });
      const responseJson = await response.json();
      const result = z.array(newsSchema).parse(responseJson["data"]["list"]);
      await this.cache.set([game, type, language], result);
      return result;
    } catch (error) {
      console.error(error);
      if (error instanceof z.ZodError) {
        throw new APIResponseValidateError();
      }

      // 원인을 알 수 없는 일반 에러
      throw new APIRequestError();
    }
  }
}
