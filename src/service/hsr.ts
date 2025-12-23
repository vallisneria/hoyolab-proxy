import { HoyolabService } from "../service/hoyolab.ts";
import { HoyoverseGame } from "../scheme/hoyoverse_game.ts";

export class HsrService extends HoyolabService {
  override gameId = HoyoverseGame.HonkaiStarRail;
}
