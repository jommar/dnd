// Knex.js Configuration for D&D Tabletop Game
// This file defines database connections for different environments

import { config } from "dotenv";
config();

// Helper function to parse database URL if provided
function parseDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    const url = new URL(process.env.DATABASE_URL);
    return {
      host: url.hostname,
      port: url.port || 3308,
      database: url.pathname.substring(1),
      user: url.username,
      password: url.password,
    };
  }
  return null;
}

// Common configuration for all environments
const commonConfig = {
  client: "mysql2",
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
};

// Development environment configuration
const developmentConfig = {
  ...commonConfig,
  connection: parseDatabaseUrl() || {
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT) || 3308,
    database: process.env.DB_NAME || "dnd_game",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "password",
    charset: "utf8mb4",
    timezone: "UTC",
  },
};

// Test environment configuration
const testConfig = {
  ...commonConfig,
  connection: {
    host: process.env.TEST_DB_HOST || "localhost",
    port: parseInt(process.env.TEST_DB_PORT) || 3307,
    database: process.env.TEST_DB_NAME || "dnd_game_test",
    user: process.env.TEST_DB_USER || "root",
    password: process.env.TEST_DB_PASSWORD || "password",
    charset: "utf8mb4",
    timezone: "UTC",
  },
};

// Production environment configuration
const productionConfig = {
  ...commonConfig,
  connection: parseDatabaseUrl() || {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT) || 3308,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: "utf8mb4",
    timezone: "UTC",
    ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
  },
  pool: {
    min: parseInt(process.env.DB_POOL_MIN) || 5,
    max: parseInt(process.env.DB_POOL_MAX) || 20,
    idleTimeoutMillis: parseInt(process.env.DB_POOL_IDLE_TIMEOUT) || 30000,
    acquireTimeoutMillis:
      parseInt(process.env.DB_POOL_ACQUIRE_TIMEOUT) || 60000,
  },
};

// Export configurations for different environments
export default {
  development: developmentConfig,
  test: testConfig,
  production: productionConfig,

  // Default environment (used by knex CLI)
  default: process.env.NODE_ENV || "development",
};

// ============================================
// Usage Examples:
// ============================================
//
// 1. Run migrations for development:
//    NODE_ENV=development npx knex migrate:latest
//
// 2. Run migrations for production:
//    NODE_ENV=production npx knex migrate:latest
//
// 3. Create a new migration:
//    npx knex migrate:make create_users_table
//
// 4. Rollback last migration:
//    npx knex migrate:rollback
//
// 5. Run seeds:
//    npx knex seed:run
//
// 6. Create a new seed:
//    npx knex seed:make initial_users
//
// ============================================
// Environment Variables:
// ============================================
//
// Required for development:
// DB_HOST=localhost
// DB_PORT=3308
// DB_NAME=dnd_game
// DB_USER=root
// DB_PASSWORD=password
//
// Optional:
// DB_POOL_MIN=2
// DB_POOL_MAX=10
// DB_POOL_IDLE_TIMEOUT=10000
// DB_POOL_ACQUIRE_TIMEOUT=30000
// DEBUG_SQL_QUERIES=false
//
// For production, also consider:
// DATABASE_URL=mysql://user:password@host:port/database
// DB_SSL=true (for SSL connections)
// ============================================
