import { HoyoverseGame } from "../scheme/mod.ts";

import { HONKAI_IMPACT_3RD } from "./honkai3rd.ts";
import { GENSHIN } from "./genshin.ts";
import { HONKAI_STAR_RAIL } from "./hsr.ts";
import { ZENLESS } from "./zzz.ts";
import { TEARS_OF_THEMIS } from "./tearsofthemis.ts";
import { PETIT_PLANET } from "./petitplanet.ts";
import { HONKAI_NEXUS_ANIMA } from "./hna.ts";

import { INFO } from "./info.ts";
import { NOTICES } from "./notices.ts";

export default {
  game: {
    [HoyoverseGame.Honkai3rd]: HONKAI_IMPACT_3RD,
    [HoyoverseGame.GenshinImpact]: GENSHIN,
    [HoyoverseGame.HonkaiStarRail]: HONKAI_STAR_RAIL,
    [HoyoverseGame.ZenlessZoneZero]: ZENLESS,
    [HoyoverseGame.TearsOfThemis]: TEARS_OF_THEMIS,
    [HoyoverseGame.PetitPlanet]: PETIT_PLANET,
    [HoyoverseGame.HonkaiNexusAnima]: HONKAI_NEXUS_ANIMA,
  },
  info: INFO,
  notices: NOTICES,
};
