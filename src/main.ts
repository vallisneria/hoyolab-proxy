import { Hono } from "hono";
import { languageDetector } from "hono/language";
import { logger } from "hono/logger";
import { cache } from "hono/cache";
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

app.use(languageDetector({
  order: ["querystring", "header"],
  convertDetectedLanguage: (lang) => lang.toLowerCase(),
  supportedLanguages: [...ACCEPT_LANGUAGES],
  fallbackLanguage: "en-us",
}));

app.get(
  "/:game/:type/:ext",
  cache({
    cacheName: "feed-cache",
    cacheControl: "public, max-age=600, stale-while-revalidate=3600",
    wait: true,
  }),
);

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
