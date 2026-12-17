import React, { useEffect, useRef } from 'react';

export type OptionNavigationLayout = 'grid-2x2' | 'list';

export interface OptionNavigationConfig {
  count: number; // options.length (supports 2, 3, 4, 5...)
  layout: OptionNavigationLayout; // 'grid-2x2' or 'list'
  focusedIndex: number | null;
  onFocusChange: (nextIndex: number) => void;
  locked?: boolean; // true once question is graded/locked -> arrow keys stop moving option focus
}

export interface StudyShortcutHandlers {
  enabled?: boolean;
  onEnter?: () => void;
  onSpace?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSelectOption?: (index: number) => void; // '1'..'4' or 'A'..'D' -> 0..3
  onReplayAudio?: () => void; // 'r' / 'R'
  onHint?: () => void; // 'h' / 'H' (or Alt+H when inside editable input)
  allowEnterInInputs?: boolean; // default true
  optionNavigation?: OptionNavigationConfig;
}

export type OptionArrowDirection = 'up' | 'down' | 'left' | 'right';

/**
 * Computes the next focused option index for 4-arrow navigation.
 * - 'grid-2x2': 2 columns; Left/Right wrap inside a row (A<->B, C<->D), Up/Down wrap inside a column (A<->C, B<->D).
 * - 'list': 1 column; Up/Left = previous, Down/Right = next (both wrap).
 */
export function computeNextOptionIndex(
  current: number | null,
  dir: OptionArrowDirection,
  count: number,
  layout: OptionNavigationLayout
): number {
  if (count <= 0) return 0;

  if (current === null || current < 0 || current >= count) {
    return dir === 'down' || dir === 'right' ? 0 : count - 1;
  }

  if (layout === 'list' || count <= 1) {
    if (dir === 'up' || dir === 'left') return (current - 1 + count) % count;
    return (current + 1) % count;
  }

  // grid-2x2 (2 columns)
  const cols = 2;
  const rows = Math.ceil(count / cols);
  const row = Math.floor(current / cols);
  const col = current % cols;

  if (dir === 'left' || dir === 'right') {
    const rowStart = row * cols;
    const rowLen = Math.min(cols, count - rowStart);
    if (rowLen <= 1) return current;
    const nextCol = dir === 'right' ? (col + 1) % rowLen : (col - 1 + rowLen) % rowLen;
    return rowStart + nextCol;
  }

  // up / down within same column
  const colIndices: number[] = [];
  for (let r = 0; r < rows; r += 1) {
    const idx = r * cols + col;
    if (idx < count) colIndices.push(idx);
  }
  if (colIndices.length <= 1) return current;
  const posInCol = colIndices.indexOf(current);
  const nextPos =
    dir === 'down'
      ? (posInCol + 1) % colIndices.length
      : (posInCol - 1 + colIndices.length) % colIndices.length;
  return colIndices[nextPos];
}

const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);

function isBlockedContainer(el: HTMLElement | null): boolean {
  if (!el) return false;
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true;
  if (el.isContentEditable) return true;
  if (el.closest('[contenteditable="true"]')) return true;
  if (el.closest('[data-ai-tutor-drawer="true"]')) return true;
  if (el.closest('[data-ignore-shortcuts="true"]')) return true;
  return false;
}

function isEditableTextInput(el: HTMLElement | null): el is HTMLInputElement {
  if (!el || el.tagName !== 'INPUT') return false;
  const input = el as HTMLInputElement;
  if (input.readOnly || input.disabled) return false;
  const type = (input.type || 'text').toLowerCase();
  return !NON_TEXT_INPUT_TYPES.has(type);
}

const DIGIT_CODES: Record<string, number> = {
  Digit1: 0,
  Digit2: 1,
  Digit3: 2,
  Digit4: 3,
  Numpad1: 0,
  Numpad2: 1,
  Numpad3: 2,
  Numpad4: 3,
};

const LETTER_CODES: Record<string, number> = {
  KeyA: 0,
  KeyB: 1,
  KeyC: 2,
  KeyD: 3,
};

const ARROW_KEY_TO_DIR: Record<string, OptionArrowDirection> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

export function useStudyShortcuts(handlers: StudyShortcutHandlers): void {
  const handlersRef = useRef<StudyShortcutHandlers>(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const current = handlersRef.current;
      if (current.enabled === false) return;
      if (e.ctrlKey || e.metaKey) return;

      const activeEl = document.activeElement as HTMLElement | null;
      const targetEl = e.target as HTMLElement | null;

      if (isBlockedContainer(activeEl) || isBlockedContainer(targetEl)) {
        return;
      }

      const editableInput = isEditableTextInput(activeEl)
        ? activeEl
        : isEditableTextInput(targetEl)
        ? targetEl
        : null;

      if (editableInput) {
        if (e.key === 'Enter' && current.allowEnterInInputs !== false && current.onEnter) {
          e.preventDefault();
          current.onEnter();
          return;
        }
        if (
          e.altKey &&
          (e.key === 'h' || e.key === 'H' || e.code === 'KeyH') &&
          current.onHint
        ) {
          e.preventDefault();
          current.onHint();
          return;
        }
        if (
          e.altKey &&
          (e.key === 'r' || e.key === 'R' || e.code === 'KeyR') &&
          current.onReplayAudio
        ) {
          e.preventDefault();
          current.onReplayAudio();
          return;
        }
        return;
      }

      // Non-editable / unfocused mode
      if (e.key === 'Enter' && !e.altKey) {
        if (current.onEnter) {
          e.preventDefault();
          current.onEnter();
        }
        return;
      }

      if ((e.key === ' ' || e.code === 'Space') && !e.altKey) {
        if (current.onSpace) {
          e.preventDefault();
          current.onSpace();
        }
        return;
      }

      // 4-arrow option focus navigation (when provided and not locked)
      const arrowDir = ARROW_KEY_TO_DIR[e.key];
      if (arrowDir && !e.altKey) {
        const nav = current.optionNavigation;
        if (nav && !nav.locked && nav.count > 0) {
          e.preventDefault();
          nav.onFocusChange(
            computeNextOptionIndex(nav.focusedIndex, arrowDir, nav.count, nav.layout)
          );
          return;
        }
        if (arrowDir === 'left' && current.onPrev) {
          e.preventDefault();
          current.onPrev();
          return;
        }
        if (arrowDir === 'right' && current.onNext) {
          e.preventDefault();
          current.onNext();
          return;
        }
        return;
      }

      // Option selection by digits (1-4) and letters (A-D) using e.code (IME-safe: Unikey/EVKey)
      if (!e.altKey && current.onSelectOption) {
        const digitIdx = DIGIT_CODES[e.code];
        if (digitIdx !== undefined && !e.shiftKey) {
          e.preventDefault();
          current.onSelectOption(digitIdx);
          return;
        }
        if (!e.shiftKey && ['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          current.onSelectOption(Number(e.key) - 1);
          return;
        }
        const letterIdx = LETTER_CODES[e.code];
        if (letterIdx !== undefined) {
          e.preventDefault();
          current.onSelectOption(letterIdx);
          return;
        }
      }

      if (e.key === 'r' || e.key === 'R' || e.code === 'KeyR') {
        if (current.onReplayAudio) {
          e.preventDefault();
          current.onReplayAudio();
        }
        return;
      }

      if (e.key === 'h' || e.key === 'H' || e.code === 'KeyH') {
        if (current.onHint) {
          e.preventDefault();
          current.onHint();
        }
        return;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);
}

export function ShortcutHintBar({
  items,
  className = '',
}: {
  items: string[];
  className?: string;
}): React.JSX.Element {
  const children: React.ReactNode[] = [];
  items.forEach((item, idx) => {
    if (idx > 0) {
      children.push(
        React.createElement(
          'span',
          { key: `sep-${idx}`, className: 'text-slate-300', 'aria-hidden': 'true' },
          '•'
        )
      );
    }
    children.push(React.createElement('span', { key: `hint-${idx}` }, item));
  });

  return React.createElement(
    'div',
    {
      className: `hidden md:flex items-center justify-center flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-400 select-none ${className}`.trim(),
    },
    ...children
  );
}
