# Agent Memo: hoyolab-proxy

This document provides a summary of the `hoyolab-proxy` codebase for future reference by the agent.

## Project Overview

This project is a Deno-based web application that generates RSS feeds for news and notices from the HoYoLab website for various Hoyoverse games (like Genshin Impact, Honkai: Star Rail, etc.). It fetches data from the official HoYoLab API, caches it, and formats it into a standard RSS XML feed. The name "proxy" is a thematic reference to the game *Zenless Zone Zero*, not a technical description of its function.

## Technology Stack

- **Runtime**: [Deno](https://deno.land/)
- **Web Framework**: [Hono](https://hono.dev/)
- **Data Validation**: [Zod](https://zod.dev/)
- **RSS Generation**: `@vallisneria/rss`
- **Caching**: Deno KV
- **UI**: Hono's built-in JSX for the landing page.

## Directory Structure & File Summary

- **`deno.jsonc`**: The project's configuration file. Defines dependencies (imports), unstable Deno features (like `kv`), compiler options (for JSX), and task runner scripts (`start`, `dev`).
- **`src/main.ts`**: The main entry point of the application.
  - Initializes the Hono app.
  - Sets up middleware: `logger` for logging requests and `languageDetector` for i18n.
  - Defines global error handling for custom errors and Zod validation errors.
  - Routes all traffic to `src/router/mod.ts`.
  - Starts the server using `Deno.serve`.
- **`src/router/`**: Handles request routing.
  - **`mod.ts`**: Main router that combines `index.tsx` and `feed.ts`.
  - **`index.tsx`**: Serves the HTML landing page using Hono's JSX. This page lists the available games and provides links to their respective RSS feeds.
  - **`feed.ts`**: Defines the core RSS feed endpoint: `/:game/:type/:ext`.
    - It validates URL parameters (`game`, `type`) and language settings.
    - It handles short-name redirects (e.g., `hsr` to `honkai-star-rail`).
    - It calls the `Service` layer to generate the RSS feed and returns it with the `application/rss+xml` content type.
- **`src/service.ts`**: Contains the application's business logic.
  - The `Service` class orchestrates fetching data and building the RSS feed.
  - `rss()`: Fetches news from the `Repository`, uses `RssBuilder` to create the XML structure, and uses the `i18n` module for translated titles.
  - `rssItem()`: Maps a single news article from the API response to an RSS `<item>`, handling different media types (images, videos).
- **`src/repository.ts`**: Responsible for data fetching and persistence.
  - The `Repository` class communicates with the external HoYoLab API.
  - `request()`:
    1. Checks Deno KV for cached data using the `Cache` utility. Returns cached data if available (cache hit).
    2. On a cache miss, it sends a `fetch` request to the HoYoLab API.
    3. It validates the API's JSON response against a Zod schema (`newsSchema`).
    4. If validation succeeds, it stores the result in the cache and returns it.
    5. Throws custom errors (`APIRequestError`, `APIResponseValidateError`) on failure.
- **`src/scheme/`**: Defines data structures and validation schemas.
  - **`hoyolab_news.ts`**: Contains the Zod schema (`newsSchema`) for validating the structure of news articles from the HoYoLab API.
  - **`hoyoverse_game.ts`**: Defines the `HoyoverseGame` enum, which maps game names to their specific HoYoLab API game IDs (`gids`).
  - **`accept_language.ts`**: Defines a list of supported language codes.
- **`src/util/cache.ts`**: A generic wrapper around `Deno.Kv` to simplify getting and setting cache entries with an expiration time.
- **`src/error/`**: Defines custom error classes (`APIRequestError`, `APIResponseValidateError`, `InvalidParameterError`) used for structured error handling.
- **`src/i18n/`**: Provides internationalization strings (translations) for game titles and categories (`info`, `notices`) used in the RSS feed's title.

## Execution Flow (RSS Request)

1.  A GET request is made to `/:game/:type/rss` (e.g., `/genshin-impact/info/rss`).
2.  **`src/main.ts`** receives the request and passes it to the main router (`src/router/mod.ts`).
3.  **`src/router/feed.ts`** matches the route. It validates the `:game` and `:type` parameters and gets the `language` from the context.
4.  It calls `service.rss(game, type, language)`.
5.  **`src/service.ts`** calls `repository.request(game, type, language)`.
6.  **`src/repository.ts`** checks the Deno KV cache.
    - **Cache Hit**: Returns the cached data directly to the `Service`.
    - **Cache Miss**: Fetches data from the HoYoLab API, validates it with Zod, saves it to the cache, and then returns it to the `Service`.
7.  The **`Service`** receives the list of news articles. It uses `RssBuilder` to create an XML string, setting metadata like title (from `i18n`) and link.
8.  The **`Service`** returns the generated XML string to the router.
9.  **`src/router/feed.ts`** sends the XML string back to the client as the response body.
10. If any step fails, a specific error is thrown and caught by the global error handler in **`src/main.ts`**, which returns an appropriate HTTP error response.
