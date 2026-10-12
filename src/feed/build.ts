import { FEED_TYPE_NAME } from "../i18n/mod.ts";
import type { Languages } from "../scheme/mod.ts";
import type { FeedType, Game } from "./game.ts";
import type { Feed } from "./model.ts";

/** 게임의 항목을 가져와 제목과 공통 카테고리를 붙인 피드로 만듭니다. */
export async function buildFeed(
  game: Game,
  type: FeedType,
  language: Languages,
): Promise<Feed> {
  const items = await game.fetchItems(type, language);
  const gameName = game.name[language];
  const typeName = FEED_TYPE_NAME[type][language];

  return {
    title: `${gameName} ${typeName}`,
    link: game.homepage(type),
    language,
    items: items.map((item) => ({
      ...item,
      categories: [
        { label: gameName, scheme: "game-title" },
        { label: typeName, scheme: "notice-type" },
        ...item.categories,
      ],
    })),
  };
}
