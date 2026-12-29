import {test,expect,mock} from 'bun:test';
import initSqlJs from 'sql.js';
import { readFileSync } from 'node:fs';
import type { Question, QuestionsImport } from '../src/types';
import { DUPLICATE_QUESTION_IDS } from '../src/db/duplicate-question-ids';
import reference from '../../docs/audit-pdf-reference.json';
let activeDb: any;
mock.module('../src/db/init',()=>({persistDb:async()=>{},getDb:async()=>activeDb}));
const {importFromJson}=await import('../src/db/import');
const SQL=await initSqlJs();
const data=()=>({topics:[{id:'t',title:'Topic',section:'S',sortOrder:1}],questions:[{id:'q',number:1,topicId:'t',text:'New',options:[{letter:'A' as const,text:'Yes'},{letter:'B' as const,text:'No'}],correctLetter:'A' as const,explicacion:null}]});
function db(){const d=new SQL.Database();d.run('CREATE TABLE topics(id TEXT PRIMARY KEY,title TEXT,section TEXT,sort_order INT);CREATE TABLE questions(id TEXT PRIMARY KEY,number INT UNIQUE,topic_id TEXT,text TEXT,options TEXT,correct_letter TEXT,explicacion TEXT);CREATE TABLE user_answers(question_id TEXT);CREATE TABLE test_sessions(id TEXT);CREATE TABLE user_preferences(key TEXT PRIMARY KEY,value TEXT)');return d;}
test('refresh preserves answers sessions and version',async()=>{const d=db();await importFromJson(d,data(),1);d.run("INSERT INTO user_answers VALUES('q');INSERT INTO test_sessions VALUES('s')");await importFromJson(d,data(),2);expect(d.exec('SELECT question_id FROM user_answers')[0].values).toEqual([['q']]);expect(d.exec('SELECT id FROM test_sessions')[0].values).toEqual([['s']]);expect(d.exec("SELECT value FROM user_preferences WHERE key='data_version'")[0].values).toEqual([['2']]);});
test('removed answered question rejects refresh and preserves data',async()=>{const d=db();await importFromJson(d,data(),1);d.run("INSERT INTO user_answers VALUES('q')");const next=data();next.questions[0].id='other';await expect(importFromJson(d,next,2)).rejects.toThrow('progreso');expect(d.exec('SELECT id FROM questions')[0].values).toEqual([['q']]);expect(d.exec("SELECT value FROM user_preferences WHERE key='data_version'")[0].values).toEqual([['1']]);});

test('malformed refresh is rejected before changing the database', async () => {
  const d = db(); await importFromJson(d, data(), 1);
  const next = data(); next.questions[0].correctLetter = 'C' as 'A';
  await expect(importFromJson(d, next, 2)).rejects.toThrow('correct answer');
  expect(d.exec('SELECT correct_letter FROM questions')[0].values).toEqual([['A']]);
  expect(d.exec("SELECT value FROM user_preferences WHERE key='data_version'")[0].values).toEqual([['1']]);
});

test('SQL failure rolls back topics questions and version together', async () => {
  const d = db(); await importFromJson(d, data(), 1);
  d.run("INSERT INTO user_answers VALUES('q'); INSERT INTO test_sessions VALUES('s'); CREATE TRIGGER reject_refresh BEFORE INSERT ON questions WHEN NEW.text = 'Fail' BEGIN SELECT RAISE(ABORT, 'rejected'); END");
  const next = data(); next.topics[0].title = 'Changed'; next.questions[0].text = 'Fail';
  await expect(importFromJson(d, next, 2)).rejects.toThrow('rejected');
  expect(d.exec('SELECT title FROM topics')[0].values).toEqual([['Topic']]);
  expect(d.exec('SELECT text FROM questions')[0].values).toEqual([['New']]);
  expect(d.exec('SELECT question_id FROM user_answers')[0].values).toEqual([['q']]);
  expect(d.exec('SELECT id FROM test_sessions')[0].values).toEqual([['s']]);
  expect(d.exec("SELECT value FROM user_preferences WHERE key='data_version'")[0].values).toEqual([['1']]);
});

test('failed stats and review both use the latest answer', async () => {
  const { getFailedQuestionIds, getStats } = await import('../src/db/repositories');
  activeDb = new SQL.Database();
  activeDb.run('CREATE TABLE user_answers(question_id TEXT, is_correct INT); CREATE TABLE test_sessions(correct_count INT,total_questions INT,finished_at TEXT)');
  expect(await getFailedQuestionIds()).toEqual([]);
  expect(await getStats()).toEqual({totalTests:0,totalCorrect:0,totalQuestions:0,failedCount:0});
  activeDb.run("INSERT INTO user_answers VALUES('q1',0),('q1',1),('q2',1),('q2',0)");
  expect(await getFailedQuestionIds()).toEqual(['q2']);
  expect((await getStats()).failedCount).toBe(1);
  activeDb.close();
});

const canonical: QuestionsImport = JSON.parse(readFileSync(new URL('../../data/questions.json', import.meta.url), 'utf8'));
// Frozen v19 records exercise real option permutations, not invented equivalents.
const duplicates: (Question & { expectedTargetId: string; expectedLetters: Record<string, string> })[] = JSON.parse(readFileSync(new URL('./fixtures/duplicate-questions-v19.json', import.meta.url), 'utf8'));
const schema = readFileSync(new URL('../src/db/schema.sql', import.meta.url), 'utf8');
function migrationData() {
  const targets = new Set(Object.values(DUPLICATE_QUESTION_IDS));
  const next = { topics: canonical.topics, questions: canonical.questions.filter(q => targets.has(q.id)) };
  return { next, old: { ...next, questions: [...duplicates, ...next.questions] } };
}
async function migrationDb() {
  const d = new SQL.Database();
  d.run(schema);
  d.run('PRAGMA foreign_keys = ON');
  await importFromJson(d, migrationData().old, 19);
  d.run("INSERT INTO test_sessions VALUES('session','random',NULL,100,12,'2026-07-11','2026-07-11')");
  return d;
}
function answer(d: ReturnType<typeof db>, id: string, q: Question, letter: string) {
  d.run('INSERT INTO user_answers VALUES(?,?,?,?,?,?)', [id, q.id, letter, Number(letter === q.correctLetter), 'session', '2026-07-11']);
}

test.each(duplicates)('migrates every option of $id by text without losing history', async source => {
  const d = await migrationDb();
  const { next } = migrationData();
  const target = next.questions.find(q => q.id === DUPLICATE_QUESTION_IDS[source.id])!;
  expect(target.id).toBe(source.expectedTargetId);
  // Both IDs have progress; keep all rows and their order when they are merged.
  answer(d, 'surviving-answer', target, target.correctLetter);
  for (const option of source.options) answer(d, `old-${option.letter}`, source, option.letter);
  const before = d.exec('SELECT rowid,* FROM user_answers ORDER BY rowid')[0].values;
  const sessions = d.exec('SELECT * FROM test_sessions')[0].values;
  await importFromJson(d, next, 20);
  const expected = before.map(row => {
    if (row[2] !== source.id) return row;
    const letter = source.expectedLetters[String(row[3])];
    return [row[0], row[1], target.id, letter, ...row.slice(4)];
  });
  expect(d.exec('SELECT rowid,* FROM user_answers ORDER BY rowid')[0].values).toEqual(expected);
  expect(d.exec('SELECT * FROM test_sessions')[0].values).toEqual(sessions);
  expect(d.exec("SELECT value FROM user_preferences WHERE key='data_version'")[0].values).toEqual([['20']]);
  expect(d.exec('PRAGMA foreign_key_check')).toEqual([]);
  await importFromJson(d, next, 20);
  expect(d.exec('SELECT rowid,* FROM user_answers ORDER BY rowid')[0].values).toEqual(expected);
  d.close();
});

test('merged failed review and stats still use the latest answer across both IDs', async () => {
  const { getFailedQuestionIds, getStats } = await import('../src/db/repositories');
  activeDb = await migrationDb();
  const { next } = migrationData();
  const source = duplicates.find(q => q.id === 'q_221')!;
  const target = next.questions.find(q => q.id === 'q_227')!;
  answer(activeDb, 'old-wrong', source, 'B');
  answer(activeDb, 'new-correct', target, target.correctLetter);
  await importFromJson(activeDb, next, 20);
  expect(await getFailedQuestionIds()).toEqual([]);
  expect((await getStats()).failedCount).toBe(0);
  activeDb.close();

  activeDb = await migrationDb();
  answer(activeDb, 'new-correct', target, target.correctLetter);
  answer(activeDb, 'old-wrong', source, 'B');
  await importFromJson(activeDb, next, 20);
  expect(await getFailedQuestionIds()).toEqual(['q_227']);
  expect((await getStats()).failedCount).toBe(1);
  activeDb.close();
});

test('a later SQL failure rolls back migrated IDs letters and version together', async () => {
  const d = await migrationDb();
  const source = duplicates.find(q => q.id === 'q_221')!;
  answer(d, 'old-answer', source, source.correctLetter);
  const before = d.exec('SELECT rowid,* FROM user_answers')[0].values;
  const oldQuestions = d.exec('SELECT * FROM questions ORDER BY id')[0].values;
  d.run("CREATE TRIGGER reject_refresh BEFORE INSERT ON questions BEGIN SELECT RAISE(ABORT, 'rejected'); END");
  await expect(importFromJson(d, migrationData().next, 20)).rejects.toThrow('rejected');
  expect(d.exec('SELECT rowid,* FROM user_answers')[0].values).toEqual(before);
  expect(d.exec('SELECT * FROM questions ORDER BY id')[0].values).toEqual(oldQuestions);
  expect(d.exec("SELECT value FROM user_preferences WHERE key='data_version'")[0].values).toEqual([['19']]);
  d.close();
});

test.each(['stem', 'options', 'correctLetter'])('refuses to merge non-equivalent %s and preserves history', async field => {
  const d = await migrationDb();
  const source = duplicates[0];
  answer(d, 'old-answer', source, source.correctLetter);
  const before = d.exec('SELECT rowid,* FROM user_answers')[0].values;
  const next = structuredClone(migrationData().next);
  const target = next.questions.find(q => q.id === DUPLICATE_QUESTION_IDS[source.id])!;
  if (field === 'stem') target.text = 'Different question';
  if (field === 'options') target.options[0].text = 'Different option';
  if (field === 'correctLetter') target.correctLetter = target.options.find(o => o.letter !== target.correctLetter)!.letter;
  await expect(importFromJson(d, next, 20)).rejects.toThrow('no son equivalentes');
  expect(d.exec('SELECT rowid,* FROM user_answers')[0].values).toEqual(before);
  expect(d.exec("SELECT value FROM user_preferences WHERE key='data_version'")[0].values).toEqual([['19']]);
  d.close();
});

test('unknown saved choices cannot be silently reassigned', async () => {
  const d = await migrationDb();
  answer(d, 'unknown', duplicates[0], 'G');
  await expect(importFromJson(d, migrationData().next, 20)).rejects.toThrow('respuesta desconocida');
  expect(d.exec("SELECT question_id,selected_letter FROM user_answers")[0].values).toEqual([[duplicates[0].id, 'G']]);
  d.close();
});

test('old datasets retaining both IDs do not migrate them and missing targets reject refresh', async () => {
  const d = await migrationDb();
  const source = duplicates[0];
  answer(d, 'old-answer', source, source.correctLetter);
  await importFromJson(d, migrationData().old, 19);
  expect(d.exec('SELECT question_id FROM user_answers')[0].values).toEqual([[source.id]]);
  const next = migrationData().next;
  next.questions = next.questions.filter(q => q.id !== DUPLICATE_QUESTION_IDS[source.id]);
  await expect(importFromJson(d, next, 20)).rejects.toThrow('progreso guardado');
  expect(d.exec('SELECT question_id FROM user_answers')[0].values).toEqual([[source.id]]);
  d.close();
});

const nonPdf: Question = JSON.parse(readFileSync(new URL('./fixtures/non-pdf-question-v19.json', import.meta.url), 'utf8'));
function fullUpgradeData() {
  const removedIds = new Set(duplicates.map(q => q.id));
  const pdfNumbers = new Map(reference.mapping.map(m => [m.id, m.pdfNumber]));
  const next = { ...canonical, questions: canonical.questions.filter(q => q.id !== 'q_74' && !removedIds.has(q.id))
    .map(q => ({ ...q, number: pdfNumbers.get(q.id)! })).sort((a,b) => a.number-b.number) };
  const old = { ...canonical, questions: [...next.questions, ...duplicates, nonPdf].map(q => ({ ...q, number: Number(q.id.slice(2)) })) };
  return { old, next };
}

test('full v19 upgrade imports all 521 PDF questions and preserves all 538 answers', async () => {
  const d = new SQL.Database(); d.run(schema); d.run('PRAGMA foreign_keys = ON');
  const { old, next } = fullUpgradeData();
  expect(old.questions).toHaveLength(538);
  expect(next.questions).toHaveLength(521);
  await importFromJson(d, old, 19);
  d.run("INSERT INTO test_sessions VALUES('session','random',NULL,538,538,'2026-07-11','2026-07-11')");
  for (const q of old.questions) answer(d, `answer-${q.id}`, q, q.correctLetter);
  const sessions = d.exec('SELECT * FROM test_sessions')[0].values;
  const original = d.exec("SELECT rowid,* FROM user_answers WHERE question_id='q_74'")[0].values[0];
  const question = d.exec("SELECT * FROM questions WHERE id='q_74'")[0].values;
  await importFromJson(d, next, 20);
  expect(d.exec('SELECT COUNT(*) FROM questions')[0].values).toEqual([[521]]);
  expect(d.exec('SELECT COUNT(*) FROM user_answers')[0].values).toEqual([[537]]);
  expect(d.exec('SELECT COUNT(*) FROM retired_user_answers')[0].values).toEqual([[1]]);
  expect(d.exec('SELECT * FROM retired_user_answers')[0].values).toEqual([[...original.slice(1), original[0]]]);
  expect(d.exec('SELECT * FROM retired_questions')[0].values).toEqual(question);
  expect(d.exec("SELECT question_id FROM user_answers WHERE id='answer-q_515'")[0].values).toEqual([['q_515']]);
  expect(d.exec('SELECT * FROM test_sessions')[0].values).toEqual(sessions);
  expect(d.exec('PRAGMA foreign_key_check')).toEqual([]);
  await importFromJson(d, next, 20);
  expect(d.exec('SELECT COUNT(*) FROM retired_user_answers')[0].values).toEqual([[1]]);
  expect(d.exec('SELECT COUNT(*) FROM user_answers')[0].values).toEqual([[537]]);
  d.close();
});

test('an unanswered non-PDF question is archived intact without inventing progress', async () => {
  const d = new SQL.Database(); d.run(schema); d.run('PRAGMA foreign_keys = ON');
  await importFromJson(d, { topics:canonical.topics, questions:[nonPdf] }, 19);
  const original = d.exec("SELECT * FROM questions WHERE id='q_74'")[0].values;
  await importFromJson(d, fullUpgradeData().next, 20);
  expect(d.exec('SELECT * FROM retired_questions')[0].values).toEqual(original);
  expect(d.exec('SELECT COUNT(*) FROM retired_user_answers')[0].values).toEqual([[0]]);
  expect(d.exec('SELECT COUNT(*) FROM user_answers')[0].values).toEqual([[0]]);
  d.close();
});

test('archiving is rolled back with history and version when the refresh fails', async () => {
  const d = new SQL.Database(); d.run(schema); d.run('PRAGMA foreign_keys = ON');
  await importFromJson(d, { topics:canonical.topics, questions:[nonPdf] }, 19);
  d.run("INSERT INTO test_sessions VALUES('session','random',NULL,1,1,'2026-07-11','2026-07-11')");
  answer(d, 'retire-me', nonPdf, nonPdf.correctLetter);
  const original = d.exec('SELECT rowid,* FROM user_answers')[0].values;
  d.run("CREATE TRIGGER reject_refresh BEFORE INSERT ON questions BEGIN SELECT RAISE(ABORT, 'rejected'); END");
  await expect(importFromJson(d, fullUpgradeData().next, 20)).rejects.toThrow('rejected');
  expect(d.exec('SELECT rowid,* FROM user_answers')[0].values).toEqual(original);
  expect(d.exec('SELECT id FROM questions')[0].values).toEqual([['q_74']]);
  expect(d.exec("SELECT name FROM sqlite_master WHERE name LIKE 'retired_%'")).toEqual([]);
  expect(d.exec("SELECT value FROM user_preferences WHERE key='data_version'")[0].values).toEqual([['19']]);
  d.close();
});
