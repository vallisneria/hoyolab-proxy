import { HoyoverseGame } from "./adapters/hoyolab/game.ts";
import { hoyolabGame } from "./adapters/hoyolab/source.ts";
import type { Game } from "./feed/game.ts";

import { HONKAI_IMPACT_3RD } from "./i18n/honkai3rd.ts";
import { GENSHIN } from "./i18n/genshin.ts";
import { HONKAI_STAR_RAIL } from "./i18n/hsr.ts";
import { ZENLESS } from "./i18n/zzz.ts";
import { TEARS_OF_THEMIS } from "./i18n/tearsofthemis.ts";
import { HONKAI_NEXUS_ANIMA } from "./i18n/hna.ts";
import { PETIT_PLANET } from "./i18n/petitplanet.ts";

/** 피드를 제공하는 게임 목록입니다. 랜딩 페이지에 이 순서대로 표시됩니다. */
export const GAMES: ReadonlyArray<Game> = [
  hoyolabGame(HoyoverseGame.Honkai3rd, {
    slug: "honkai-impact-3rd",
    aliases: ["hi3"],
    name: HONKAI_IMPACT_3RD,
  }),
  hoyolabGame(HoyoverseGame.GenshinImpact, {
    slug: "genshin-impact",
    aliases: ["genshin"],
    name: GENSHIN,
  }),
  hoyolabGame(HoyoverseGame.HonkaiStarRail, {
    slug: "honkai-star-rail",
    aliases: ["hsr"],
    name: HONKAI_STAR_RAIL,
  }),
  hoyolabGame(HoyoverseGame.ZenlessZoneZero, {
    slug: "zenless-zone-zero",
    aliases: ["zzz", "zenless"],
    name: ZENLESS,
  }),
  hoyolabGame(HoyoverseGame.TearsOfThemis, {
    slug: "tears-of-themis",
    aliases: ["tot"],
    name: TEARS_OF_THEMIS,
  }),
  hoyolabGame(HoyoverseGame.HonkaiNexusAnima, {
    slug: "honkai-nexus-anima",
    aliases: ["hna"],
    name: HONKAI_NEXUS_ANIMA,
  }),
  hoyolabGame(HoyoverseGame.PetitPlanet, {
    slug: "petit-planet",
    aliases: ["petitplanet", "pp"],
    name: PETIT_PLANET,
  }),
];

/** 정식 이름이나 약칭으로 게임을 찾습니다. */
export function findGame(name: string): Game | undefined {
  return GAMES.find((game) =>
    game.slug === name || game.aliases.includes(name)
  );
}
