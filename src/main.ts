import { Hono } from "hono";
import { languageDetector } from "hono/language";
import { logger } from "hono/logger";
import { compress } from "hono/compress";
import { ACCEPT_LANGUAGES } from "./scheme/mod.ts";
import router from "./router/mod.ts";
import { z } from "@zod/zod";
import {
  APIRequestError,
  APIResponseValidateError,
  InvalidParameterError,
} from "./error/mod.ts";

const app = new Hono();

app.use(logger());
app.use(compress({ encoding: "gzip" }));

app.use(languageDetector({
  order: ["querystring", "header"],
  convertDetectedLanguage: (lang) => lang.toLowerCase(),
  supportedLanguages: [...ACCEPT_LANGUAGES],
  fallbackLanguage: "en-us",
  caches: false,
}));

// 모든 피드 요청에 대해 캐시 설정
app.get(
  "/:game/:type/:ext",
  async (c, next) => {
    c.header(
      "Cache-Control",
      "max-age=300, s-maxage=600, stale-while-revalidate=900, stale-if-error=3600",
      { append: true },
    );

    await next();
  },
);

// lang 파라미터가 없을 때 vary 헤더에 Accept-Language 추가
app.get("/:game/:type/:ext", async (c, next) => {
  const lang = c.req.query("lang");

  if (!lang) {
    c.header("Vary", "Accept-Language", { append: true });
  }

  await next();
});

app.route("/", router);

app.onError((err, c) => {
  console.error(err);

  if (err instanceof z.ZodError) {
    return c.text("Validation Error", 422);
  }

  if (err instanceof InvalidParameterError) {
    return c.text("Invalid Parameter Error", 422);
  }

  if (err instanceof APIRequestError) {
    return c.text("API Request Error", 503);
  }

  if (err instanceof APIResponseValidateError) {
    return c.text("API Response Validation Error", 503);
  }

  return c.text("Internal Server Error", 500);
});

Deno.serve(app.fetch);
