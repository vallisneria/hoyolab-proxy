import { Hono } from "hono";
import { languageDetector } from "hono/language";
import { logger } from "hono/logger";
import { ACCEPT_LANGUAGES } from "./scheme/mod.ts";
import router from "./router/mod.ts";

const app = new Hono();

app.use(logger());

app.use(languageDetector({
  order: ["querystring", "header"],
  convertDetectedLanguage: (lang) => lang.toLowerCase(),
  supportedLanguages: [...ACCEPT_LANGUAGES],
  fallbackLanguage: "en-us",
}));

app.route("/", router);

Deno.serve(app.fetch);
