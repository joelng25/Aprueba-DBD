import type { Database } from "sql.js";
import type { Question } from "../types";

/** Preserve the non-PDF v19 question and its history if an import retires it. */
export function archiveNonPdfQuestion(db: Database, incoming: Question[]): void {
  if (incoming.some(q => q.id === "q_74")) return;
  const source = db.prepare("SELECT id FROM questions WHERE id = 'q_74'");
  let exists: boolean;
  try { exists = source.step(); } finally { source.free(); }
  if (!exists) return;

  // Archive tables deliberately have no references to the replaceable question bank.
  // Creating them here also migrates databases already persisted in IndexedDB.
  db.run(`
    CREATE TABLE IF NOT EXISTS retired_questions (
      id TEXT PRIMARY KEY, number INTEGER NOT NULL, topic_id TEXT NOT NULL,
      text TEXT NOT NULL, options TEXT NOT NULL, correct_letter TEXT NOT NULL,
      explicacion TEXT
    );
    CREATE TABLE IF NOT EXISTS retired_user_answers (
      id TEXT PRIMARY KEY, question_id TEXT NOT NULL, selected_letter TEXT NOT NULL,
      is_correct INTEGER NOT NULL, test_session_id TEXT, answered_at TEXT NOT NULL,
      original_rowid INTEGER NOT NULL
    );
    INSERT OR IGNORE INTO retired_questions
      SELECT id, number, topic_id, text, options, correct_letter, explicacion
      FROM questions WHERE id = 'q_74';
    INSERT OR IGNORE INTO retired_user_answers
      SELECT id, question_id, selected_letter, is_correct, test_session_id, answered_at, rowid
      FROM user_answers WHERE question_id = 'q_74';
    DELETE FROM user_answers WHERE question_id = 'q_74';
  `);
}
