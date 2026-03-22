// Nuxt 3 Configuration for D&D Tabletop Game
export default defineNuxtConfig({
  devtools: { enabled: true },

  typescript: {
    strict: true,
    typeCheck: true,
  },

  app: {
    head: {
      title: "D&D Tabletop Game - AI-Powered Adventure",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content:
            "A web-based Dungeons & Dragons tabletop game with AI Game Master capabilities",
        },
      ],
    },
    pageTransition: { name: "page", mode: "out-in" },
    layoutTransition: { name: "layout", mode: "out-in" },
  },

  devServer: {
    port: process.env.PORT ? parseInt(process.env.PORT) : 3000,
    host: process.env.HOST || "localhost",
  },

  runtimeConfig: {
    // Session configuration for nuxt-auth-utils goes here
    session: {
      name: process.env.SESSION_COOKIE_NAME || "dnd_session",
      password:
        process.env.NUXT_SESSION_PASSWORD ||
        "a-super-secret-password-that-is-at-least-32-chars-long",
      cookie: {
        sameSite: "lax",
      },
    },

    public: {
      appUrl: process.env.APP_URL || "http://localhost:3000",
      apiUrl: process.env.API_URL || "http://localhost:3000/api",
      aiConfigured: Boolean(
        process.env.OPENROUTER_API_KEY &&
        process.env.OPENROUTER_API_KEY !== "your_openrouter_api_key_here",
      ),
      featureFlags: {
        aiGmEnabled: process.env.FEATURE_AI_GM_ENABLED === "true",
        realTimeChatEnabled:
          process.env.FEATURE_REAL_TIME_CHAT_ENABLED === "true",
        characterSheetsEnabled:
          process.env.FEATURE_CHARACTER_SHEETS_ENABLED === "true",
        diceRollerEnabled: process.env.FEATURE_DICE_ROLLER_ENABLED === "true",
        skipAuth: process.env.SKIP_AUTHENTICATION === "true",
      },
    },
    jwtSecret: process.env.JWT_SECRET,
    sessionSecret: process.env.SESSION_SECRET,
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
    openrouterApiKey: process.env.OPENROUTER_API_KEY,
    openrouterBaseUrl:
      process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
    aiModel:
      process.env.OPENROUTER_LLM_MODEL ||
      process.env.AI_MODEL ||
      "openai/gpt-4-turbo-preview",
    aiMaxTokens: process.env.AI_MAX_TOKENS
      ? parseInt(process.env.AI_MAX_TOKENS)
      : 4000,
    redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  },

  css: ["~/assets/css/main.css"],

  // UPDATED: Replaced @sidebase/nuxt-session with nuxt-auth-utils
  modules: ["@nuxt/eslint", "@nuxt/ui", "nuxt-auth-utils"],

  eslint: {
    config: {
      standalone: false,
    },
  },

  routeRules: {
    "/auth/**": { prerender: false },
    "/api/**": { prerender: false },
  },

  compatibilityDate: "2024-04-03",

  vite: {
    server: {
      allowedHosts: ["localhost", "127.0.0.1", ".ngrok-free.dev"],
    },
  },

  experimental: {
    appManifest: false,
    payloadExtraction: false,
    componentIslands: true,
  },

  nitro: {
    preset: "node-server",
    serveStatic: true,
  },
});
