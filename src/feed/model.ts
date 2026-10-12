import type { Languages } from "../scheme/mod.ts";

/** 데이터 소스와 무관하게 정규화한 피드 항목입니다. */
export interface FeedItem {
  /** 업스트림이 부여한 항목의 고유 ID */
  id: string;
  title: string;
  link: URL;
  publishedAt: Date;
  author?: { name: string };
  /** 본문 요약. HTML로 해석될 수 있는 문자열입니다. */
  summary: string;
  categories: Array<FeedCategory>;
  media?: FeedMedia;
  commentsUrl?: URL;
}

export interface FeedCategory {
  /** 표시 이름 */
  label: string;
  /** 분류 체계를 나타내는 식별자 */
  scheme: string;
}

export interface FeedMedia {
  kind: "image" | "video";
  /** 업스트림이 준 그대로의 주소. 본문 HTML에 그대로 넣습니다. */
  url: string;
  /** 바이트 크기. 모르면 생략합니다. */
  length?: number;
  /** 영상의 해상도와 길이(초). 크기를 추정할 때 씁니다. */
  video?: { width: number; height: number; duration: number };
}

export interface Feed {
  title: string;
  link: URL;
  language: Languages;
  items: Array<FeedItem>;
}
