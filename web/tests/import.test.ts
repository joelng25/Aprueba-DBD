import {test,expect,mock} from 'bun:test';
import initSqlJs from 'sql.js';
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
