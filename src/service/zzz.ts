import { HoyolabService } from "../service/hoyolab.ts";
import { HoyoverseGame } from "../scheme/hoyoverse_game.ts";

export class ZzzService extends HoyolabService {
  override gameId = HoyoverseGame.ZenlessZoneZero;
}
