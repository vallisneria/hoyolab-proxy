import { Hono } from "hono";

import indexRouter from "./index.tsx";
import feedRouter from "./feed.ts";

const router = new Hono();

router.route("/", indexRouter);
router.route("/", feedRouter);
export default router;
