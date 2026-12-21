import type { QuestionsImport } from "./index";
import { assertQuestionsData } from "./validate-data.js";

/** Shared with the CLI so publication and browser imports enforce the same rules. */
export function validateQuestionsImport(data: unknown): data is QuestionsImport {
  assertQuestionsData(data);
  return true;
}
