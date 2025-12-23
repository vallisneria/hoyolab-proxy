import { HoyoverseGame } from "./hoyoverse_game.ts";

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
