/**
 * HoYoLab getNewsList 응답을 본뜬 합성 데이터입니다.
 * 실제 응답 구조를 따르되, 내용은 테스트용으로 만든 값입니다.
 */

interface NewsOptions {
  gameId: number;
  lang: string;
}

function user() {
  return {
    uid: "1015537",
    nickname: "Official Account",
    introduce: "",
    avatar_url: "https://example.test/avatar.png",
  };
}

function cover(size: string) {
  return {
    url: "https://upload-os-bbs.hoyolab.com/upload/2026/10/01/cover.png",
    height: 620,
    width: 1200,
    format: "PNG",
    size,
    spoiler: false,
  };
}

export function hoyolabNewsList({ gameId, lang }: NewsOptions) {
  const post = (postId: string, subject: string, content: string, createdAt: number) => ({
    game_id: gameId,
    post_id: postId,
    subject,
    content,
    created_at: createdAt,
    lang,
  });

  return [
    // 커버 이미지와 토픽이 있는 일반 글
    {
      post: post(
        "46900541",
        "Version 7.1 Update Notice & Compensation",
        "  Dear Traveler, maintenance <starts> soon & ends later.  ",
        1790752504,
      ),
      cover_list: [cover("731331")],
      video: null,
      topics: [
        { id: 25010, name: "update" },
        { id: 25011, name: "maintenance" },
      ],
      user: user(),
    },
    // 해상도 정보가 있는 영상
    {
      post: post("47043223", "Character Trailer", "Watch the new trailer.", 1791687603),
      cover_list: [cover("145367")],
      video: {
        url: "https://vod-static.hoyolab.com/4/2026-09-29/transcoded/trailer_720p.mp4",
        is_vertical: true,
        resolution: [{
          name: "default",
          height: "1920",
          width: "1080",
          url: "https://vod-static.hoyolab.com/4/2026-09-29/transcoded/trailer_720p.mp4",
          duration: "61",
        }],
      },
      topics: [],
      user: user(),
    },
    // 해상도 정보가 없는 영상
    {
      post: post("47055658", "Short Clip", "A short clip.", 1791777606),
      video: {
        url: "https://vod-static.hoyolab.com/4/2026-07-08/transcoded/clip_720p.mp4",
        is_vertical: false,
        resolution: null,
      },
      topics: [],
      user: user(),
    },
    // 이미지도 영상도 없는 글
    {
      post: post("47060001", "Text Only Notice", "Plain text only.", 1791800000),
      cover_list: [],
      topics: [{ id: 30001, name: "notice" }],
      user: user(),
    },
  ];
}

export function hoyolabResponse(list: unknown[]) {
  return { retcode: 0, message: "OK", data: { list } };
}
