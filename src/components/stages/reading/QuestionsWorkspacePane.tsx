import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  LocateFixed,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  isBlankAnswerCorrect,
  READING_MODE_META,
  type ReadingMcqQuestion,
  type ReadingModeId,
  type ReadingPassage,
  type ReadingTfngQuestion,
  type ReadingVocabQuestion,
  type SummaryBlankItem,
  type TfngValue,
} from '../../../data/readingData';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import type { SavedWord } from '../../../types/app';

export interface PassageAttemptState {
  mcqAnswers: Record<string, number>;
  summaryAnswers: Record<string, string>;
  tfngAnswers: Record<string, TfngValue>;
  vocabAnswers: Record<string, number>;
  submittedModes: Partial<
    Record<ReadingModeId, { correct: number; total: number; xpEarned?: number }>
  >;
}

export function createEmptyAttemptState(): PassageAttemptState {
  return {
    mcqAnswers: {},
    summaryAnswers: {},
    tfngAnswers: {},
    vocabAnswers: {},
    submittedModes: {},
  };
}

interface QuestionsWorkspacePaneProps {
  passage: ReadingPassage;
  activeMode: ReadingModeId;
  onChangeMode: (mode: ReadingModeId) => void;
  attempt: PassageAttemptState;
  onSelectMcq: (questionId: string, optionIndex: number) => void;
  onChangeBlank: (blankId: string, value: string) => void;
  onSelectTfng: (questionId: string, value: TfngValue) => void;
  onSelectVocab: (questionId: string, optionIndex: number) => void;
  onSubmitMode: (mode: ReadingModeId) => void;
  onResetMode: (mode: ReadingModeId) => void;
  onLocateEvidence: (paragraphRef: string, quote?: string, label?: string) => void;
  onAskAi: (prompt: string, contextText?: string) => void;
  savedWords: SavedWord[];
  onSaveWord: (word: Omit<SavedWord, 'id' | 'addedAt'>) => void;
}

const MODE_ORDER: ReadingModeId[] = ['mcq', 'summary', 'tfng', 'vocab'];
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const TFNG_OPTIONS: TfngValue[] = ['TRUE', 'FALSE', 'NOT GIVEN'];

export function QuestionsWorkspacePane({
  passage,
  activeMode,
  onChangeMode,
  attempt,
  onSelectMcq,
  onChangeBlank,
  onSelectTfng,
  onSelectVocab,
  onSubmitMode,
  onResetMode,
  onLocateEvidence,
  onAskAi,
  savedWords,
  onSaveWord,
}: QuestionsWorkspacePaneProps) {
  const [showWordBank, setShowWordBank] = useState(false);
  const [focusedBlankId, setFocusedBlankId] = useState<string | null>(null);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number | null>(null);

  const questionCardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const blankInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const isSubmitted = Boolean(attempt.submittedModes[activeMode]);
  const submittedScore = attempt.submittedModes[activeMode];

  const modeCounts = useMemo(() => {
    return {
      mcq: {
        answered: passage.mcqQuestions.filter((q) => attempt.mcqAnswers[q.id] !== undefined).length,
        total: passage.mcqQuestions.length,
      },
      summary: {
        answered: passage.summaryTask.blanks.filter(
          (b) => (attempt.summaryAnswers[b.blankId] || '').trim().length > 0
        ).length,
        total: passage.summaryTask.blanks.length,
      },
      tfng: {
        answered: passage.tfngQuestions.filter((q) => attempt.tfngAnswers[q.id] !== undefined)
          .length,
        total: passage.tfngQuestions.length,
      },
      vocab: {
        answered: passage.vocabQuestions.filter((q) => attempt.vocabAnswers[q.id] !== undefined)
          .length,
        total: passage.vocabQuestions.length,
      },
    };
  }, [attempt, passage]);

  const currentCounts = modeCounts[activeMode];

  // Reset active question & option focus pointers when switching passage or mode
  useEffect(() => {
    setActiveQuestionIdx(0);
    setFocusedOptionIndex(null);
    if (activeMode === 'summary') {
      const firstBlank = passage.summaryTask.blanks[0]?.blankId || null;
      setFocusedBlankId(firstBlank);
      if (firstBlank && !attempt.submittedModes.summary) {
        window.requestAnimationFrame(() => {
          blankInputRefs.current[firstBlank]?.focus({ preventScroll: true });
        });
      }
    } else {
      setFocusedBlankId(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passage.id, activeMode]);

  // Reset option focus when switching active question or submitting
  useEffect(() => {
    setFocusedOptionIndex(null);
  }, [activeQuestionIdx, isSubmitted]);

  const blankById = useMemo(() => {
    const map = new Map<string, SummaryBlankItem>();
    for (const b of passage.summaryTask.blanks) {
      map.set(b.blankId, b);
    }
    return map;
  }, [passage.summaryTask.blanks]);

  const getParagraphContext = (paraRef: string): string => {
    const found = passage.paragraphs.find((p) => p.id === paraRef);
    return found
      ? `[Paragraph ${found.id}] ${found.text}`
      : passage.paragraphs.map((p) => `[${p.id}] ${p.text}`).join('\n');
  };

  const nextMode = useMemo(() => {
    const idx = MODE_ORDER.indexOf(activeMode);
    return MODE_ORDER[(idx + 1) % MODE_ORDER.length];
  }, [activeMode]);

  const focusQuestionAtIndex = useCallback(
    (rawIdx: number) => {
      const total = currentCounts.total;
      if (total <= 0) return;
      const clamped = Math.max(0, Math.min(total - 1, rawIdx));
      setActiveQuestionIdx(clamped);

      if (activeMode === 'summary') {
        const targetBlank = passage.summaryTask.blanks[clamped];
        if (targetBlank) {
          setFocusedBlankId(targetBlank.blankId);
          const inputEl = blankInputRefs.current[targetBlank.blankId];
          if (inputEl) {
            if (!isSubmitted) {
              inputEl.focus({ preventScroll: true });
            }
            inputEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      } else {
        questionCardRefs.current[clamped]?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    },
    [activeMode, currentCounts.total, isSubmitted, passage.summaryTask.blanks]
  );

  const currentOptionCount = useMemo(() => {
    if (activeMode === 'mcq') {
      return passage.mcqQuestions[activeQuestionIdx]?.options.length ?? 0;
    }
    if (activeMode === 'tfng') {
      return passage.tfngQuestions[activeQuestionIdx] ? TFNG_OPTIONS.length : 0;
    }
    if (activeMode === 'vocab') {
      return passage.vocabQuestions[activeQuestionIdx]?.options.length ?? 0;
    }
    return 0;
  }, [activeMode, activeQuestionIdx, passage.mcqQuestions, passage.tfngQuestions, passage.vocabQuestions]);

  const getSelectedOptionIndexForActive = useCallback((): number | undefined => {
    if (activeMode === 'mcq') {
      const q = passage.mcqQuestions[activeQuestionIdx];
      return q ? attempt.mcqAnswers[q.id] : undefined;
    }
    if (activeMode === 'tfng') {
      const q = passage.tfngQuestions[activeQuestionIdx];
      if (!q) return undefined;
      const val = attempt.tfngAnswers[q.id];
      return val !== undefined ? TFNG_OPTIONS.indexOf(val) : undefined;
    }
    if (activeMode === 'vocab') {
      const q = passage.vocabQuestions[activeQuestionIdx];
      return q ? attempt.vocabAnswers[q.id] : undefined;
    }
    return undefined;
  }, [activeMode, activeQuestionIdx, attempt.mcqAnswers, attempt.tfngAnswers, attempt.vocabAnswers, passage.mcqQuestions, passage.tfngQuestions, passage.vocabQuestions]);

  const selectOptionForActive = useCallback(
    (optIdx: number) => {
      if (isSubmitted || activeMode === 'summary') return;
      if (optIdx < 0 || optIdx >= currentOptionCount) return;

      setFocusedOptionIndex(optIdx);
      if (activeMode === 'mcq') {
        const q = passage.mcqQuestions[activeQuestionIdx];
        if (q) onSelectMcq(q.id, optIdx);
      } else if (activeMode === 'tfng') {
        const q = passage.tfngQuestions[activeQuestionIdx];
        if (q) onSelectTfng(q.id, TFNG_OPTIONS[optIdx]);
      } else if (activeMode === 'vocab') {
        const q = passage.vocabQuestions[activeQuestionIdx];
        if (q) onSelectVocab(q.id, optIdx);
      }
    },
    [
      activeMode,
      activeQuestionIdx,
      currentOptionCount,
      isSubmitted,
      onSelectMcq,
      onSelectTfng,
      onSelectVocab,
      passage.mcqQuestions,
      passage.tfngQuestions,
      passage.vocabQuestions,
    ]
  );

  // Global keyboard shortcuts (4-arrow list focus, A–D / 1–4, Space/Enter confirm & advance, H / Alt+H)
  useStudyShortcuts({
    enabled: true,
    optionNavigation: {
      count: currentOptionCount,
      layout: 'list',
      focusedIndex: focusedOptionIndex,
      onFocusChange: setFocusedOptionIndex,
      locked: isSubmitted || activeMode === 'summary',
    },
    onPrev: () => focusQuestionAtIndex(activeQuestionIdx - 1),
    onNext: () => focusQuestionAtIndex(activeQuestionIdx + 1),
    onSelectOption: (optIdx: number) => {
      selectOptionForActive(optIdx);
    },
    onSpace: () => {
      if (isSubmitted || activeMode === 'summary') return;
      if (focusedOptionIndex !== null && focusedOptionIndex < currentOptionCount) {
        selectOptionForActive(focusedOptionIndex);
      }
    },
    onEnter: () => {
      if (isSubmitted) {
        onChangeMode(nextMode);
        return;
      }

      if (activeMode === 'summary') {
        const blanks = passage.summaryTask.blanks;
        const currIdx = focusedBlankId
          ? Math.max(
              0,
              blanks.findIndex((b) => b.blankId === focusedBlankId)
            )
          : activeQuestionIdx;

        if (currIdx < blanks.length - 1) {
          focusQuestionAtIndex(currIdx + 1);
          return;
        }
        if (currentCounts.answered > 0) {
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
          onSubmitMode('summary');
        }
        return;
      }

      const selectedIdx = getSelectedOptionIndexForActive();
      if (
        focusedOptionIndex !== null &&
        focusedOptionIndex < currentOptionCount &&
        focusedOptionIndex !== selectedIdx
      ) {
        selectOptionForActive(focusedOptionIndex);
        return;
      }

      if (activeQuestionIdx < currentCounts.total - 1) {
        focusQuestionAtIndex(activeQuestionIdx + 1);
        setFocusedOptionIndex(null);
        return;
      }

      if (currentCounts.answered > 0) {
        onSubmitMode(activeMode);
        setFocusedOptionIndex(null);
      }
    },
    onHint: () => {
      if (activeMode === 'summary') {
        setShowWordBank((v) => !v);
        return;
      }
      if (activeMode === 'mcq') {
        const q = passage.mcqQuestions[activeQuestionIdx];
        if (q) {
          onLocateEvidence(
            q.paragraphRef,
            isSubmitted ? q.evidenceQuote : undefined,
            `Q${activeQuestionIdx + 1} • Đoạn [${q.paragraphRef}]`
          );
        }
      } else if (activeMode === 'tfng') {
        const q = passage.tfngQuestions[activeQuestionIdx];
        if (q) {
          onLocateEvidence(
            q.paragraphRef,
            isSubmitted ? q.evidenceQuote : undefined,
            `T/F/NG ${activeQuestionIdx + 1} • Đoạn [${q.paragraphRef}]`
          );
        }
      } else if (activeMode === 'vocab') {
        const q = passage.vocabQuestions[activeQuestionIdx];
        if (q) {
          onLocateEvidence(
            q.paragraphRef,
            q.contextExcerpt,
            `Từ "${q.targetWord}" • Đoạn [${q.paragraphRef}]`
          );
        }
      }
    },
  });

  // When submitted (review mode), allow ArrowUp / ArrowDown to step through questions
  useEffect(() => {
    if (!isSubmitted) return;
    const onArrowUpDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;

      const el = (document.activeElement || e.target) as HTMLElement | null;
      if (el) {
        if (
          el.tagName === 'INPUT' ||
          el.tagName === 'TEXTAREA' ||
          el.tagName === 'SELECT' ||
          el.isContentEditable ||
          el.closest('[contenteditable="true"]') ||
          el.closest('[data-ai-tutor-drawer="true"]') ||
          el.closest('[data-ignore-shortcuts="true"]')
        ) {
          return;
        }
      }

      e.preventDefault();
      if (e.key === 'ArrowUp') {
        focusQuestionAtIndex(activeQuestionIdx - 1);
      } else {
        focusQuestionAtIndex(activeQuestionIdx + 1);
      }
    };

    window.addEventListener('keydown', onArrowUpDown);
    return () => window.removeEventListener('keydown', onArrowUpDown);
  }, [activeQuestionIdx, focusQuestionAtIndex, isSubmitted]);

  const handleInsertWordChip = (word: string) => {
    if (isSubmitted) return;
    let targetId = focusedBlankId;
    if (!targetId || !blankById.has(targetId)) {
      const firstEmpty = passage.summaryTask.blanks.find(
        (b) => !(attempt.summaryAnswers[b.blankId] || '').trim()
      );
      targetId = firstEmpty ? firstEmpty.blankId : passage.summaryTask.blanks[0]?.blankId || null;
    }
    if (!targetId) return;
    onChangeBlank(targetId, word);

    const nextEmptyIdx = passage.summaryTask.blanks.findIndex(
      (b) => b.blankId !== targetId && !(attempt.summaryAnswers[b.blankId] || '').trim()
    );
    if (nextEmptyIdx >= 0) {
      const nextId = passage.summaryTask.blanks[nextEmptyIdx].blankId;
      setFocusedBlankId(nextId);
      setActiveQuestionIdx(nextEmptyIdx);
      blankInputRefs.current[nextId]?.focus({ preventScroll: true });
    }
  };

  const shortcutItems = useMemo(() => {
    if (isSubmitted) {
      return ['↑↓ / ←→ Xem lại từng câu', '[H] Soi dẫn chứng đoạn', '[Enter] Sang chế độ tiếp'];
    }
    if (activeMode === 'summary') {
      return ['[Enter] Sang ô tiếp / Nộp bài', '[Alt+H] Bật/tắt Word Bank'];
    }
    return [
      '[↑↓←→] Di chuyển',
      '[A–D / 1–4] Chọn',
      '[Enter] Xác nhận / Tiếp theo',
      '[H] Định vị đoạn',
    ];
  }, [activeMode, isSubmitted]);

  const renderTemplateWithBlanks = (templateText: string) => {
    const parts = templateText.split(/(\{\d+\})/g);
    return parts.map((part, idx) => {
      const match = /^\{(\d+)\}$/.exec(part);
      if (!match) {
        return <React.Fragment key={`txt-${idx}`}>{part}</React.Fragment>;
      }
      const blankId = match[1];
      const blank = blankById.get(blankId);
      if (!blank) return null;

      const blankIndex = passage.summaryTask.blanks.findIndex((b) => b.blankId === blankId);
      const userVal = attempt.summaryAnswers[blankId] || '';
      const correct = isSubmitted ? isBlankAnswerCorrect(userVal, blank) : false;
      const isFocused = focusedBlankId === blankId;

      return (
        <span
          key={`blank-${blankId}`}
          className="inline-flex items-center gap-1 mx-1 my-0.5 align-baseline"
        >
          <span className="inline-flex items-center justify-center rounded-md bg-emerald-100 px-1.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
            ({blankId})
          </span>
          <input
            ref={(el) => {
              blankInputRefs.current[blankId] = el;
            }}
            type="text"
            value={userVal}
            disabled={isSubmitted}
            onFocus={() => {
              setFocusedBlankId(blankId);
              if (blankIndex >= 0) setActiveQuestionIdx(blankIndex);
            }}
            onChange={(e) => onChangeBlank(blankId, e.target.value)}
            placeholder="Điền từ..."
            aria-label={`Chỗ trống ${blankId}`}
            className={`w-36 sm:w-42 rounded-xl border px-2.5 py-1 text-xs sm:text-sm font-bold transition-all outline-none ${
              isSubmitted
                ? correct
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                  : 'border-rose-400 bg-rose-50 text-rose-800 line-through'
                : isFocused
                ? 'border-[#FB923C] bg-white ring-2 ring-[#FED7AA] text-slate-900'
                : 'border-slate-300 bg-white hover:border-emerald-400 text-slate-900'
            }`}
          />
          {isSubmitted && !correct && (
            <span className="inline-flex items-center rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-extrabold text-white">
              {blank.displayAnswer}
            </span>
          )}
        </span>
      );
    });
  };

  return (
    <section className="flex flex-col rounded-2xl bg-white border border-emerald-200/90 shadow-md shadow-emerald-950/5 overflow-hidden h-[calc(100dvh-172px)] min-h-[420px] lg:h-[calc(100vh-146px)] lg:min-h-[440px]">
      {/* Compact Top 4-Mode Filter Tabs */}
      <div className="border-b border-emerald-100 bg-gradient-to-r from-white via-emerald-50/50 to-white px-3 py-2">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="tablist">
          {MODE_ORDER.map((modeId) => {
            const meta = READING_MODE_META[modeId];
            const counts = modeCounts[modeId];
            const sub = attempt.submittedModes[modeId];
            const isActive = activeMode === modeId;

            return (
              <button
                key={modeId}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeMode(modeId)}
                className={`flex flex-col items-start rounded-xl px-2.5 py-1.5 text-left border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                    : sub
                    ? 'bg-emerald-50/80 text-emerald-900 border-emerald-200 hover:border-emerald-400'
                    : 'bg-slate-50/80 text-slate-700 border-slate-200/90 hover:bg-emerald-50/40 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between w-full gap-1">
                  <span className="text-[11px] sm:text-xs font-extrabold truncate">
                    {meta.shortLabel}
                  </span>
                  {sub ? (
                    <span
                      className={`rounded-full px-1.5 text-[10px] font-extrabold shrink-0 ${
                        isActive ? 'bg-white/20 text-white' : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {sub.correct}/{sub.total}
                    </span>
                  ) : (
                    <span
                      className={`text-[10px] font-bold shrink-0 ${
                        isActive ? 'text-emerald-100' : 'text-slate-400'
                      }`}
                    >
                      {counts.answered}/{counts.total}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Questions Area */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3.5 sm:px-4 sm:py-4 space-y-3.5 bg-slate-50/40">
        {/* MODE 1: READING COMPREHENSION MCQ */}
        {activeMode === 'mcq' &&
          passage.mcqQuestions.map((q: ReadingMcqQuestion, qIdx: number) => {
            const selectedIdx = attempt.mcqAnswers[q.id];
            const isCorrect = isSubmitted && selectedIdx === q.correctIndex;
            const isWrong = isSubmitted && selectedIdx !== q.correctIndex;
            const isActiveCard = activeQuestionIdx === qIdx;

            return (
              <div
                key={q.id}
                ref={(el) => {
                  questionCardRefs.current[qIdx] = el;
                }}
                onClick={() => setActiveQuestionIdx(qIdx)}
                className={`rounded-2xl bg-white p-3.5 sm:p-4 border transition-all ${
                  isSubmitted
                    ? isCorrect
                      ? 'border-emerald-300 ring-1 ring-emerald-200'
                      : 'border-rose-300 ring-1 ring-rose-100'
                    : isActiveCard
                    ? 'border-[#FB923C] ring-2 ring-[#FED7AA] shadow-2xs'
                    : 'border-slate-200/90 hover:border-emerald-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center justify-center rounded-lg px-2 py-0.5 text-xs font-extrabold text-white ${
                        !isSubmitted && isActiveCard ? 'bg-[#FB923C]' : 'bg-emerald-600'
                      }`}
                    >
                      Q{qIdx + 1}
                    </span>
                    {q.tag && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                        {q.tag}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveQuestionIdx(qIdx);
                        onLocateEvidence(
                          q.paragraphRef,
                          isSubmitted ? q.evidenceQuote : undefined,
                          `Q${qIdx + 1} • Đoạn [${q.paragraphRef}]`
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 text-[11px] font-bold text-emerald-700 transition-colors cursor-pointer"
                    >
                      <LocateFixed className="w-3 h-3" />
                      <span>Đoạn [{q.paragraphRef}]</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveQuestionIdx(qIdx);
                        onAskAi(
                          `Giải thích chi tiết câu hỏi đọc hiểu: "${q.prompt}" (Các lựa chọn: ${q.options
                            .map((o, i) => `${OPTION_LETTERS[i]}. ${o}`)
                            .join(' | ')}). Chỉ rõ từ khóa đồng nghĩa trong Đoạn [${
                            q.paragraphRef
                          }] và lý do loại trừ các đáp án nhiễu.`,
                          getParagraphContext(q.paragraphRef)
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] px-2 py-1 text-[11px] font-bold text-orange-800 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-[#FB923C]" />
                      <span>Hỏi AI</span>
                    </button>
                  </div>
                </div>

                <p className="text-sm font-bold text-slate-900 mb-2.5 leading-relaxed">
                  {q.prompt}
                </p>

                <div className="space-y-1.5">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = selectedIdx === optIdx;
                    const isTrueOpt = q.correctIndex === optIdx;
                    const isFocusedOpt =
                      !isSubmitted && isActiveCard && focusedOptionIndex === optIdx;

                    let cardStyle =
                      'border-slate-200 bg-slate-50/50 hover:bg-emerald-50/50 hover:border-emerald-300 text-slate-800';
                    if (!isSubmitted && isPicked) {
                      cardStyle = isFocusedOpt
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-[#FB923C] ring-offset-1'
                        : 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400';
                    } else if (isFocusedOpt) {
                      cardStyle =
                        'border-[#FB923C] bg-[#FFF7ED]/70 text-slate-900 ring-2 ring-[#FB923C] ring-offset-1';
                    } else if (isSubmitted) {
                      if (isTrueOpt) {
                        cardStyle =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400';
                      } else if (isPicked) {
                        cardStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else {
                        cardStyle = 'border-slate-100 bg-slate-50/40 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isSubmitted}
                        data-focused-option={isFocusedOpt ? 'true' : undefined}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveQuestionIdx(qIdx);
                          setFocusedOptionIndex(optIdx);
                          onSelectMcq(q.id, optIdx);
                        }}
                        className={`w-full flex items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs sm:text-sm font-medium transition-all ${
                          isSubmitted ? 'cursor-default' : 'cursor-pointer'
                        } ${cardStyle}`}
                      >
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-extrabold mt-0.5 ${
                            !isSubmitted && isPicked
                              ? 'bg-emerald-600 text-white'
                              : isSubmitted && isTrueOpt
                              ? 'bg-emerald-600 text-white'
                              : isSubmitted && isPicked
                              ? 'bg-rose-500 text-white'
                              : 'bg-white border border-slate-300 text-slate-600'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="flex-1 leading-relaxed">{opt}</span>
                        {!isSubmitted && isActiveCard && (
                          <span className="hidden md:inline text-[10px] font-bold text-slate-400 mt-0.5">
                            [{optIdx + 1}]
                          </span>
                        )}
                        {isSubmitted && isTrueOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                        {isSubmitted && isPicked && !isTrueOpt && (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <div
                    className={`mt-2.5 rounded-xl p-3 text-xs space-y-1.5 border ${
                      isWrong
                        ? 'bg-rose-50/60 border-rose-200'
                        : 'bg-emerald-50/70 border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900">
                        Đáp án đúng: {OPTION_LETTERS[q.correctIndex]}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onLocateEvidence(
                            q.paragraphRef,
                            q.evidenceQuote,
                            `Dẫn chứng Q${qIdx + 1} [${q.paragraphRef}]`
                          );
                        }}
                        className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        <LocateFixed className="w-3 h-3" />
                        <span>Soi câu dẫn chứng [{q.paragraphRef}]</span>
                      </button>
                    </div>
                    <p className="italic text-slate-600 bg-white/80 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                      “{q.evidenceQuote}”
                    </p>
                    <p className="text-slate-700 leading-relaxed">{q.explanationVi}</p>
                  </div>
                )}
              </div>
            );
          })}

        {/* MODE 2: SUMMARY / TABLE COMPLETION */}
        {activeMode === 'summary' && (
          <div className="space-y-3.5">
            {/* Instruction Header + Optional Word Bank Drawer */}
            <div className="rounded-2xl bg-white p-3.5 border border-emerald-200 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center rounded-lg bg-[#FFF7ED] border border-[#FDBA74] px-2 py-0.5 text-[11px] font-extrabold text-orange-900 mb-1">
                    {passage.summaryTask.wordLimitNote}
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {passage.summaryTask.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">{passage.summaryTask.instruction}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowWordBank((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800 transition-colors cursor-pointer"
                  >
                    {showWordBank ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                    <span>{showWordBank ? 'Ẩn Word Bank' : 'Word Bank'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(
                        `Hướng dẫn chiến thuật xác định từ loại (danh từ, tính từ, động từ) và từ khóa đồng nghĩa để làm bài "${passage.summaryTask.title}" (${passage.summaryTask.wordLimitNote}).`,
                        passage.paragraphs.map((p) => `[${p.id}] ${p.text}`).join('\n')
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] px-2.5 py-1 text-xs font-bold text-orange-800 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#FB923C]" />
                    <span>Hỏi AI</span>
                  </button>
                </div>
              </div>

              {showWordBank && (
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-2.5">
                  <p className="text-[11px] font-bold text-emerald-800 mb-1.5">
                    Word Bank hỗ trợ ôn tập (Nhấn vào ô trống rồi nhấn từ để điền nhanh):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {passage.summaryTask.wordBank.map((word) => {
                      const isUsed = Object.values(attempt.summaryAnswers).some(
                        (val) => val.trim().toLowerCase() === word.toLowerCase()
                      );
                      return (
                        <button
                          key={word}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => handleInsertWordChip(word)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition-all ${
                            isSubmitted
                              ? 'opacity-50 cursor-default bg-white border-slate-200 text-slate-500'
                              : isUsed
                              ? 'bg-emerald-200/70 border-emerald-300 text-emerald-900 cursor-pointer'
                              : 'bg-white hover:bg-emerald-600 hover:text-white border-emerald-300 text-emerald-900 shadow-2xs cursor-pointer'
                          }`}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Paragraph Summary Format */}
            {passage.summaryTask.format === 'paragraph' && passage.summaryTask.paragraphs && (
              <div className="rounded-2xl bg-white p-4 border border-slate-200 space-y-3 text-sm leading-[2.05] text-slate-800">
                {passage.summaryTask.paragraphs.map((pText, idx) => (
                  <p key={idx}>{renderTemplateWithBlanks(pText)}</p>
                ))}
              </div>
            )}

            {/* Structured Academic Table Completion Format (e.g. 5 Principles of Lean!) */}
            {passage.summaryTask.format === 'table' && passage.summaryTask.tableRows && (
              <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                <div className="grid grid-cols-12 bg-emerald-700 text-white text-xs font-extrabold px-4 py-2">
                  <div className="col-span-4 sm:col-span-4 pr-2">Section / Principle</div>
                  <div className="col-span-8 sm:col-span-8">Key Ideas & Summary Notes</div>
                </div>
                <div className="divide-y divide-slate-200">
                  {passage.summaryTask.tableRows.map((row, rIdx) => (
                    <div
                      key={rIdx}
                      className="grid grid-cols-12 px-4 py-3 gap-3 items-start hover:bg-emerald-50/30 transition-colors"
                    >
                      <div className="col-span-12 sm:col-span-4">
                        <div className="text-xs sm:text-sm font-extrabold text-emerald-900">
                          {row.sectionTitle}
                        </div>
                        {row.sectionSubtitleVi && (
                          <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                            {row.sectionSubtitleVi}
                          </div>
                        )}
                      </div>
                      <div className="col-span-12 sm:col-span-8 text-xs sm:text-sm leading-[2.0] text-slate-800">
                        {renderTemplateWithBlanks(row.templateText)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Post-Submit Detailed Blank-by-Blank Explanation & Evidence Locator */}
            {isSubmitted && (
              <div className="rounded-2xl bg-white p-3.5 border border-emerald-200 space-y-2">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                  Giải thích chi tiết & Định vị dẫn chứng từng vị trí
                </h4>
                <div className="space-y-2">
                  {passage.summaryTask.blanks.map((b) => {
                    const userVal = attempt.summaryAnswers[b.blankId] || '';
                    const ok = isBlankAnswerCorrect(userVal, b);
                    return (
                      <div
                        key={b.blankId}
                        className={`rounded-xl p-2.5 text-xs border ${
                          ok
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-rose-50/60 border-rose-200'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`inline-flex items-center justify-center rounded-md px-1.5 py-0.5 font-extrabold text-white ${
                                ok ? 'bg-emerald-600' : 'bg-rose-500'
                              }`}
                            >
                              ({b.blankId})
                            </span>
                            <span className="font-extrabold text-slate-900">
                              Đáp án: {b.displayAnswer}
                            </span>
                            {!ok && (
                              <span className="text-rose-700 font-semibold">
                                (Bạn điền: “{userVal.trim() || 'Chưa điền'}”)
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onLocateEvidence(
                                  b.paragraphRef,
                                  b.evidenceQuote,
                                  `Ô (${b.blankId}) • Đoạn [${b.paragraphRef}]`
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 font-bold text-emerald-700 cursor-pointer"
                            >
                              <LocateFixed className="w-3 h-3" />
                              <span>Đoạn [{b.paragraphRef}]</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onAskAi(
                                  `Giải thích vì sao chỗ trống (${b.blankId}) trong bài "${passage.summaryTask.title}" điền "${b.displayAnswer}" (câu trả lời của tôi: "${userVal || 'trống'}").`,
                                  getParagraphContext(b.paragraphRef)
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] px-2 py-0.5 font-bold text-orange-800 cursor-pointer"
                            >
                              <HelpCircle className="w-3 h-3" />
                              <span>AI</span>
                            </button>
                          </div>
                        </div>
                        <p className="italic text-slate-600 mb-1">“{b.evidenceQuote}”</p>
                        <p className="text-slate-700">{b.explanationVi}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODE 3: TRUE / FALSE / NOT GIVEN */}
        {activeMode === 'tfng' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-3 py-2 text-xs text-emerald-950 flex flex-wrap gap-x-4 gap-y-1">
              <span>
                <strong>TRUE [1]:</strong> Khớp bài đọc
              </span>
              <span>
                <strong>FALSE [2]:</strong> Trái ngược bài đọc
              </span>
              <span>
                <strong>NOT GIVEN [3]:</strong> Không đủ cơ sở kết luận
              </span>
            </div>

            {passage.tfngQuestions.map((q: ReadingTfngQuestion, idx: number) => {
              const userChoice = attempt.tfngAnswers[q.id];
              const isCorrect = isSubmitted && userChoice === q.answer;
              const isActiveCard = activeQuestionIdx === idx;

              return (
                <div
                  key={q.id}
                  ref={(el) => {
                    questionCardRefs.current[idx] = el;
                  }}
                  onClick={() => setActiveQuestionIdx(idx)}
                  className={`rounded-2xl bg-white p-3.5 sm:p-4 border transition-all ${
                    isSubmitted
                      ? isCorrect
                        ? 'border-emerald-300 ring-1 ring-emerald-200'
                        : 'border-rose-300 ring-1 ring-rose-100'
                      : isActiveCard
                      ? 'border-[#FB923C] ring-2 ring-[#FED7AA] shadow-2xs'
                      : 'border-slate-200/90 hover:border-emerald-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center justify-center rounded-lg px-2 py-0.5 text-xs font-extrabold text-white ${
                        !isSubmitted && isActiveCard ? 'bg-[#FB923C]' : 'bg-emerald-600'
                      }`}
                    >
                      Statement {idx + 1}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveQuestionIdx(idx);
                          onLocateEvidence(
                            q.paragraphRef,
                            isSubmitted ? q.evidenceQuote : undefined,
                            `T/F/NG ${idx + 1} • Đoạn [${q.paragraphRef}]`
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 text-[11px] font-bold text-emerald-700 cursor-pointer"
                      >
                        <LocateFixed className="w-3 h-3" />
                        <span>Đoạn [{q.paragraphRef}]</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveQuestionIdx(idx);
                          onAskAi(
                            `Phân tích kỹ sự khác biệt giữa FALSE và NOT GIVEN cho nhận định sau: "${q.statement}" dựa trên Đoạn [${q.paragraphRef}].`,
                            getParagraphContext(q.paragraphRef)
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] px-2 py-1 text-[11px] font-bold text-orange-800 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-[#FB923C]" />
                        <span>Hỏi AI</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-bold text-slate-900 mb-2.5 leading-relaxed">
                    {q.statement}
                  </p>

                  {/* 3-Button Toggle Pills */}
                  <div className="grid grid-cols-3 gap-2">
                    {TFNG_OPTIONS.map((pill, pillIdx) => {
                      const picked = userChoice === pill;
                      const isTrueAns = q.answer === pill;
                      const isFocusedOpt =
                        !isSubmitted && isActiveCard && focusedOptionIndex === pillIdx;

                      let pillClass =
                        'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50';
                      if (!isSubmitted && picked) {
                        const pickedBase =
                          pill === 'TRUE'
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                            : pill === 'FALSE'
                            ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                            : 'bg-amber-500 border-amber-500 text-white shadow-2xs';
                        pillClass = isFocusedOpt
                          ? `${pickedBase} ring-2 ring-[#FB923C] ring-offset-1`
                          : pickedBase;
                      } else if (isFocusedOpt) {
                        pillClass =
                          'border-[#FB923C] bg-[#FFF7ED]/70 text-slate-900 ring-2 ring-[#FB923C] ring-offset-1';
                      } else if (isSubmitted) {
                        if (isTrueAns) {
                          pillClass =
                            'bg-emerald-600 border-emerald-600 text-white ring-2 ring-emerald-300';
                        } else if (picked) {
                          pillClass = 'bg-rose-100 border-rose-400 text-rose-800 line-through';
                        } else {
                          pillClass = 'bg-slate-50 border-slate-100 text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={pill}
                          type="button"
                          disabled={isSubmitted}
                          data-focused-option={isFocusedOpt ? 'true' : undefined}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveQuestionIdx(idx);
                            setFocusedOptionIndex(pillIdx);
                            onSelectTfng(q.id, pill);
                          }}
                          className={`rounded-xl border py-2 px-2 text-xs font-extrabold tracking-wide transition-all ${
                            isSubmitted ? 'cursor-default' : 'cursor-pointer'
                          } ${pillClass}`}
                        >
                          <span>{pill}</span>
                          {!isSubmitted && isActiveCard && (
                            <span className="hidden md:inline ml-1 opacity-70 text-[10px]">
                              [{pillIdx + 1}]
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isSubmitted && (
                    <div
                      className={`mt-2.5 rounded-xl p-3 text-xs space-y-1.5 border ${
                        isCorrect
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-rose-50/60 border-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-slate-900">Đáp án: {q.answer}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onLocateEvidence(
                              q.paragraphRef,
                              q.evidenceQuote,
                              `Dẫn chứng Statement ${idx + 1} [${q.paragraphRef}]`
                            );
                          }}
                          className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          <LocateFixed className="w-3 h-3" />
                          <span>Soi dẫn chứng [{q.paragraphRef}]</span>
                        </button>
                      </div>
                      <p className="italic text-slate-600 bg-white/80 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                        “{q.evidenceQuote}”
                      </p>
                      <p className="text-slate-700 leading-relaxed">{q.explanationVi}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* MODE 4: SYNONYM & VOCABULARY-IN-CONTEXT FINDER */}
        {activeMode === 'vocab' &&
          passage.vocabQuestions.map((q: ReadingVocabQuestion, idx: number) => {
            const selectedIdx = attempt.vocabAnswers[q.id];
            const isCorrect = isSubmitted && selectedIdx === q.correctIndex;
            const isAlreadySaved = savedWords.some(
              (w) => w.word.trim().toLowerCase() === q.targetWord.trim().toLowerCase()
            );
            const isActiveCard = activeQuestionIdx === idx;

            return (
              <div
                key={q.id}
                ref={(el) => {
                  questionCardRefs.current[idx] = el;
                }}
                onClick={() => setActiveQuestionIdx(idx)}
                className={`rounded-2xl bg-white p-3.5 sm:p-4 border transition-all ${
                  isSubmitted
                    ? isCorrect
                      ? 'border-emerald-300 ring-1 ring-emerald-200'
                      : 'border-rose-300 ring-1 ring-rose-100'
                    : isActiveCard
                    ? 'border-[#FB923C] ring-2 ring-[#FED7AA] shadow-2xs'
                    : 'border-slate-200/90 hover:border-emerald-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center justify-center rounded-lg px-2 py-0.5 text-xs font-extrabold text-white ${
                        !isSubmitted && isActiveCard ? 'bg-[#FB923C]' : 'bg-teal-600'
                      }`}
                    >
                      Vocab {idx + 1}
                    </span>
                    <span className="rounded-lg bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
                      “{q.targetWord}”
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveQuestionIdx(idx);
                        onLocateEvidence(
                          q.paragraphRef,
                          q.contextExcerpt,
                          `Từ "${q.targetWord}" • Đoạn [${q.paragraphRef}]`
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 text-[11px] font-bold text-emerald-700 cursor-pointer"
                    >
                      <LocateFixed className="w-3 h-3" />
                      <span>Đoạn [{q.paragraphRef}]</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveQuestionIdx(idx);
                        onAskAi(
                          `Giải thích sâu sắc thái nghĩa học thuật, collocations và cách dùng từ "${q.targetWord}" trong câu: "${q.contextExcerpt}", kèm ví dụ viết luận Argumentative C1.`,
                          getParagraphContext(q.paragraphRef)
                        );
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] px-2 py-1 text-[11px] font-bold text-orange-800 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-[#FB923C]" />
                      <span>Hỏi AI</span>
                    </button>
                  </div>
                </div>

                {/* Context Sentence Box */}
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 mb-2.5 text-xs italic text-slate-600 leading-relaxed">
                  “{q.contextExcerpt}”
                </div>

                <p className="text-sm font-bold text-slate-900 mb-2">{q.prompt}</p>

                <div className="space-y-1.5">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = selectedIdx === optIdx;
                    const isTrueOpt = q.correctIndex === optIdx;
                    const isFocusedOpt =
                      !isSubmitted && isActiveCard && focusedOptionIndex === optIdx;

                    let cardStyle =
                      'border-slate-200 bg-slate-50/50 hover:bg-emerald-50/50 hover:border-emerald-300 text-slate-800';
                    if (!isSubmitted && isPicked) {
                      cardStyle = isFocusedOpt
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-[#FB923C] ring-offset-1'
                        : 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400';
                    } else if (isFocusedOpt) {
                      cardStyle =
                        'border-[#FB923C] bg-[#FFF7ED]/70 text-slate-900 ring-2 ring-[#FB923C] ring-offset-1';
                    } else if (isSubmitted) {
                      if (isTrueOpt) {
                        cardStyle =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400';
                      } else if (isPicked) {
                        cardStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else {
                        cardStyle = 'border-slate-100 bg-slate-50/40 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isSubmitted}
                        data-focused-option={isFocusedOpt ? 'true' : undefined}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveQuestionIdx(idx);
                          setFocusedOptionIndex(optIdx);
                          onSelectVocab(q.id, optIdx);
                        }}
                        className={`w-full flex items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs sm:text-sm font-medium transition-all ${
                          isSubmitted ? 'cursor-default' : 'cursor-pointer'
                        } ${cardStyle}`}
                      >
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-extrabold mt-0.5 ${
                            !isSubmitted && isPicked
                              ? 'bg-emerald-600 text-white'
                              : isSubmitted && isTrueOpt
                              ? 'bg-emerald-600 text-white'
                              : isSubmitted && isPicked
                              ? 'bg-rose-500 text-white'
                              : 'bg-white border border-slate-300 text-slate-600'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="flex-1">{opt}</span>
                        {!isSubmitted && isActiveCard && (
                          <span className="hidden md:inline text-[10px] font-bold text-slate-400 mt-0.5">
                            [{optIdx + 1}]
                          </span>
                        )}
                        {isSubmitted && isTrueOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                        {isSubmitted && isPicked && !isTrueOpt && (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <div className="mt-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-extrabold text-emerald-950">{q.targetWord}: </span>
                        <span className="font-semibold text-emerald-800">{q.meaningVi}</span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSaveWord({
                            word: q.targetWord,
                            meaningVi: q.meaningVi,
                            example: q.contextExcerpt,
                            unit: passage.unit,
                            source: 'manual',
                          });
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                          isAlreadySaved
                            ? 'bg-emerald-200/80 text-emerald-900'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {isAlreadySaved ? (
                          <>
                            <BookmarkCheck className="w-3.5 h-3.5" />
                            <span>Đã lưu sổ từ</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            <span>Lưu vào Sổ từ</span>
                          </>
                        )}
                      </button>
                    </div>

                    {q.synonyms.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-600">Synonyms C1:</span>
                        {q.synonyms.map((syn) => (
                          <span
                            key={syn}
                            className="rounded-md bg-white border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800"
                          >
                            ≈ {syn}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-slate-700 leading-relaxed">{q.explanationVi}</p>
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {/* Compact Sticky Submit, Score & Shortcut Bar */}
      <div className="border-t border-emerald-200 bg-white px-3.5 py-2 space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isSubmitted && submittedScore ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-extrabold ${
                  submittedScore.correct / Math.max(1, submittedScore.total) >= 0.7
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'bg-[#FFF7ED] text-orange-900 border border-[#FDBA74]'
                }`}
              >
                <span>
                  Kết quả: {submittedScore.correct}/{submittedScore.total} đúng (
                  {Math.round(
                    (submittedScore.correct / Math.max(1, submittedScore.total)) * 100
                  )}
                  %)
                </span>
                {typeof submittedScore.xpEarned === 'number' && submittedScore.correct > 0 && (
                  <span className="rounded-md bg-white/80 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    {submittedScore.xpEarned > 0
                      ? `+${submittedScore.xpEarned} XP`
                      : 'Ôn lại • +0 XP'}
                  </span>
                )}
              </span>
            ) : (
              <div className="text-xs font-bold text-slate-700">
                Đã làm:{' '}
                <span className="text-emerald-700 font-extrabold">
                  {currentCounts.answered}/{currentCounts.total}
                </span>{' '}
                câu{' '}
                <span className="text-slate-400 font-semibold ml-1">
                  • Đang ở #{Math.min(activeQuestionIdx + 1, Math.max(1, currentCounts.total))}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isSubmitted ? (
              <>
                <button
                  type="button"
                  onClick={() => onResetMode(activeMode)}
                  className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 text-xs font-extrabold text-slate-700 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Làm lại</span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeMode(nextMode)}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-extrabold text-white shadow-2xs transition-colors cursor-pointer"
                >
                  <span>Sang {READING_MODE_META[nextMode].shortLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onSubmitMode(activeMode)}
                disabled={currentCounts.answered === 0}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                  currentCounts.answered === 0
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs cursor-pointer'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Nộp bài & Giải thích</span>
              </button>
            )}
          </div>
        </div>

        <ShortcutHintBar items={shortcutItems} />
      </div>
    </section>
  );
}
