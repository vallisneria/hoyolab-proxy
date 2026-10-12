import { Item, ItemBuilder, RssBuilder } from "@vallisneria/rss";
import { estimateVideoSize } from "../util/video_size.ts";
import type { Feed, FeedItem, FeedMedia } from "./model.ts";

/** 해상도 정보가 없는 영상의 enclosure 크기(30 MiB) */
const UNKNOWN_VIDEO_LENGTH = 31_457_280;

export function renderRss(feed: Feed): string {
  return new RssBuilder()
    .title(feed.title)
    .link(feed.link)
    .description("")
    .language(feed.language)
    .ttl(5)
    .generator("Hoyolab Proxy (https://hoyolab-proxy.neria.link)")
    .item(feed.items.map(rssItem))
    .buildRss();
}

function rssItem(item: FeedItem): Item {
  const summary = `<p>${item.summary}</p>`;

  const builder = new ItemBuilder()
    .title(item.title)
    .description(summary)
    .link(item.link)
    .pubDate(item.publishedAt)
    .guidNonPermalink(item.id)
    .category(item.categories.map((category) => ({
      name: category.label,
      domain: category.scheme,
    })));

  if (item.author) {
    builder.author(item.author.name);
  }

  if (item.commentsUrl) {
    builder.comments(item.commentsUrl);
  }

  if (item.media) {
    builder
      .description(mediaHtml(item.media) + summary)
      .enclosure(
        new URL(item.media.url),
        enclosureLength(item.media),
        enclosureType(item.media),
      );
  }

  return builder.build();
}

function mediaHtml(media: FeedMedia): string {
  return media.kind === "video"
    ? `<video controls src="${media.url}" />`
    : `<img src="${media.url}" />`;
}

/** RSS enclosure는 length가 필수라서, 모르면 추정값을 씁니다. */
function enclosureLength(media: FeedMedia): number {
  if (media.length !== undefined) {
    return media.length;
  }

  if (media.video) {
    const { width, height, duration } = media.video;
    return estimateVideoSize(width, height, duration);
  }

  return UNKNOWN_VIDEO_LENGTH;
}

function enclosureType(media: FeedMedia): string {
  return media.kind === "video" ? "video/mp4" : "image/jpeg";
}
