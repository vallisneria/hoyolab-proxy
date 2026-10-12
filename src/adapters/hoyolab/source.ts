import type { FeedType, Game } from "../../feed/game.ts";
import type { FeedItem, FeedMedia } from "../../feed/model.ts";
import type { Languages } from "../../scheme/mod.ts";
import { HoyoverseGame } from "./game.ts";
import type { HoyolabNews } from "./news.ts";
import { Repository } from "./repository.ts";

const repository = new Repository();

/** HoYoLab 공식 서클에서 소식과 공지를 가져오는 게임을 만듭니다. */
export function hoyolabGame(
  game: HoyoverseGame,
  info: Pick<Game, "slug" | "aliases" | "name">,
): Game {
  return {
    ...info,
    types: ["info", "notices"],
    homepage: (type: FeedType) => circlePage(game, type),
    fetchItems: async (type: FeedType, language: Languages) => {
      const news = await repository.request(game, type, language);
      return news.map(toFeedItem);
    },
  };
}

const CIRCLE_PAGE: Record<HoyoverseGame, Record<FeedType, string>> = {
  [HoyoverseGame.Honkai3rd]: {
    info: "https://www.hoyolab.com/circles/1/31/official?page_sort=news",
    notices: "https://www.hoyolab.com/circles/1/31/official?page_sort=notices",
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
    notices: "https://www.hoyolab.com/circles/4/35/official?page_sort=notices",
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

/** 피드의 원문 페이지인 HoYoLab 공식 서클 주소를 반환합니다. */
function circlePage(game: HoyoverseGame, type: FeedType): URL {
  return new URL(CIRCLE_PAGE[game][type]);
}

/** HoYoLab 글을 피드 항목으로 변환합니다. 카테고리에는 토픽만 담습니다. */
function toFeedItem(news: HoyolabNews): FeedItem {
  const postUrl = `https://www.hoyolab.com/article/${news.post.post_id}`;

  return {
    id: news.post.post_id,
    title: news.post.subject,
    link: new URL(postUrl),
    publishedAt: new Date(news.post.created_at * 1000),
    author: { name: news.user.nickname },
    summary: news.post.content,
    categories: news.topics.map((topic) => ({
      label: topic.name,
      scheme: "https://www.hoyolab.com/topic",
    })),
    media: media(news),
    commentsUrl: new URL(`${postUrl}?reply=1`),
  };
}

function media(news: HoyolabNews): FeedMedia | undefined {
  if (news.video != undefined) {
    const res = news.video.resolution?.[0];

    return {
      kind: "video",
      url: news.video.url,
      video: res && {
        width: res.width,
        height: res.height,
        duration: res.duration,
      },
    };
  }

  if (news.cover_list != undefined && news.cover_list.length > 0) {
    const cover = news.cover_list[0];

    return {
      kind: "image",
      url: cover.url,
      length: parseInt(cover.size),
    };
  }

  return undefined;
}
