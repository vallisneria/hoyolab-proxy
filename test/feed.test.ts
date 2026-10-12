import { describe, expect, it } from "vitest";
import { findGame, GAMES } from "../src/games.ts";
import { renderRss } from "../src/feed/render_rss.ts";
import type { FeedItem } from "../src/feed/model.ts";

describe("game registry", () => {
  it("has no duplicate slugs or aliases", () => {
    const names = GAMES.flatMap((game) => [game.slug, ...game.aliases]);

    expect(new Set(names).size).toBe(names.length);
  });

  it("finds games by slug and alias", () => {
    expect(findGame("zenless-zone-zero")?.slug).toBe("zenless-zone-zero");
    expect(findGame("zzz")?.slug).toBe("zenless-zone-zero");
    expect(findGame("unknown")).toBeUndefined();
  });
});

describe("renderRss", () => {
  const item: FeedItem = {
    id: "1",
    title: "Title",
    link: new URL("https://example.test/1"),
    publishedAt: new Date("2026-10-12T00:00:00Z"),
    summary: "Summary",
    categories: [],
  };

  function render(overrides: Partial<FeedItem>) {
    return renderRss({
      title: "Feed",
      link: new URL("https://example.test"),
      language: "en-us",
      items: [{ ...item, ...overrides }],
    });
  }

  it("omits optional elements when absent", () => {
    const xml = render({});

    expect(xml).not.toContain("<enclosure");
    expect(xml).not.toContain("<author>");
    expect(xml).not.toContain("<comments>");
  });

  it.each([
    {
      name: "a known length",
      media: { kind: "image", url: "https://example.test/a.png", length: 1234 },
      length: "1234",
      type: "image/jpeg",
    },
    {
      name: "a video resolution",
      media: {
        kind: "video",
        url: "https://example.test/a.mp4",
        video: { width: 1080, height: 1920, duration: 61 },
      },
      length: "56656800",
      type: "video/mp4",
    },
    {
      name: "nothing to estimate from",
      media: { kind: "video", url: "https://example.test/a.mp4" },
      length: "31457280",
      type: "video/mp4",
    },
  ] as const)("sizes the enclosure from $name", ({ media, length, type }) => {
    const xml = render({ media });

    expect(xml).toContain(
      `<enclosure url="${media.url}" length="${length}" type="${type}"/>`,
    );
  });
});
