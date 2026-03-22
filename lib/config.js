// Configuration utility for server-side code
// Note: This file should only be used in server-side contexts
// For client-side, use runtime config from Nuxt

export const config = {
  database: {
    client: "mysql2",
    connection: {
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT) || 3308,
      database: process.env.DB_NAME || "dnd_game",
      user: process.env.DB_USER || "dnd_admin",
      password: process.env.DB_PASSWORD || "password",
      charset: "utf8mb4",
      timezone: "+00:00", // Use +00:00 instead of UTC for MySQL
    },
    pool: {
      min: parseInt(process.env.DB_POOL_MIN) || 2,
      max: parseInt(process.env.DB_POOL_MAX) || 10,
      idleTimeoutMillis: parseInt(process.env.DB_POOL_IDLE_TIMEOUT) || 10000,
      acquireTimeoutMillis:
        parseInt(process.env.DB_POOL_ACQUIRE_TIMEOUT) || 30000,
    },
    migrations: {
      directory: "./database/migrations",
      tableName: "knex_migrations",
      extension: "js",
    },
    seeds: {
      directory: "./database/seeds",
      extension: "js",
    },
    debug: process.env.DEBUG_SQL_QUERIES === "true",
  },

  auth: {
    jwtSecret: process.env.JWT_SECRET,
    sessionSecret: process.env.SESSION_SECRET,
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  },

  ai: {
    apiKey: process.env.OPENROUTER_API_KEY,
    baseUrl: process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1",
    model:
      process.env.OPENROUTER_LLM_MODEL ||
      process.env.AI_MODEL ||
      "openai/gpt-4-turbo-preview",
    maxTokens: parseInt(process.env.AI_MAX_TOKENS) || 4000,
    temperature: parseFloat(process.env.AI_TEMPERATURE) || 0.7,
    topP: parseFloat(process.env.AI_TOP_P) || 0.9,
  },

  redis: {
    url: process.env.REDIS_URL || "redis://localhost:6379",
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB) || 0,
    keyPrefix: process.env.REDIS_KEY_PREFIX || "dnd:",
  },

  app: {
    url: process.env.APP_URL || "http://localhost:3000",
    apiUrl: process.env.API_URL || "http://localhost:3000/api",
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  },

  aiRateLimit: {
    windowMs: parseInt(process.env.AI_RATE_LIMIT_WINDOW_MS) || 60 * 1000,
    maxRequests: parseInt(process.env.AI_RATE_LIMIT_MAX_REQUESTS) || 20,
  },
};
