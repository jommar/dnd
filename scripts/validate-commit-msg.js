#!/usr/bin/env node

/**
 * Commit Message Validator
 * Validates commit messages against conventional commit format
 * Usage: node scripts/validate-commit-msg.js <commit-msg-file>
 */

import fs from "fs";

// Valid commit types
const VALID_TYPES = [
  "feat",
  "fix",
  "docs",
  "style",
  "refactor",
  "test",
  "chore",
  "perf",
  "ci",
  "build",
  "revert",
];

// Common scopes in this project
const COMMON_SCOPES = [
  "auth",
  "ui",
  "api",
  "db",
  "ai",
  "dice",
  "character",
  "game",
  "docker",
  "docs",
  "config",
  "deps",
  "plan",
  "spec",
  "setup",
];

function validateCommitMessage(commitMsg) {
  const lines = commitMsg.split("\n");
  const subject = lines[0].trim();

  // Check if subject follows pattern: type(scope): description
  const pattern = /^(\w+)(?:\(([\w-]+)\))?:\s.+$/;
  const match = subject.match(pattern);

  if (!match) {
    console.error("❌ Invalid commit message format");
    console.error("Expected: <type>(<scope>): <subject>");
    console.error(`Got: "${subject}"`);
    return false;
  }

  const [, type, scope] = match;

  // Validate type
  if (!VALID_TYPES.includes(type)) {
    console.error(`❌ Invalid commit type: "${type}"`);
    console.error(`Valid types: ${VALID_TYPES.join(", ")}`);
    return false;
  }

  // Validate scope (optional but recommended)
  if (scope && !COMMON_SCOPES.includes(scope)) {
    console.warn(`⚠️  Uncommon scope: "${scope}"`);
    console.warn(`Common scopes: ${COMMON_SCOPES.join(", ")}`);
    console.warn("This is a warning, not an error.");
  }

  // Check subject length
  if (subject.length > 72) {
    console.error(`❌ Subject too long: ${subject.length} characters (max 72)`);
    return false;
  }

  // Check for imperative mood (simple check)
  const firstWord = subject.split(":")[1]?.trim().split(" ")[0];
  const imperativeEndings = ["s", "ed", "ing"];
  const endsWith = imperativeEndings.some((ending) =>
    firstWord?.endsWith(ending),
  );

  if (endsWith) {
    console.warn(`⚠️  Subject may not be in imperative mood: "${firstWord}"`);
    console.warn('Use "add" not "added", "fix" not "fixes", etc.');
  }

  console.log("✅ Commit message validation passed");
  return true;
}

function main() {
  const commitMsgFile = process.argv[2];

  if (!commitMsgFile) {
    console.error(
      "Usage: node scripts/validate-commit-msg.js <commit-msg-file>",
    );
    process.exit(1);
  }

  try {
    const commitMsg = fs.readFileSync(commitMsgFile, "utf8").trim();

    if (!commitMsg) {
      console.error("❌ Empty commit message");
      process.exit(1);
    }

    const isValid = validateCommitMessage(commitMsg);

    if (!isValid) {
      console.error("\n📖 Commit Message Guidelines:");
      console.error("Format: <type>(<scope>): <subject>");
      console.error("Example: feat(auth): add Google OAuth login");
      console.error("\nTypes:", VALID_TYPES.join(", "));
      console.error("\nSee COMMIT_CONVENTIONS.md for details");
      process.exit(1);
    }
  } catch (error) {
    console.error(`❌ Error reading commit message file: ${error.message}`);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { validateCommitMessage, VALID_TYPES, COMMON_SCOPES };
