import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, jest, mock, spyOn, test } from 'bun:test';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Window } from 'happy-dom';
import type { Question } from '../src/types';

const questions: Question[] = [1, 2, 3].map(number => ({
  id: `nav_${number}`, number, topicId: 't', text: `Enunciat ${number}`,
  options: [{ letter: 'A', text: 'Alfa' }, { letter: 'B', text: 'Beta' }],
  correctLetter: 'A', explicacion: null,
}));
let correctAt: 'immediately' | 'at_end' = 'immediately';
let saves: unknown[] = [];
let finishes = 0;
mock.module('../src/repos', () => ({
  getTopics: async () => [{ id: 't', title: 'Topic', section: 'S', sortOrder: 0 }],
  getQuestionsByTopicId: async () => questions,
  getQuestionsBySection: async () => questions,
  getFailedQuestionIds: async () => questions.map(q => q.id),
  getUnansweredQuestionIds: async () => questions.map(q => q.id),
  getUnansweredCountByTopic: async () => ({ t: 3 }),
  getQuestionById: async (id: string) => questions.find(q => q.id === id),
  getPreferences: async () => ({ correctAt, theme: 'light' }),
  saveUserAnswer: async (answer: unknown) => { saves.push(answer); return 'answer'; },
  saveTestSession: async () => 'session',
  updateTestSession: async () => { finishes++; },
}));
const { default: TopicScreen } = await import('../src/screens/TopicScreen');
const { default: SectionReviewScreen } = await import('../src/screens/SectionReviewScreen');
const { default: FailedReviewScreen } = await import('../src/screens/FailedReviewScreen');
const { default: TestScreen } = await import('../src/screens/TestScreen');

const dom = new Window({ url: 'http://localhost/' });
const globals = { window: dom, document: dom.document, Element: dom.Element,
  HTMLElement: dom.HTMLElement, Node: dom.Node, localStorage: dom.localStorage, IS_REACT_ACT_ENVIRONMENT: true };
const previous = new Map<string, PropertyDescriptor | undefined>();
let root: Root;
let container: HTMLDivElement;
let random: ReturnType<typeof spyOn>;
type Screen = 'topic' | 'section' | 'failed' | 'test';
const screens: Screen[] = ['topic', 'section', 'failed', 'test'];

beforeAll(() => {
  for (const [key, value] of Object.entries(globals)) {
    previous.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  }
});
afterAll(async () => {
  for (const [key, descriptor] of previous) {
    if (descriptor) Object.defineProperty(globalThis, key, descriptor);
    else Reflect.deleteProperty(globalThis, key);
  }
  await dom.happyDOM.close();
});
beforeEach(() => {
  random = spyOn(Math, 'random').mockReturnValue(0.99);
  saves = []; finishes = 0; correctAt = 'immediately';
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(() => root.unmount());
  container.remove();
  random.mockRestore();
  jest.useRealTimers();
});

async function mount(screen: Screen, flashMode = false) {
  const path = screen === 'topic' ? '/topic/t' : screen === 'section' ? '/section/S' : `/${screen}`;
  const state = screen === 'test' ? { autoStart: true, kind: 'by_selection', selectedTopicIds: ['t'], questionCount: 3, flashMode } : null;
  await act(async () => root.render(
    <MemoryRouter initialEntries={[{ pathname: path, state }]}>
      <Routes>
        <Route path="/topic/:topicId" element={<TopicScreen />} />
        <Route path="/section/:sectionEncoded" element={<SectionReviewScreen />} />
        <Route path="/failed" element={<FailedReviewScreen />} />
        <Route path="/test" element={<TestScreen />} />
        <Route path="/result" element={<p data-result>Resultat</p>} />
      </Routes>
    </MemoryRouter>,
  ));
  expect(current()).toBe('Pregunta 1. Enunciat 1');
}
const current = () => container.querySelector('.question-card__text')?.textContent;
const selected = () => container.querySelector('.option-btn[aria-pressed="true"] strong')?.textContent;
const button = (text: string) => [...container.querySelectorAll<HTMLButtonElement>('button')].find(b => b.textContent?.trim() === text);
async function press(key: string, init: KeyboardEventInit = {}, target: EventTarget = document) {
  const event = new dom.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  await act(() => target.dispatchEvent(event as unknown as Event));
  return event;
}
async function click(text: string) {
  const target = button(text);
  expect(target).toBeDefined();
  await act(async () => { target!.click(); });
}

describe.each(screens)('%s navigation', screen => {
  test('arrows and lowercase/uppercase A and D navigate unanswered questions within bounds', async () => {
    await mount(screen);
    for (const key of ['ArrowLeft', 'a', 'A']) expect((await press(key)).defaultPrevented).toBe(false);
    expect(current()).toBe('Pregunta 1. Enunciat 1');
    await press('ArrowRight');
    expect(current()).toBe('Pregunta 2. Enunciat 2');
    await press('d');
    expect(current()).toBe('Pregunta 3. Enunciat 3');
    for (const key of ['ArrowRight', 'd', 'D']) expect((await press(key)).defaultPrevented).toBe(false);
    expect(current()).toBe('Pregunta 3. Enunciat 3');
    await press('ArrowLeft');
    expect(current()).toBe('Pregunta 2. Enunciat 2');
    await press('a');
    expect(current()).toBe('Pregunta 1. Enunciat 1');
    await press('D');
    expect(current()).toBe('Pregunta 2. Enunciat 2');
    await press('A');
    expect(current()).toBe('Pregunta 1. Enunciat 1');
    expect(saves).toHaveLength(0);
    expect(finishes).toBe(0);
  });

  test('mouse and keyboard restore answers on returning and never answer twice', async () => {
    await mount(screen);
    await press('1');
    expect(selected()).toBe('A.');
    await press('d');
    expect(selected()).toBeUndefined();
    await click('← Anterior');
    expect(selected()).toBe('A.');
    await press('2');
    expect(selected()).toBe('A.');
    await click('Següent →');
    await press('a');
    expect(selected()).toBe('A.');
    expect(saves).toHaveLength(1);
  });

  test('Jumper numbers remain mouse navigation and numeric keys only answer', async () => {
    await mount(screen);
    const jump = [...container.querySelectorAll<HTMLButtonElement>('.jumper-wrap button')].find(b => b.textContent === '2')!;
    jump.focus();
    await press('2', {}, jump);
    expect(current()).toBe('Pregunta 1. Enunciat 1');
    expect(selected()).toBe('B.');
    await act(() => jump.click());
    expect(current()).toBe('Pregunta 2. Enunciat 2');
    await press('a');
    expect(selected()).toBe('B.');
    expect(saves).toHaveLength(1);
  });
});

describe('navigation guards', () => {
  test.each(['ctrlKey', 'altKey', 'metaKey', 'shiftKey'])('%s prevents every answer and navigation shortcut', async modifier => {
    await mount('test');
    await press('d');
    for (const key of ['1', 'ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D']) {
      expect((await press(key, { [modifier]: true })).defaultPrevented).toBe(false);
    }
    expect(current()).toBe('Pregunta 2. Enunciat 2');
    expect(saves).toHaveLength(0);
  });

  test.each(['input', 'textarea', 'select', 'editable', 'editable-child'])('typing in %s ignores navigation and numbers', async kind => {
    await mount('test');
    await press('d');
    const editable = kind.startsWith('editable');
    const field = document.createElement(editable ? 'div' : kind);
    if (editable) field.setAttribute('contenteditable', 'true');
    const target = kind === 'editable-child' ? field.appendChild(document.createElement('span')) : field;
    container.append(field);
    for (const key of ['1', 'ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D']) {
      expect((await press(key, {}, target)).defaultPrevented).toBe(false);
    }
    expect(current()).toBe('Pregunta 2. Enunciat 2');
    expect(saves).toHaveLength(0);
  });

  test('Escape Tab repeats and composition are left alone', async () => {
    await mount('test');
    for (const key of ['Escape', 'Tab']) expect((await press(key)).defaultPrevented).toBe(false);
    expect((await press('d', { repeat: true })).defaultPrevented).toBe(false);
    expect((await press('d', { isComposing: true })).defaultPrevented).toBe(false);
    expect(current()).toBe('Pregunta 1. Enunciat 1');
  });
});

test('right/D on the last answered test question never finishes or opens results', async () => {
  await mount('test');
  for (let i = 0; i < 3; i++) { await press('1'); if (i < 2) await press('d'); }
  expect(button('Veure resultat')).toBeDefined();
  for (const key of ['ArrowRight', 'd', 'D']) expect((await press(key)).defaultPrevented).toBe(false);
  expect(current()).toBe('Pregunta 3. Enunciat 3');
  expect(finishes).toBe(0);
  expect(container.querySelector('[data-result]')).toBeNull();
  await click('Veure resultat');
  expect(finishes).toBe(1);
  expect(container.querySelector('[data-result]')).not.toBeNull();
});

test('Flash with feedback at end only navigates when Next is visible, never through Results', async () => {
  correctAt = 'at_end';
  await mount('test', true);
  for (let i = 1; i <= 3; i++) {
    expect((await press('d')).defaultPrevented).toBe(false);
    await press('1');
    for (const key of ['ArrowLeft', 'a', 'A']) expect((await press(key)).defaultPrevented).toBe(false);
    if (i < 3) {
      expect(button('Següent →')).toBeDefined();
      await press(i === 1 ? 'ArrowRight' : 'D');
      expect(current()).toBe(`Pregunta ${i + 1}. Enunciat ${i + 1}`);
    }
  }
  expect(button('Veure resultat')).toBeDefined();
  for (const key of ['ArrowRight', 'd', 'D']) expect((await press(key)).defaultPrevented).toBe(false);
  expect(finishes).toBe(0);
  await click('Veure resultat');
  expect(finishes).toBe(1);
});

test('Flash ignores navigation during the 800ms timer and advances exactly once', async () => {
  await mount('test', true);
  jest.useFakeTimers();
  await press('d');
  expect(current()).toBe('Pregunta 1. Enunciat 1');
  await press('1');
  for (const key of ['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D']) expect((await press(key)).defaultPrevented).toBe(false);
  await act(() => jest.advanceTimersByTime(799));
  expect(current()).toBe('Pregunta 1. Enunciat 1');
  await act(() => jest.advanceTimersByTime(1));
  expect(current()).toBe('Pregunta 2. Enunciat 2');
  await act(() => jest.advanceTimersByTime(1600));
  expect(current()).toBe('Pregunta 2. Enunciat 2');
  expect(saves).toHaveLength(1);
  expect(finishes).toBe(0);
});
