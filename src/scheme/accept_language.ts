export const ACCEPT_LANGUAGES = [
  "zh-cn",
  "zh-tw",
  "en-us",
  "id-id",
  "th-th",
  "de-de",
  "fr-fr",
  "es-es",
  "pt-pt",
  "ru-ru",
  "ko-kr",
  "vi-vn",
  "ja-jp",
  "tr-tr",
  "it-it",
] as const;

export type Languages = typeof ACCEPT_LANGUAGES[number];
