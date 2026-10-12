import { Repository } from "./adapters/hoyolab/repository.ts";
import { circlePage, toFeedItem } from "./adapters/hoyolab/source.ts";
import { HoyoverseGame, Languages } from "./scheme/mod.ts";
import i18n from "./i18n/mod.ts";
import type { FeedItem } from "./feed/model.ts";
import { renderRss } from "./feed/render_rss.ts";

export class Service {
  private repository: Repository;

  constructor(repository: Repository) {
    this.repository = repository;
  }

  public async rss(
    game: HoyoverseGame,
    type: "info" | "notices",
    language: Languages = "en-us",
  ): Promise<string> {
    try {
      const news = await this.repository.request(game, type, language);
      const gameName = i18n.game[game][language];
      const typeName = i18n[type][language];

      return renderRss({
        title: `${gameName} ${typeName}`,
        link: circlePage(game, type),
        language,
        items: news.map(toFeedItem).map((item): FeedItem => ({
          ...item,
          categories: [
            { label: gameName, scheme: "game-title" },
            { label: typeName, scheme: "notice-type" },
            ...item.categories,
          ],
        })),
      });
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
}
