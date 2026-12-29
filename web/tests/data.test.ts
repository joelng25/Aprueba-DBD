import { describe, test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { validateQuestionsImport } from '../src/types/validate-import';
import type { QuestionsImport } from '../src/types';
import reference from '../../docs/audit-pdf-reference.json';
import removed from './fixtures/duplicate-questions-v19.json';

const canonical = readFileSync(new URL('../../data/questions.json', import.meta.url), 'utf8');
const data: QuestionsImport = JSON.parse(canonical);
const normalize = (text: string) => [...text.replace(/ı/g, 'i').replace(/(?<=[A-Za-z])-\s+(?=[A-Za-z])/g, '').replace(/[`´¨¸]/g, '').normalize('NFKD').toLowerCase()]
  .filter(c => /[\p{L}\p{N}\p{S}]/u.test(c) || '-*/=<>[](){}|'.includes(c)).join('');

describe('July 2026 dataset invariants', () => {
  test('exactly 521 stable unique IDs and contiguous PDF question numbers', () => {
    expect(data.questions).toHaveLength(521);
    expect(new Set(data.questions.map(q => q.id)).size).toBe(521);
    const retiredIds = new Set(removed.map(q => q.id));
    const expectedIds = reference.mapping.filter(m => !retiredIds.has(m.id)).map(m => m.id).sort();
    expect(data.questions.map(q => q.id).sort()).toEqual(expectedIds);
    expect(data.questions.map(q => q.number)).toEqual(Array.from({length:521}, (_, i) => i + 1));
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
    expect(Number(bootstrap.match(/const DATA_VERSION = (\d+);/)![1])).toBe(20);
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
  test('every PDF item is covered exactly once with its own number', () => {
    const byId = new Map(reference.mapping.map(m => [m.id, m.pdfNumber]));
    const numbers = data.questions.map(q => byId.get(q.id));
    expect(numbers).toEqual(reference.items.map(q => q.number));
    expect(new Set(numbers).size).toBe(521);
  });
  test('all mapped stems options correct answer content and topic match the PDF', () => {
    const byId = new Map(reference.mapping.map(m => [m.id, m.pdfNumber]));
    for (const q of data.questions) {
      const source = reference.items[byId.get(q.id)! - 1];
      // Reviewed orthographic correction of the PDF's "Els index tipus hash".
      let stem = q.id === 'q_384' ? q.text.replace('índexs', 'index') : q.text;
      if (q.id === 'q_167') stem = stem.replace('n-dimensional', 'ndimensional');
      if (q.id === 'q_475') stem = stem.replace('multi-versió', 'multiversió');
      expect(q.number).toBe(source.number);
      expect(normalize(stem)).toBe(source.stem);
      expect(q.options.map(o => normalize(o.text)).sort()).toEqual(source.options);
      expect(normalize(q.options.find(o => o.letter === q.correctLetter)!.text)).toBe(source.correct);
      expect(q.topicId).toBe(source.topicId);
    }
  });
  test('no real duplicates remain, including the reviewed index/índexs variant', () => {
    const signature = (q: QuestionsImport['questions'][number]) => JSON.stringify([normalize(q.text.replace(/índexs/g, 'index')), q.options.map(o => normalize(o.text)).sort()]);
    const actualGroups = new Map<string,string[]>();
    for (const q of data.questions) actualGroups.set(signature(q), [...(actualGroups.get(signature(q)) ?? []),q.id]);
    expect([...actualGroups.values()].filter(ids => ids.length > 1)).toEqual([]);
  });
  test('shared stems with distinct options are preserved as separate PDF questions', () => {
    for (const ids of [['q_2','q_3','q_4'], ['q_43','q_45']]) {
      const group = data.questions.filter(q => ids.includes(q.id));
      expect(group.map(q => q.id)).toEqual(ids);
      expect(new Set(group.map(q => q.options.map(o => normalize(o.text)).sort().join('|'))).size).toBe(ids.length);
      expect(group.map(q => q.number)).toEqual(ids.map(id => Number(id.slice(2))));
    }
  });
  test('the six more complete explanations are copied verbatim from existing records', () => {
    const exceptions = { q_217:'q_211', q_222:'q_216', q_226:'q_220', q_325:'q_319', q_384:'q_377', q_409:'q_402' };
    for (const [id, sourceId] of Object.entries(exceptions)) {
      expect(data.questions.find(q => q.id === id)!.explicacion).toBe(removed.find(q => q.id === sourceId)!.explicacion);
    }
  });
});
