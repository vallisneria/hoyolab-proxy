import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import app from "../src/main.ts";
import { hoyolabNewsList, hoyolabResponse } from "./fixtures/hoyolab.ts";

const HOYOLAB_NEWS_URL =
  "https://bbs-api-os.hoyolab.com/community/post/wapi/getNewsList";

const GAMES = [
  { slug: "honkai-impact-3rd", gameId: 1 },
  { slug: "genshin-impact", gameId: 2 },
  { slug: "tears-of-themis", gameId: 4 },
  { slug: "honkai-star-rail", gameId: 6 },
  { slug: "zenless-zone-zero", gameId: 8 },
  { slug: "honkai-nexus-anima", gameId: 9 },
  { slug: "petit-planet", gameId: 10 },
] as const;

const ALIASES = {
  hi3: "honkai-impact-3rd",
  genshin: "genshin-impact",
  hsr: "honkai-star-rail",
  zzz: "zenless-zone-zero",
  zenless: "zenless-zone-zero",
  tot: "tears-of-themis",
  hna: "honkai-nexus-anima",
  petitplanet: "petit-planet",
  pp: "petit-planet",
} as const;

type FetchHandler = (url: URL, init?: RequestInit) => Promise<Response>;

let fetchMock: ReturnType<typeof vi.fn<FetchHandler>>;

/** 요청한 게임과 언어에 맞는 합성 HoYoLab 응답을 돌려줍니다. */
const serveFixture: FetchHandler = async (url, init) => {
  const gameId = Number(url.searchParams.get("gids"));
  const lang = new Headers(init?.headers).get("x-rpc-language") ?? "en-us";
  return Response.json(hoyolabResponse(hoyolabNewsList({ gameId, lang })));
};

beforeEach(() => {
  fetchMock = vi.fn<FetchHandler>(serveFixture);
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) =>
    fetchMock(new URL(input instanceof Request ? input.url : input), init));
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function upstreamRequest(index = 0) {
  const [url, init] = fetchMock.mock.calls[index];
  return { url, headers: new Headers(init?.headers) };
}

describe("landing page", () => {
  it("renders the feed list", async () => {
    const res = await app.request("/");

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/html; charset=UTF-8");
    await expect(await res.text()).toMatchFileSnapshot(
      "__snapshots__/index.html",
    );
  });

  it("redirects the favicon to HoYoLab", async () => {
    const res = await app.request("/favicon.ico");

    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(
      "https://www.hoyolab.com/favicon.ico",
    );
  });
});

describe("RSS feed", () => {
  it("renders items with media, topics and the requested language", async () => {
    const res = await app.request("/genshin-impact/info/rss?lang=ko-kr");

    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/rss+xml");
    expect(res.headers.get("cache-control")).toBe(
      "max-age=300, s-maxage=600, stale-while-revalidate=900, stale-if-error=3600",
    );
    expect(res.headers.get("vary")).toBeNull();
    await expect(await res.text()).toMatchFileSnapshot(
      "__snapshots__/genshin-impact.info.ko-kr.xml",
    );

    const { url, headers } = upstreamRequest();
    expect(`${url.origin}${url.pathname}`).toBe(HOYOLAB_NEWS_URL);
    expect(url.searchParams.get("gids")).toBe("2");
    expect(url.searchParams.get("type")).toBe("1");
    expect(url.searchParams.get("page_size")).toBe("15");
    expect(headers.get("x-rpc-language")).toBe("ko-kr");
  });

  it("uses Accept-Language when lang is absent", async () => {
    const res = await app.request("/honkai-star-rail/notices/rss", {
      headers: { "Accept-Language": "ja-JP,ja;q=0.9" },
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("vary")).toBe("Accept-Language");
    await expect(await res.text()).toMatchFileSnapshot(
      "__snapshots__/honkai-star-rail.notices.ja-jp.xml",
    );

    const { url, headers } = upstreamRequest();
    expect(url.searchParams.get("gids")).toBe("6");
    expect(url.searchParams.get("type")).toBe("3");
    expect(headers.get("x-rpc-language")).toBe("ja-jp");
  });

  it("falls back to en-us for unsupported languages", async () => {
    const res = await app.request("/zenless-zone-zero/info/rss?lang=xx-xx");

    expect(res.status).toBe(200);
    expect(await res.text()).toContain("<language>en-us</language>");
    expect(upstreamRequest().headers.get("x-rpc-language")).toBe("en-us");
  });

  it.each(GAMES)("serves $slug from HoYoLab game $gameId", async (game) => {
    for (const type of ["info", "notices"] as const) {
      const res = await app.request(`/${game.slug}/${type}/rss`);
      expect(res.status).toBe(200);
    }

    const [info, notices] = [upstreamRequest(0), upstreamRequest(1)];
    expect(info.url.searchParams.get("gids")).toBe(String(game.gameId));
    expect(info.url.searchParams.get("type")).toBe("1");
    expect(notices.url.searchParams.get("type")).toBe("3");
  });

  it.each(GAMES)("titles the $slug feed in every language", async (game) => {
    const titles: Record<string, string> = {};

    for (const lang of ["en-us", "ko-kr", "ja-jp", "zh-cn"]) {
      const res = await app.request(`/${game.slug}/notices/rss?lang=${lang}`);
      titles[lang] = (await res.text()).match(/<title>(.*?)<\/title>/)![1];
    }

    expect(titles).toMatchSnapshot();
  });
});

describe("short-name redirects", () => {
  it.each(Object.entries(ALIASES))("redirects %s to %s", async (alias, slug) => {
    const res = await app.request(`/${alias}/notices/rss?lang=ko-kr`);

    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe(`/${slug}/notices/rss?lang=ko-kr`);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("omits the query string when lang is absent", async () => {
    const res = await app.request("/zzz/info/rss");

    expect(res.headers.get("location")).toBe("/zenless-zone-zero/info/rss");
  });
});

describe("errors", () => {
  it.each([
    "/unknown-game/info/rss",
    "/genshin-impact/events/rss",
    "/genshin-impact/info/atom",
  ])("rejects %s with 422", async (path) => {
    const res = await app.request(path);

    expect(res.status).toBe(422);
    expect(await res.text()).toBe("Invalid Parameter Error");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  // 현재 동작을 고정합니다. 업스트림 오류는 onError의 503이 아니라
  // 라우터의 catch에서 500 JSON으로 바뀝니다.
  it("returns 500 when the upstream request fails", async () => {
    fetchMock.mockRejectedValue(new TypeError("network error"));

    const res = await app.request("/genshin-impact/info/rss");

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ message: "Internal server error" });
  });

  it("returns 500 when the upstream response is invalid", async () => {
    fetchMock.mockResolvedValue(
      Response.json(hoyolabResponse([{ post: { post_id: 1 } }])),
    );

    const res = await app.request("/genshin-impact/info/rss");

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ message: "Internal server error" });
  });
});
