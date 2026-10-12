import type { FeedType } from "../feed/game.ts";
import type { Languages } from "../scheme/mod.ts";

import { INFO } from "./info.ts";
import { NOTICES } from "./notices.ts";

/** 피드 분류의 표시 이름입니다. */
export const FEED_TYPE_NAME: Record<FeedType, Record<Languages, string>> = {
  info: INFO,
  notices: NOTICES,
};
