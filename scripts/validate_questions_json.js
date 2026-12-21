#!/usr/bin/env node
/** Validate the canonical JSON using the same rules as browser imports. */
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

async function main() {
  const repoRoot = path.resolve(__dirname, "..");
  const validator = pathToFileURL(path.join(repoRoot, "web/src/types/validate-data.js"));
  const { assertQuestionsData } = await import(validator.href);
  const data = JSON.parse(fs.readFileSync(path.join(repoRoot, "data/questions.json"), "utf-8"));
  assertQuestionsData(data);
  console.log(`OK: topics=${data.topics.length}, questions=${data.questions.length}`);
  console.log("data/questions.json has a valid shape.");
}

main().catch(error => {
  console.error("Validation FAILED:", error.message);
  process.exitCode = 1;
});
