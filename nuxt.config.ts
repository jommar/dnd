// Nuxt 3 Configuration for D&D Tabletop Game
// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  devtools: { enabled: true },

  // TypeScript configuration
  typescript: {
    strict: true,
    typeCheck: true,
  },

  // App configuration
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

  // Dev server configuration
  devServer: {
    port: process.env.PORT ? parseInt(process.env.PORT) : 3000,
    host: process.env.HOST || "localhost",
  },

  // Runtime configuration (environment variables)
  runtimeConfig: {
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
    // Private keys only available server-side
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

  // CSS configuration
  css: ["~/assets/css/main.css"],

  // Modules
  modules: ["@nuxt/eslint", "@nuxt/ui", "@sidebase/nuxt-session"],

  eslint: {
    config: {
      standalone: false,
    },
  },

  // Auth module configuration - disabled for now to fix startup issues
  // auth: {
  //   baseURL: process.env.APP_URL || 'http://localhost:3000',
  //   provider: {
  //     type: 'auth0',
  //     // Custom Google OAuth implementation via NextAuth style
  //     // We'll implement custom auth routes
  //   },
  // },

  // Session module configuration
  session: {
    enabled: true,
    cookie: {
      name: process.env.SESSION_COOKIE_NAME || "dnd_session",
      options: {
        httpOnly: true,
        secure: process.env.SESSION_COOKIE_SECURE === "true",
        sameSite: "lax",
        maxAge: process.env.SESSION_MAX_AGE
          ? parseInt(process.env.SESSION_MAX_AGE)
          : 86400,
      },
    },
    storage: {
      type: "redis",
      options: {
        url: process.env.REDIS_URL || "redis://localhost:6379",
        password: process.env.REDIS_PASSWORD,
        db: process.env.REDIS_DB ? parseInt(process.env.REDIS_DB) : 0,
        keyPrefix: process.env.REDIS_KEY_PREFIX || "dnd:",
      },
    },
  },

  // Route rules for middleware
  routeRules: {
    "/auth/**": { prerender: false },
    "/api/**": { prerender: false },
  },

  // Compatibility date
  compatibilityDate: "2024-04-03",

  // Vite dev server host allowlist for local and tunnel access
  vite: {
    server: {
      allowedHosts: ["localhost", "127.0.0.1", ".ngrok-free.dev"],
    },
  },

  // Build configuration
  build: {
    transpile: [],
  },

  // Experimental features
  experimental: {
    appManifest: false,
    payloadExtraction: false,
    componentIslands: true,
  },

  // Nitro configuration (server)
  nitro: {
    preset: "node-server",
    serveStatic: true,
  },
});
