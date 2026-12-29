/**
 * Componente de pregunta (Tarea 1.3): enunciado, opciones, corrección al momento, explicación.
 */

import ExplanationBlock from "./ExplanationBlock";
import type { Question, QuestionOption, OptionLetter } from "../types";
import { useEffect, useMemo } from "react";

interface QuestionCardProps {
  question: Question;
  selectedLetter: OptionLetter | null;
  onSelect: (letter: OptionLetter) => void;
  /** Only supplied when the corresponding navigation button is available. */
  onPrevious?: () => void;
  onNext?: () => void;
  disabled?: boolean;
  /** Si false (modo "al final"), no se muestra la correcta ni la explicación hasta el final del test. */
  showCorrectAnswer?: boolean;
  hideExplanation?: boolean;
}

function getOptionState(
  letter: OptionLetter,
  selectedLetter: OptionLetter | null,
  correctLetter: OptionLetter,
  showFeedback: boolean
): "correct" | "wrong" | "selected" | undefined {
  if (!showFeedback) return selectedLetter === letter ? "selected" : undefined;
  if (letter === correctLetter) return "correct";
  if (selectedLetter === letter) return "wrong";
  return undefined;
}

function isTrueFalseOptions(options: QuestionOption[]): boolean {
  if (options.length !== 2) return false;
  const texts = options.map(option => option.text.trim().toLowerCase());
  return texts.some(text => /^(cert|true|vertader|verdader|verdadero)$/.test(text)) &&
    texts.some(text => /^(fals|false|falso)$/.test(text));
}

function shuffleOptions<T>(options: T[]): T[] {
  const shuffled = [...options];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function QuestionCard({
  question,
  selectedLetter,
  onSelect,
  onPrevious,
  onNext,
  disabled = false,
  showCorrectAnswer = true,
  hideExplanation = false,
}: QuestionCardProps) {
  const answered = selectedLetter !== null;
  const showFeedback = showCorrectAnswer && answered;
  const options = useMemo(
    () => isTrueFalseOptions(question.options) ? question.options : shuffleOptions(question.options),
    [question.id, question.options]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing ||
          event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (target instanceof Element &&
          target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
      const key = event.key.toLowerCase();
      const navigate = key === "arrowleft" || key === "a" ? onPrevious
        : key === "arrowright" || key === "d" ? onNext : undefined;
      if (navigate) {
        event.preventDefault();
        navigate();
        return;
      }
      if (answered || disabled) return;
      if (!/^[1-9]$/.test(event.key)) return;
      const option = options[Number(event.key) - 1];
      if (!option) return;
      event.preventDefault();
      onSelect(option.letter);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [answered, disabled, options, onSelect, onPrevious, onNext]);

  return (
    <div className="question-card">
      <p className="question-card__text">
        Pregunta {question.number}. {question.text}
      </p>
      <ul className="options-list">
        {options.map((opt, index) => {
          const state = getOptionState(opt.letter, selectedLetter, question.correctLetter, showFeedback);
          const isCorrect = state === "correct";
          const showWrong = state === "wrong";
          return (
            <li key={opt.letter}>
              <button
                type="button"
                className="option-btn"
                data-state={state ?? undefined}
                onClick={() => !disabled && onSelect(opt.letter)}
                disabled={disabled}
                aria-pressed={selectedLetter === opt.letter}
                aria-keyshortcuts={String(index + 1)}
              >
                <kbd className="option-key">{index + 1}</kbd>{" "}
                <strong>{opt.letter}.</strong> {opt.text}
                {isCorrect && " ✓"}
                {showWrong && " ✗"}
              </button>
            </li>
          );
        })}
      </ul>
      {showFeedback && (
        <p role="status">
          {selectedLetter === question.correctLetter ? "Resposta correcta." : `Resposta incorrecta. La correcta és ${question.correctLetter}.`}
        </p>
      )}
      {showFeedback && question.explicacion && !hideExplanation && (
        <ExplanationBlock text={question.explicacion} />
      )}
    </div>
  );
}
