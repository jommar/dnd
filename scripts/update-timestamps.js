#!/usr/bin/env node

/**
 * Documentation Timestamp Updater
 * Updates "Last Updated" timestamps in documentation files
 * Usage: node scripts/update-timestamps.js [file1] [file2] ...
 */

import fs from "fs";

const DOC_FILES = [
  "README.md",
  "PROJECT_PLAN.md",
  "TECHNICAL_SPEC.md",
  "SETUP_GUIDE.md",
  "FEATURE_BACKLOG.md",
  "COMMIT_CONVENTIONS.md",
  "DOCUMENTATION_GUIDE.md",
];

function updateTimestamp(filePath) {
  if (!fs.existsSync(filePath)) {
    console.warn(`⚠️  File not found: ${filePath}`);
    return false;
  }

  const content = fs.readFileSync(filePath, "utf8");
  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

  // Pattern to match: *Last Updated: YYYY-MM-DD*
  const timestampPattern = /\*Last Updated: \d{4}-\d{2}-\d{2}\*/g;

  if (timestampPattern.test(content)) {
    const updatedContent = content.replace(
      timestampPattern,
      `*Last Updated: ${today}*`,
    );
    fs.writeFileSync(filePath, updatedContent, "utf8");
    console.log(`✅ Updated timestamp in ${filePath}`);
    return true;
  } else {
    console.warn(`⚠️  No timestamp found in ${filePath}`);
    return false;
  }
}

function updateVersion(filePath) {
  if (!fs.existsSync(filePath)) {
    return false;
  }

  const content = fs.readFileSync(filePath, "utf8");

  // Pattern to match: *Document Version: X.Y*
  const versionPattern = /\*Document Version: (\d+)\.(\d+)\*/g;
  const match = versionPattern.exec(content);

  if (match) {
    const major = parseInt(match[1]);
    const minor = parseInt(match[2]);
    const newVersion = `${major}.${minor + 1}`;

    const updatedContent = content.replace(
      versionPattern,
      `*Document Version: ${newVersion}*`,
    );
    fs.writeFileSync(filePath, updatedContent, "utf8");
    console.log(`✅ Updated version in ${filePath} to ${newVersion}`);
    return true;
  }

  return false;
}

function main() {
  console.log("🕒 Updating documentation timestamps\n");

  const filesToUpdate =
    process.argv.length > 2 ? process.argv.slice(2) : DOC_FILES;

  let updatedCount = 0;
  let versionUpdatedCount = 0;

  for (const file of filesToUpdate) {
    if (updateTimestamp(file)) {
      updatedCount++;
    }

    // Only update version for specific documentation files
    if (
      file.includes("GUIDE") ||
      file.includes("CONVENTIONS") ||
      file.includes("SPEC")
    ) {
      if (updateVersion(file)) {
        versionUpdatedCount++;
      }
    }
  }

  console.log("\n📊 Summary:");
  console.log(`   Files checked: ${filesToUpdate.length}`);
  console.log(`   Timestamps updated: ${updatedCount}`);
  console.log(`   Versions updated: ${versionUpdatedCount}`);

  if (updatedCount === 0) {
    console.log("\n⚠️  No timestamps were updated");
    console.log(
      '   Make sure files contain "*Last Updated: YYYY-MM-DD*" pattern',
    );
  } else {
    console.log("\n✅ Timestamp update complete");
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { updateTimestamp, updateVersion, DOC_FILES };
