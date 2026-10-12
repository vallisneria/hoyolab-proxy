import type { Languages } from "../scheme/mod.ts";
import type { FeedItem } from "./model.ts";

export const FEED_TYPES = ["info", "notices"] as const;

export type FeedType = typeof FEED_TYPES[number];

/**
 * 피드를 제공하는 게임 하나입니다. 어떤 데이터 소스에서 가져오는지는
 * 어댑터가 감추고, 라우터와 렌더러는 이 인터페이스만 사용합니다.
 */
export interface Game {
  /** URL 경로에 쓰는 정식 이름 */
  slug: string;
  /** 정식 이름으로 리다이렉트할 약칭 */
  aliases: ReadonlyArray<string>;
  name: Record<Languages, string>;
  types: ReadonlyArray<FeedType>;
  /** 피드 분류에 해당하는 원문 페이지 */
  homepage(type: FeedType): URL;
  fetchItems(type: FeedType, language: Languages): Promise<Array<FeedItem>>;
}
