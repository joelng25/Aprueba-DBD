import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, spyOn, test } from 'bun:test';
import { act, StrictMode, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Window } from 'happy-dom';
import QuestionCard from '../src/components/QuestionCard';
import Jumper from '../src/components/Jumper';
import type { OptionLetter, Question } from '../src/types';

const dom = new Window();
const globals = {
  window: dom,
  document: dom.document,
  Element: dom.Element,
  HTMLElement: dom.HTMLElement,
  Node: dom.Node,
  IS_REACT_ACT_ENVIRONMENT: true,
};
const previous = new Map<string, PropertyDescriptor | undefined>();
const question: Question = {
  id: 'keyboard', number: 1, topicId: 't', text: 'Una pregunta',
  options: [{ letter: 'A', text: 'Alfa' }, { letter: 'B', text: 'Beta' }, { letter: 'C', text: 'Gamma' }],
  correctLetter: 'B', explicacion: null,
};
let root: Root;
let container: HTMLDivElement;
let random: ReturnType<typeof spyOn>;
let selections: OptionLetter[];
let jumps: number[];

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
  // Fisher-Yates yields B, C, A, so position 1 deliberately differs from A.
  random = spyOn(Math, 'random').mockReturnValue(0);
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  selections = [];
  jumps = [];
});

afterEach(async () => {
  await act(() => root.unmount());
  container.remove();
  random.mockRestore();
});

function Harness({ disabled = false, initial = null, current = question, flash = false }: {
  disabled?: boolean; initial?: OptionLetter | null; current?: Question; flash?: boolean;
}) {
  const [selected, setSelected] = useState(initial);
  return <>
    <QuestionCard question={current} selectedLetter={selected} disabled={disabled}
      showCorrectAnswer={!flash} hideExplanation={flash}
      onSelect={letter => { selections.push(letter); setSelected(letter); }} />
    <Jumper total={3} current={0} onJump={index => jumps.push(index)} />
  </>;
}

async function mount(props: Parameters<typeof Harness>[0] = {}) {
  await act(() => root.render(<StrictMode><Harness {...props} /></StrictMode>));
}

async function press(key: string, init: KeyboardEventInit = {}, target: EventTarget = document) {
  const event = new dom.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  await act(() => target.dispatchEvent(event as unknown as Event));
  return event;
}

const buttons = () => [...container.querySelectorAll<HTMLButtonElement>('.option-btn')];

describe('QuestionCard numeric shortcuts', () => {
  test.each([
    ['Cert', 'Fals'],
    ['Cert', 'False'],
    ['True', 'False'],
    [' false ', ' TRUE '],
  ])('preserves true/false option order for %s / %s and selects by position', async (first, second) => {
    const binary: Question = { ...question, options: [
      { letter: 'A', text: first }, { letter: 'B', text: second },
    ] };
    await mount({ current: binary });
    expect(buttons().map(button => button.querySelector('strong')!.textContent)).toEqual(['A.', 'B.']);
    await press('2');
    expect(selections).toEqual(['B']);
    expect(buttons()[1].dataset.state).toBe('correct');
    expect(buttons().map(button => button.querySelector('strong')!.textContent)).toEqual(['A.', 'B.']);
    expect(binary.options.map(option => option.text)).toEqual([first, second]);
  });

  test('keeps true/false order when feedback is deferred', async () => {
    await mount({ flash: true, current: { ...question, options: [
      { letter: 'A', text: 'Cert' }, { letter: 'B', text: 'False' },
    ] } });
    await press('1');
    expect(selections).toEqual(['A']);
    expect(buttons().map(button => button.querySelector('strong')!.textContent)).toEqual(['A.', 'B.']);
    expect(container.querySelector('[role="status"]')).toBeNull();
  });

  test('still shuffles other two-option questions', async () => {
    await mount({ current: { ...question, options: [
      { letter: 'A', text: 'Operational' }, { letter: 'B', text: 'Decisional' },
    ] } });
    expect(buttons().map(button => button.querySelector('strong')!.textContent)).toEqual(['B.', 'A.']);
    await press('1');
    expect(selections).toEqual(['B']);
  });

  test('1 selects the first visible shuffled option and keeps letters and shortcut labels', async () => {
    await mount();
    expect(buttons().map(button => button.querySelector('strong')!.textContent)).toEqual(['B.', 'C.', 'A.']);
    expect(buttons().map(button => button.querySelector('kbd')!.textContent)).toEqual(['1', '2', '3']);
    expect(buttons().map(button => button.getAttribute('aria-keyshortcuts'))).toEqual(['1', '2', '3']);
    expect((await press('1', { code: 'Digit1' })).defaultPrevented).toBe(true);
    expect(selections).toEqual(['B']);
    expect(buttons()[0].getAttribute('aria-pressed')).toBe('true');
  });

  test('the numeric keypad uses visible positions too, including flash without feedback', async () => {
    await mount({ flash: true });
    await press('2', { code: 'Numpad2', location: 3 });
    expect(selections).toEqual(['C']);
    expect(container.querySelector('[role="status"]')).toBeNull();
    expect(buttons()[1].dataset.state).toBe('selected');
  });

  test('out of range and unrelated keys are not captured', async () => {
    await mount();
    for (const key of ['0', '4', '9', 'a', 'Escape', 'Tab', 'Enter', 'ArrowDown']) {
      expect((await press(key)).defaultPrevented).toBe(false);
    }
    expect(selections).toEqual([]);
    expect(jumps).toEqual([]);
  });

  test('after answering, further keys cannot change the response', async () => {
    await mount();
    await press('1');
    expect((await press('2')).defaultPrevented).toBe(false);
    await press('3');
    expect(selections).toEqual(['B']);
    expect(buttons()[0].getAttribute('aria-pressed')).toBe('true');
  });

  test('an already answered card ignores keys even when disabled is false', async () => {
    await mount({ initial: 'A' });
    expect((await press('1')).defaultPrevented).toBe(false);
    expect(selections).toEqual([]);
  });

  test('disabled unanswered cards ignore keys', async () => {
    await mount({ disabled: true });
    expect((await press('1')).defaultPrevented).toBe(false);
    expect(selections).toEqual([]);
  });

  test.each(['ctrlKey', 'altKey', 'metaKey', 'shiftKey'])('%s combinations are not captured', async modifier => {
    await mount();
    expect((await press('1', { [modifier]: true })).defaultPrevented).toBe(false);
    expect(selections).toEqual([]);
  });

  test.each(['input', 'textarea', 'select', 'editable', 'editable-child', 'plaintext-only'])('typing in %s does not answer', async kind => {
    await mount();
    const editable = kind.startsWith('editable') || kind === 'plaintext-only';
    const field = document.createElement(editable ? 'div' : kind);
    if (editable) field.setAttribute('contenteditable', kind === 'plaintext-only' ? 'plaintext-only' : 'true');
    const target = kind === 'editable-child' ? field.appendChild(document.createElement('span')) : field;
    container.append(field);
    expect((await press('1', {}, target)).defaultPrevented).toBe(false);
    expect(selections).toEqual([]);
  });

  test('repeated, composing and already handled keys are ignored', async () => {
    await mount();
    expect((await press('1', { repeat: true })).defaultPrevented).toBe(false);
    expect((await press('1', { isComposing: true })).defaultPrevented).toBe(false);
    const handled = new dom.KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true });
    handled.preventDefault();
    await act(() => document.dispatchEvent(handled as unknown as Event));
    expect(selections).toEqual([]);
  });

  test('a number answers while a Jumper button is focused without jumping', async () => {
    await mount();
    const jump = container.querySelector<HTMLButtonElement>('.jumper-wrap button')!;
    jump.focus();
    await press('1', {}, jump);
    expect(selections).toEqual(['B']);
    expect(jumps).toEqual([]);
  });

  test('click and keyboard both select through onSelect', async () => {
    await mount();
    await act(() => buttons()[0].click());
    await press('2');
    expect(selections).toEqual(['B']);
  });

  test('all seven supported option positions work', async () => {
    const seven = { ...question, options: 'ABCDEFG'.split('').map(letter => ({ letter: letter as OptionLetter, text: letter })) };
    for (let index = 0; index < 7; index++) {
      await act(() => root.render(<QuestionCard question={seven} selectedLetter={null}
        onSelect={letter => selections.push(letter)} />));
      const expected = buttons()[index].querySelector('strong')!.textContent!.slice(0, 1);
      await press(String(index + 1));
      expect(selections.at(-1)).toBe(expected);
    }
    expect(selections).toHaveLength(7);
  });

  test('changing question refreshes shortcuts and unmounting removes the listener', async () => {
    await mount();
    const next = { ...question, id: 'next', options: [question.options[2], question.options[0]] };
    await mount({ current: next });
    await press('1');
    expect(selections).toEqual(['A']);
    await act(() => root.unmount());
    expect((await press('1')).defaultPrevented).toBe(false);
    expect(selections).toEqual(['A']);
    root = createRoot(container);
  });
});
