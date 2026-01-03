import { Repository } from "./repository.ts";
import { HoyolabNews, HoyoverseGame, Languages } from "./scheme/mod.ts";
import i18n from "./i18n/mod.ts";
import { Item, ItemBuilder, RssBuilder } from "@vallisneria/rss";
import { estimateVideoSize } from "./util/video_size.ts";

export class Service {
  private repository: Repository;

  constructor(repository: Repository) {
    this.repository = repository;
  }

  private readonly RSS_LINK: Record<
    HoyoverseGame,
    Record<"info" | "notices", string>
  > = {
    [HoyoverseGame.Honkai3rd]: {
      info: "https://www.hoyolab.com/circles/1/31/official?page_sort=news",
      notices:
        "https://www.hoyolab.com/circles/1/31/official?page_sort=notices",
    },
    [HoyoverseGame.GenshinImpact]: {
      info: "https://www.hoyolab.com/circles/2/27/official?page_sort=news",
      notices: "https://www.hoyolab.com/circles/2/27/official?page_sort=notice",
    },
    [HoyoverseGame.HonkaiStarRail]: {
      info: "https://www.hoyolab.com/circles/6/39/official?page_sort=news",
      notices: "https://www.hoyolab.com/circles/6/39/official?page_sort=notice",
    },
    [HoyoverseGame.ZenlessZoneZero]: {
      info: "https://www.hoyolab.com/circles/8/47/official?page_sort=news",
      notices: "https://www.hoyolab.com/circles/8/47/official?page_sort=notice",
    },
    [HoyoverseGame.TearsOfThemis]: {
      info: "https://www.hoyolab.com/circles/4/35/official?page_sort=news",
      notices:
        "https://www.hoyolab.com/circles/4/35/official?page_sort=notices",
    },
    [HoyoverseGame.HonkaiNexusAnima]: {
      info: "https://www.hoyolab.com/circles/9/90002/official?page_sort=news",
      notices:
        "https://www.hoyolab.com/circles/9/90002/official?page_sort=notices",
    },
    [HoyoverseGame.PetitPlanet]: {
      info: "https://www.hoyolab.com/circles/10/100002/official?page_sort=news",
      notices:
        "https://www.hoyolab.com/circles/10/100002/official?page_sort=notices",
    },
  };

  private async getNews(
    game: HoyoverseGame,
    type: "info" | "notices",
    language: Languages = "en-us",
  ): Promise<Array<HoyolabNews>> {
    return await this.repository.request(game, type, language);
  }

  public async rss(
    game: HoyoverseGame,
    type: "info" | "notices",
    language: Languages = "en-us",
  ): Promise<string> {
    try {
      const news = await this.getNews(game, type, language);

      const rss = new RssBuilder();
      return rss
        .title(`${i18n.game![game][language]} ${i18n[type][language]}`)
        .link(new URL(this.RSS_LINK[game][type]))
        .description("")
        .language(language)
        .ttl(5)
        .generator(
          "Hoyolab Proxy (https://hoyolab-proxy.neria.link)",
        )
        .item(news.map((item) => this.rssItem(item, game, type, language)))
        .buildRss();
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  private rssItem(
    item: HoyolabNews,
    game: HoyoverseGame,
    type: "info" | "notices",
    language: Languages,
  ): Item {
    const builder = new ItemBuilder()
      .title(item.post.subject)
      .link(new URL(`https://www.hoyolab.com/article/${item.post.post_id}`))
      .pubDateFromEpochMilliseconds(item.post.created_at * 1000)
      .guidNonPermalink(item.post.post_id)
      .author(item.user.nickname)
      .category(
        [
          { name: i18n.game[game][language], domain: "game-title" },
          { name: i18n[type][language], domain: "notice-type" },
          ...item.topics.map((topic) => ({
            name: topic.name,
            domain: "https://www.hoyolab.com/topic",
          })),
        ],
      )
      .comments(
        new URL(`https://www.hoyolab.com/article/${item.post.post_id}?reply=1`),
      );

    if (item.video != undefined) {
      // 영상이 있을 경우
      const res = item.video.resolution?.[0];

      const enclosureUrl = item.video.url;
      const enclosureLength = res
        ? estimateVideoSize(
          res.width,
          res.height,
          res.duration,
        )
        : 31_457_280;
      const enclosureType = "video/mp4";
      const descriptionMedia = `<video controls src="${enclosureUrl}" />`;

      builder
        .description(descriptionMedia + `<p>${item.post.content}</p>`)
        .enclosure(
          new URL(enclosureUrl),
          enclosureLength,
          enclosureType,
        );
    } else if (item.cover_list != undefined && item.cover_list.length > 0) {
      // 이미지가 1개 이상 있을 경우
      const enclosureUrl = item.cover_list[0].url;
      const enclosureLength = parseInt(item.cover_list[0].size);
      const enclosureType = "image/jpeg";
      const descriptionMedia = `<img src="${enclosureUrl}" />`;

      builder
        .description(descriptionMedia + `<p>${item.post.content}</p>`)
        .enclosure(
          new URL(enclosureUrl),
          enclosureLength,
          enclosureType,
        );
    } else {
      // 영상이나 이미지 둘 다 없는 경우
      builder.description(`<p>${item.post.content}</p>`);
    }

    return builder.build();
  }
}
