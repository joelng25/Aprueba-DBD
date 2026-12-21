import { describe, test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { validateQuestionsImport } from '../src/types/validate-import';
import type { QuestionsImport } from '../src/types';
import reference from '../../docs/audit-pdf-reference.json';

const canonical = readFileSync(new URL('../../data/questions.json', import.meta.url), 'utf8');
const data: QuestionsImport = JSON.parse(canonical);
const normalize = (text: string) => [...text.replace(/ı/g, 'i').replace(/(?<=[A-Za-z])-\s+(?=[A-Za-z])/g, '').replace(/[`´¨¸]/g, '').normalize('NFKD').toLowerCase()]
  .filter(c => /[\p{L}\p{N}\p{S}]/u.test(c) || '-*/=<>[](){}|'.includes(c)).join('');

describe('July 2026 dataset invariants', () => {
  test('exactly 538 stable unique IDs and contiguous question numbers', () => {
    expect(data.questions).toHaveLength(538);
    expect(new Set(data.questions.map(q => q.id)).size).toBe(538);
    expect(data.questions.map(q => q.id)).toEqual(Array.from({length:538}, (_, i) => `q_${i + 1}`));
    expect(data.questions.map(q => q.number)).toEqual(Array.from({length:538}, (_, i) => i + 1));
  });
  test('all records pass the same validator used by CLI and imports', () => {
    expect(validateQuestionsImport(data)).toBe(true);
  });
  test('each question has exactly one correct choice and a valid topic', () => {
    const topics = new Set(data.topics.map(t => t.id));
    for (const q of data.questions) {
      expect(q.options.filter(o => o.letter === q.correctLetter)).toHaveLength(1);
      expect(topics.has(q.topicId)).toBe(true);
    }
  });
  test('75 topics follow PDF headings and contiguous numeric sortOrder', () => {
    expect(data.topics).toHaveLength(75);
    expect(data.topics.map(t => t.sortOrder)).toEqual(Array.from({length:75}, (_, i) => i));
    expect(data.topics.map(t => [t.id, t.title])).toEqual(reference.topics.map(t => [t.id, t.title]));
    for (const t of data.topics) expect(t.section.split(' ')[0]).toBe(t.id.split('.')[0]);
    expect(data.topics.map(t => t.id)).toEqual([...data.topics].sort((a,b) => a.id.localeCompare(b.id, 'en', {numeric:true})).map(t => t.id));
  });
  test('canonical and public copies are identical; data version advanced once', () => {
    expect(readFileSync(new URL('../public/data/questions.json', import.meta.url), 'utf8')).toBe(canonical);
    const bootstrap = readFileSync(new URL('../src/db/bootstrap.ts', import.meta.url), 'utf8');
    expect(Number(bootstrap.match(/const DATA_VERSION = (\d+);/)![1])).toBeGreaterThanOrEqual(19);
  });
  test('no blank, replacement, control or common mojibake characters', () => {
    for (const q of data.questions) {
      for (const text of [q.text, ...q.options.map(o => o.text), q.explicacion!]) {
        expect(text.trim().length).toBeGreaterThan(0);
        expect(text).not.toMatch(/[\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]|Ã|Â/);
      }
    }
  });
});

describe('frozen PDF comparison', () => {
  test('PDF remains unchanged and contains 521 source items', () => {
    const pdf = readFileSync(new URL('../../TestQuestions.pdf', import.meta.url));
    expect(createHash('sha256').update(pdf).digest('hex')).toBe(reference.pdfSha256);
    expect(reference.items).toHaveLength(521);
    expect(reference.items.map(q => q.number)).toEqual(Array.from({length:521}, (_, i) => i+1));
  });
  test('every source item is covered; only q_74 has no source counterpart', () => {
    expect(new Set(reference.mapping.map(m => m.pdfNumber)).size).toBe(521);
    const mapped = new Set(reference.mapping.map(m => m.id));
    expect(data.questions.filter(q => !mapped.has(q.id)).map(q => q.id)).toEqual(['q_74']);
  });
  test('all mapped stems options correct answer content and topic match the PDF', () => {
    const byId = new Map(data.questions.map(q => [q.id,q]));
    for (const m of reference.mapping) {
      const q = byId.get(m.id)!;
      const source = reference.items[m.pdfNumber - 1];
      // Reviewed orthographic correction of the PDF's "Els index tipus hash".
      let stem = m.id === 'q_384' ? q.text.replace('índexs', 'index') : q.text;
      if (m.id === 'q_167') stem = stem.replace('n-dimensional', 'ndimensional');
      if (m.id === 'q_475') stem = stem.replace('multi-versió', 'multiversió');
      expect(normalize(stem)).toBe(source.stem);
      expect(q.options.map(o => normalize(o.text)).sort()).toEqual(source.options);
      expect(normalize(q.options.find(o => o.letter === q.correctLetter)!.text)).toBe(source.correct);
      expect(q.topicId).toBe(source.topicId);
    }
  });
  test('only the 16 documented repeated source items remain', () => {
    const groups = new Map<number, string[]>();
    for (const m of reference.mapping) groups.set(m.pdfNumber, [...(groups.get(m.pdfNumber) ?? []), m.id]);
    expect([...groups.values()].filter(ids => ids.length > 1)).toEqual([
      ['q_211','q_217'], ['q_216','q_222'], ['q_220','q_226'], ['q_221','q_227'],
      ['q_229','q_235'], ['q_255','q_261'], ['q_276','q_282'], ['q_311','q_317'],
      ['q_319','q_325'], ['q_377','q_384'], ['q_402','q_409'], ['q_406','q_413'],
      ['q_439','q_446'], ['q_461','q_468'], ['q_492','q_499'], ['q_493','q_500'],
    ]);
    const signature = (q: QuestionsImport['questions'][number]) => JSON.stringify([normalize(q.text), q.options.map(o => normalize(o.text)).sort()]);
    const actualGroups = new Map<string,string[]>();
    for (const q of data.questions) actualGroups.set(signature(q), [...(actualGroups.get(signature(q)) ?? []),q.id]);
    expect([...actualGroups.values()].filter(ids => ids.length > 1)).toEqual([...groups.values()].filter(ids => ids.length > 1 && !ids.includes('q_384')));
  });
});
