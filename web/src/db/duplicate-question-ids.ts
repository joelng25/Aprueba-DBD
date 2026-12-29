import type { Database } from "sql.js";
import type { Question, QuestionOption } from "../types";

/** Removed ID -> surviving ID, individually verified against the July 2026 PDF. */
export const DUPLICATE_QUESTION_IDS: Readonly<Record<string, string>> = {
  q_211: "q_217", q_216: "q_222", q_220: "q_226", q_221: "q_227",
  q_229: "q_235", q_255: "q_261", q_276: "q_282", q_311: "q_317",
  q_319: "q_325", q_377: "q_384", q_402: "q_409", q_406: "q_413",
  q_439: "q_446", q_461: "q_468", q_492: "q_499", q_493: "q_500",
};

function normalize(text: string): string {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[’‘`´ʼ]/g, "'").replace(/\s+/g, " ").trim();
}

/** Runs inside the import transaction; preserves answer IDs, row order and sessions. */
export function migrateDuplicateAnswers(db: Database, questions: Question[]): void {
  const incoming = new Map(questions.map(q => [q.id, q]));
  const answered = new Set(db.exec("SELECT DISTINCT question_id FROM user_answers")[0]?.values.map(row => String(row[0])) ?? []);
  for (const [oldId, targetId] of Object.entries(DUPLICATE_QUESTION_IDS)) {
    const target = incoming.get(targetId);
    if (!answered.has(oldId) || incoming.has(oldId) || !target) continue;

    const source = db.prepare("SELECT text, options, correct_letter FROM questions WHERE id = ?");
    let row: unknown[] | undefined;
    try {
      source.bind([oldId]);
      if (source.step()) row = source.get();
    } finally { source.free(); }
    if (!row) throw new Error(`No se puede migrar el progreso de ${oldId}: falta la pregunta original.`);

    const options: QuestionOption[] = JSON.parse(String(row[1]));
    const letters = options.map(option => [option.letter, target.options.find(o => normalize(o.text) === normalize(option.text))?.letter]);
    // The only reviewed stem variation is "index" / "índexs" in q_377/q_384.
    const targetText = oldId === "q_377" ? target.text.replace("índexs", "index") : target.text;
    if (normalize(String(row[0])) !== normalize(targetText) ||
        options.length !== target.options.length || letters.some(([, to]) => !to) ||
        new Set(letters.map(([, to]) => to)).size !== options.length ||
        letters.find(([from]) => from === row[2])?.[1] !== target.correctLetter) {
      throw new Error(`No se puede migrar el progreso de ${oldId}: las preguntas no son equivalentes.`);
    }
    const saved = db.prepare("SELECT DISTINCT selected_letter FROM user_answers WHERE question_id = ?");
    try {
      saved.bind([oldId]);
      while (saved.step()) {
        if (!letters.some(([from]) => from === saved.get()[0])) {
          throw new Error(`No se puede migrar el progreso de ${oldId}: respuesta desconocida.`);
        }
      }
    } finally { saved.free(); }
    // A single CASE avoids remapping twice when A->C and C->A, for example.
    db.run(
      `UPDATE user_answers SET question_id = ?, selected_letter = CASE selected_letter ${letters.map(() => "WHEN ? THEN ?").join(" ")} END WHERE question_id = ?`,
      [targetId, ...letters.flat(), oldId],
    );
  }
}
