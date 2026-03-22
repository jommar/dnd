#!/usr/bin/env node

/**
 * Environment Variable Validation Script
 * Ensures all required environment variables are set before build/test/deploy
 */

import fs from "fs";
import path from "path";

// Required environment variables for the application
const REQUIRED_ENV_VARS = {
  // Core app configuration
  NODE_ENV: "Development or Production",

  // Database (MySQL)
  DB_HOST: "Database host",
  DB_PORT: "Database port",
  DB_NAME: "Database name",
  DB_USER: "Database username",
  DB_PASSWORD: "Database password",

  // Authentication
  GOOGLE_CLIENT_ID: "Google OAuth Client ID",
  GOOGLE_CLIENT_SECRET: "Google OAuth Client Secret",
  JWT_SECRET: "JWT signing secret",
  SESSION_SECRET: "Session cookie secret",

  // AI/ML (OpenRouter)
  OPENROUTER_API_KEY: "OpenRouter API key",
  OPENROUTER_BASE_URL: "OpenRouter API URL",

  // Redis
  REDIS_URL: "Redis connection URL",

  // Security
  CORS_ORIGIN: "CORS allowed origins",
};

// Optional but recommended in production
const RECOMMENDED_ENV_VARS = {
  APP_URL: "Application URL",
  LOG_LEVEL: "Logging level (info, warn, error)",
  CSP_ENABLED: "Content Security Policy enabled",
};

function readEnvFile() {
  const envPath = path.join(process.cwd(), ".env");

  if (!fs.existsSync(envPath)) {
    console.log("⚠️  Warning: .env file not found");
    console.log("   Creating from .env.example...");

    const exampleEnvPath = path.join(process.cwd(), ".env.example");
    if (fs.existsSync(exampleEnvPath)) {
      fs.copyFileSync(exampleEnvPath, envPath);
      console.log("   ✓ Created .env from .env.example");
      return fs.readFileSync(envPath, "utf-8").trim();
    }
    return null;
  }

  return fs.readFileSync(envPath, "utf-8").trim();
}

function parseEnvContent(content) {
  const vars = {};
  const lines = content.split("\n");

  for (const line of lines) {
    // Skip empty lines and comments
    if (!line.trim() || line.startsWith("#")) continue;

    // Parse KEY=VALUE or export KEY=VALUE
    const match = line.match(/^(?:export\s+)?(\w+)=?['"]?([^'"\n]+)['"]?$/);
    if (match) {
      vars[match[1]] = match[2];
    }
  }

  return vars;
}

function validateEnvironment(envVars) {
  const missingRequired = [];
  const missingRecommended = [];

  for (const [key] of Object.entries(REQUIRED_ENV_VARS)) {
    if (!(key in envVars) || !envVars[key]) {
      missingRequired.push(key);
    }
  }

  for (const [key] of Object.entries(RECOMMENDED_ENV_VARS)) {
    if (!(key in envVars) || !envVars[key]) {
      missingRecommended.push(key);
    }
  }

  return { missingRequired, missingRecommended };
}

function main() {
  console.log("\n🔍 Checking environment variables...\n");

  const envContent = readEnvFile();

  if (!envContent) {
    console.error("❌ Error: Could not read .env file");
    process.exit(1);
  }

  const envVars = parseEnvContent(envContent);
  const validationResult = validateEnvironment(envVars);

  // Report missing required variables
  if (validationResult.missingRequired.length > 0) {
    console.error("❌ Missing required environment variables:");
    for (const varName of validationResult.missingRequired) {
      console.error(`   - ${varName}: ${REQUIRED_ENV_VARS[varName]}`);
    }
    console.error(
      "\nPlease set these variables in your .env file before continuing.",
    );
    process.exit(1);
  }

  // Report missing recommended variables
  if (validationResult.missingRecommended.length > 0) {
    console.log("⚠️  Missing optional environment variables (not blocking):");
    for (const varName of validationResult.missingRecommended) {
      console.log(`   - ${varName}: ${RECOMMENDED_ENV_VARS[varName]}`);
    }
    console.log();
  }

  // Show all loaded variables
  const totalVars = Object.keys(envVars).length;
  console.log(`✅ Found ${totalVars} environment variable(s)`);
  console.log("\nCurrent .env configuration:");
  for (const [key, value] of Object.entries(envVars)) {
    // Mask sensitive values
    if (
      [
        "JWT_SECRET",
        "SESSION_SECRET",
        "GOOGLE_CLIENT_SECRET",
        "OPENROUTER_API_KEY",
      ].includes(key)
    ) {
      console.log(`   ${key}=***`);
    } else {
      console.log(`   ${key}=${value}`);
    }
  }

  console.log("\n✅ Environment validation passed!\n");
}

main();
