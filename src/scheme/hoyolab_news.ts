import { HoyoverseGame } from "./hoyoverse_game.ts";
import { z } from "@zod/zod";
import { ACCEPT_LANGUAGES } from "./accept_language.ts";

/*
export interface HoyolabNews {
  post: {
    game_id: HoyoverseGame;
    post_id: string;
    subject: string;
    content: string;
    created_at: number;
    lang: string;
  };
  cover_list?: {
    url: string;
    spoiler: boolean;
    size: string;
    format: string;
  }[];
  video?: { url: string; is_vertical: boolean };
  topics: { id: number; name: string }[];
  user: {
    uid: string;
    nickname: string;
    introduce: string;
    avatar_url: string;
  };
}
*/

const stringToInt = z.codec(z.string().regex(z.regexes.integer), z.int(), {
  decode: (str) => Number.parseInt(str, 10),
  encode: (num) => num.toString(),
});

const postSchema = z.object({
  game_id: z.enum(HoyoverseGame),
  post_id: z.string(),
  subject: z.string(),
  content: z.string()
    .trim()
    .transform((content) => {
      const LIMIT = 1000;

      if (content.length > LIMIT) {
        const slicedContent = content.slice(0, 1000);

        // 정규식 설명:
        // [.!?]       : 마침표, 느낌표, 물음표 뒤에
        // (?:\s|\n|$) : 공백(\s)이나 줄바꿈(\n)이 오거나, 아예 문자열이 끝($)나는 경우
        const match = Array
          .from(slicedContent.matchAll(/[.!?](?:\s|\n|$)/g))
          .pop();

        if (match && match.index !== undefined) {
          return slicedContent.slice(0, match.index + 1);
        } else {
          return slicedContent.slice(0, LIMIT - 3) + "...";
        }
      }

      return content;
    }),
  created_at: z.number(),
  lang: z.enum(ACCEPT_LANGUAGES),
});

const coverSchema = z.object({
  url: z.url(),
  spoiler: z.boolean(),
  size: z.string(),
  format: z.string(),
});

const videoSchema = z.object({
  url: z.string(),
  is_vertical: z.boolean(),
  resolution: z.array(z.object({
    width: z.string()
      .regex(z.regexes.integer)
      .transform((str) => Number.parseInt(str, 10)),
    height: z.string()
      .regex(z.regexes.integer)
      .transform((str) => Number.parseInt(str, 10)),
    duration: z.string()
      .regex(z.regexes.integer)
      .transform((str) => Number.parseInt(str, 10)),
  })).optional().nullable(),
});

const topicSchema = z.object({
  id: z.number(),
  name: z.string(),
});

const userSchema = z.object({
  uid: z.string(),
  nickname: z.string(),
  introduce: z.string(),
  avatar_url: z.string(),
});

export const newsSchema = z.object({
  post: postSchema,
  cover_list: z.array(coverSchema).optional().nullable(),
  video: videoSchema.optional().nullable(),
  topics: z.array(topicSchema),
  user: userSchema,
});

export type HoyolabNews = z.output<typeof newsSchema>;
