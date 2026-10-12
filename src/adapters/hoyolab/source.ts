import type { FeedItem, FeedMedia } from "../../feed/model.ts";
import { HoyoverseGame } from "../../scheme/mod.ts";
import type { HoyolabNews } from "./news.ts";

const CIRCLE_PAGE: Record<HoyoverseGame, Record<"info" | "notices", string>> = {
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
export function circlePage(
  game: HoyoverseGame,
  type: "info" | "notices",
): URL {
  return new URL(CIRCLE_PAGE[game][type]);
}

/** HoYoLab 글을 피드 항목으로 변환합니다. 카테고리에는 토픽만 담습니다. */
export function toFeedItem(news: HoyolabNews): FeedItem {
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
