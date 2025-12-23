import { Hono } from "hono";

import indexRouter from "./index.tsx";
import hsrRouter from "./hsr.ts";
import zzzRouter from "./zzz.ts";
import genshinRouter from "./genshin.ts";

const router = new Hono();

router.route("/", indexRouter);
router.route("/hsr", hsrRouter);
router.route("/zzz", zzzRouter);
router.route("/genshin", genshinRouter);

export default router;
