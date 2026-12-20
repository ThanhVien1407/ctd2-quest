import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Quote,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import type { XpClaimItem } from '../../../types/app';
import type { ListeningMcq } from './types';

interface MultipleChoiceModeProps {
  unit: 2 | 4 | 6;
  trackId: string;
  mcqs: ListeningMcq[];
  onReplayTrackAudio: () => void;
  onRecordMistake: (payload: {
    unit: number;
    questionType: string;
    prompt: string;
    options: string[];
    userAnswer: string;
    correctAnswer: string;
    explanation: string;
  }) => void;
  onCompleteMcq: (scorePct: number, claimItems: XpClaimItem[]) => number;
  onUnlockTranscript: () => void;
  onAskAi: (prompt: string, contextText?: string) => void;
}

export function MultipleChoiceMode({
  unit,
  trackId,
  mcqs,
  onReplayTrackAudio,
  onRecordMistake,
  onCompleteMcq,
  onUnlockTranscript,
  onAskAi,
}: MultipleChoiceModeProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [lastEarnedXp, setLastEarnedXp] = useState<number | null>(null);

  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    setSelected({});
    setActiveQuestionIdx(0);
    setFocusedOptionIndex(null);
    setSubmitted(false);
    setLastEarnedXp(null);
  }, [mcqs]);

  useEffect(() => {
    setFocusedOptionIndex(null);
  }, [activeQuestionIdx]);

  const scrollToQuestion = useCallback((idx: number) => {
    window.requestAnimationFrame(() => {
      cardRefs.current[idx]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }, []);

  const handleSelect = useCallback(
    (qId: string, optIdx: number, qIdx?: number) => {
      if (submitted) return;
      setSelected((prev) => ({ ...prev, [qId]: optIdx }));
      if (typeof qIdx === 'number') {
        setActiveQuestionIdx(qIdx);
      }
    },
    [submitted]
  );

  const handleSubmit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);

    let correctCount = 0;
    const claimItems: XpClaimItem[] = [];
    for (const q of mcqs) {
      const userIdx = selected[q.id];
      const isOk = userIdx === q.correctIndex;
      if (isOk) {
        correctCount++;
        claimItems.push({
          xpKey: `listening:${unit}:${trackId}:mcq:${q.id}`,
          amount: 8,
        });
      } else {
        const userOpt =
          typeof userIdx === 'number' && q.options[userIdx]
            ? `${q.options[userIdx].label}. ${q.options[userIdx].text}`
            : '(Chưa chọn)';
        const corrOpt = `${q.options[q.correctIndex].label}. ${q.options[q.correctIndex].text}`;
        onRecordMistake({
          unit,
          questionType: 'Listening MCQ',
          prompt: q.question,
          options: q.options.map((o) => `${o.label}. ${o.text}`),
          userAnswer: userOpt,
          correctAnswer: corrOpt,
          explanation: q.explanationVi,
        });
      }
    }

    const pct = mcqs.length > 0 ? Math.round((correctCount / mcqs.length) * 100) : 100;
    const earned = onCompleteMcq(pct, claimItems);
    setLastEarnedXp(earned);
    onUnlockTranscript();
  }, [mcqs, onCompleteMcq, onRecordMistake, onUnlockTranscript, selected, submitted, trackId, unit]);

  const handleReset = useCallback(() => {
    setSelected({});
    setActiveQuestionIdx(0);
    setFocusedOptionIndex(null);
    setSubmitted(false);
    setLastEarnedXp(null);
    scrollToQuestion(0);
  }, [scrollToQuestion]);

  const activeQ = mcqs[activeQuestionIdx];
  const activeOptionCount = activeQ?.options.length ?? 0;

  // Global Shortcuts: 4-arrow focus, A-D / 1-4 selection, Enter/Space confirm & advance, R replays audio
  useStudyShortcuts({
    enabled: mcqs.length > 0,
    optionNavigation: activeQ
      ? {
          count: activeOptionCount,
          layout: activeOptionCount === 4 ? 'grid-2x2' : 'list',
          focusedIndex: focusedOptionIndex,
          onFocusChange: setFocusedOptionIndex,
          locked: submitted,
        }
      : undefined,
    onSelectOption: (optIdx) => {
      if (submitted || !activeQ || optIdx >= activeQ.options.length) return;
      setFocusedOptionIndex(optIdx);
      handleSelect(activeQ.id, optIdx, activeQuestionIdx);
    },
    onPrev: () => {
      const nextIdx = Math.max(0, activeQuestionIdx - 1);
      setActiveQuestionIdx(nextIdx);
      setFocusedOptionIndex(null);
      scrollToQuestion(nextIdx);
    },
    onNext: () => {
      const nextIdx = Math.min(mcqs.length - 1, activeQuestionIdx + 1);
      setActiveQuestionIdx(nextIdx);
      setFocusedOptionIndex(null);
      scrollToQuestion(nextIdx);
    },
    onSpace: () => {
      if (submitted || !activeQ) return;
      if (focusedOptionIndex !== null && focusedOptionIndex < activeQ.options.length) {
        handleSelect(activeQ.id, focusedOptionIndex, activeQuestionIdx);
      }
    },
    onEnter: () => {
      if (submitted) {
        handleReset();
        return;
      }
      if (
        activeQ &&
        focusedOptionIndex !== null &&
        focusedOptionIndex < activeQ.options.length &&
        selected[activeQ.id] !== focusedOptionIndex
      ) {
        handleSelect(activeQ.id, focusedOptionIndex, activeQuestionIdx);
        return;
      }
      const allAnswered = mcqs.every((q) => typeof selected[q.id] === 'number');
      if (allAnswered || activeQuestionIdx >= mcqs.length - 1) {
        handleSubmit();
      } else {
        const nextIdx = Math.min(mcqs.length - 1, activeQuestionIdx + 1);
        setActiveQuestionIdx(nextIdx);
        setFocusedOptionIndex(null);
        scrollToQuestion(nextIdx);
      }
    },
    onReplayAudio: onReplayTrackAudio,
  });

  // Also allow key '5' / 'KeyE' for 5-option methodology matching questions (A-E) when not typing
  useEffect(() => {
    const onKey5 = (e: KeyboardEvent) => {
      if (
        submitted ||
        (e.key !== '5' && e.code !== 'Digit5' && e.code !== 'Numpad5' && e.code !== 'KeyE') ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      ) {
        return;
      }
      const el = document.activeElement as HTMLElement | null;
      if (
        el &&
        (el.tagName === 'INPUT' ||
          el.tagName === 'TEXTAREA' ||
          el.tagName === 'SELECT' ||
          el.isContentEditable ||
          el.closest('[data-ai-tutor-drawer="true"]') ||
          el.closest('[data-ignore-shortcuts="true"]'))
      ) {
        return;
      }
      const currQ = mcqs[activeQuestionIdx];
      if (currQ && currQ.options.length >= 5) {
        e.preventDefault();
        setFocusedOptionIndex(4);
        handleSelect(currQ.id, 4, activeQuestionIdx);
      }
    };
    window.addEventListener('keydown', onKey5);
    return () => window.removeEventListener('keydown', onKey5);
  }, [activeQuestionIdx, handleSelect, mcqs, submitted]);

  const answeredCount = Object.keys(selected).length;
  const correctCount = submitted
    ? mcqs.filter((q) => selected[q.id] === q.correctIndex).length
    : 0;

  return (
    <div className="space-y-3.5">
      {mcqs.map((q, qIdx) => {
        const userIdx = selected[q.id];
        const isCorrect = submitted && userIdx === q.correctIndex;
        const isFocused = !submitted && qIdx === activeQuestionIdx;

        return (
          <div
            key={q.id}
            ref={(el) => {
              cardRefs.current[qIdx] = el;
            }}
            onClick={() => {
              if (!submitted) setActiveQuestionIdx(qIdx);
            }}
            className={`rounded-2xl bg-white p-4 sm:p-5 border transition-all shadow-xs ${
              submitted
                ? isCorrect
                  ? 'border-emerald-300'
                  : 'border-rose-300'
                : isFocused
                ? 'border-sky-400 ring-2 ring-sky-200/80'
                : 'border-sky-200/80 hover:border-sky-300'
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-2.5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center justify-center rounded-lg px-2.5 py-0.5 text-xs font-extrabold ${
                      isFocused
                        ? 'bg-sky-600 text-white'
                        : 'bg-sky-100 text-sky-800'
                    }`}
                  >
                    Câu {qIdx + 1}
                  </span>
                  {isFocused && (
                    <span className="text-[11px] font-semibold text-sky-600 hidden sm:inline">
                      Phím ↑↓←→ / A–{q.options[q.options.length - 1]?.label ?? 'D'}
                    </span>
                  )}
                  {submitted &&
                    (isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" /> Chính xác
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600">
                        <XCircle className="w-4 h-4" /> Cần xem lại
                      </span>
                    ))}
                </div>
                <p className="text-sm sm:text-base font-bold text-slate-900 select-text">
                  {q.question}
                </p>
                {submitted && q.questionVi && (
                  <p className="text-xs text-slate-500 italic">{q.questionVi}</p>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAskAi(
                    `Giải thích câu hỏi nghe hiểu Unit ${unit}: "${q.question}"`,
                    q.options.map((o) => `${o.label}. ${o.text}`).join('\n')
                  );
                }}
                title="Hỏi Foxy AI về câu này"
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-600 hover:text-sky-800 px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Hỏi AI</span>
              </button>
            </div>

            <div
              className={`grid gap-2 ${
                q.options.length === 4 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {q.options.map((opt, oIdx) => {
                const isChosen = userIdx === oIdx;
                const isRightOption = q.correctIndex === oIdx;
                const isOptionFocused = isFocused && !submitted && focusedOptionIndex === oIdx;

                let cardStyle =
                  'border-slate-200 bg-slate-50/50 hover:border-sky-300 hover:bg-sky-50/40 text-slate-800';
                if (!submitted && isChosen) {
                  cardStyle = isOptionFocused
                    ? 'border-sky-500 bg-sky-50 text-sky-950 ring-2 ring-[#FB923C] ring-offset-1'
                    : 'border-sky-500 bg-sky-50 text-sky-950 ring-2 ring-sky-200';
                } else if (!submitted && isOptionFocused) {
                  cardStyle =
                    'border-[#FB923C] bg-[#FFF7ED]/70 text-slate-900 ring-2 ring-[#FB923C] ring-offset-1';
                } else if (submitted) {
                  if (isRightOption) {
                    cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                  } else if (isChosen && !isRightOption) {
                    cardStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                  } else {
                    cardStyle = 'border-slate-200 bg-slate-50/30 text-slate-500 opacity-75';
                  }
                }

                return (
                  <button
                    key={opt.label}
                    type="button"
                    disabled={submitted}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFocusedOptionIndex(oIdx);
                      handleSelect(q.id, oIdx, qIdx);
                    }}
                    className={`w-full text-left flex items-start gap-2.5 rounded-xl border-2 px-3 py-2 text-sm transition-all cursor-pointer ${cardStyle}`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs font-extrabold shrink-0 mt-0.5 ${
                        submitted && isRightOption
                          ? 'bg-emerald-500 text-white'
                          : submitted && isChosen && !isRightOption
                          ? 'bg-rose-500 text-white'
                          : isChosen
                          ? 'bg-sky-600 text-white'
                          : 'bg-white border border-slate-300 text-slate-700'
                      }`}
                    >
                      {opt.label}
                    </span>
                    <div className="flex-1 select-text">
                      <div>{opt.text}</div>
                      {submitted && opt.textVi && (
                        <div className="text-xs text-slate-500 mt-0.5">{opt.textVi}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className="mt-2.5 rounded-xl bg-sky-50/70 border border-sky-200/80 px-3.5 py-2.5 text-xs text-slate-700 space-y-1 select-text">
                <p>
                  <strong className="text-sky-900">Giải thích:</strong> {q.explanationVi}
                </p>
                {q.evidenceQuote && (
                  <p className="flex items-start gap-1.5 text-sky-800 italic">
                    <Quote className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Trích dẫn Audio: “{q.evidenceQuote}”</span>
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Submit & Score Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-sky-200 px-4 py-3 shadow-xs">
        {submitted ? (
          <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-100 border border-emerald-300 px-3 py-1.5 text-sm font-extrabold text-emerald-900">
            <Sparkles className="w-4 h-4" />
            <span>
              Đúng {correctCount}/{mcqs.length} câu (
              {Math.round((correctCount / Math.max(1, mcqs.length)) * 100)}%)
            </span>
            {lastEarnedXp !== null && correctCount > 0 && (
              <span className="rounded-md bg-white/80 border border-emerald-200 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700">
                {lastEarnedXp > 0 ? `+${lastEarnedXp} XP` : 'Ôn lại • +0 XP'}
              </span>
            )}
          </div>
        ) : (
          <span className="text-xs font-semibold text-slate-500">
            Đã chọn {answeredCount}/{mcqs.length} câu • Đang chọn Câu {activeQuestionIdx + 1}
          </span>
        )}

        {submitted ? (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white px-4 py-1.5 text-xs font-bold shadow-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm lại (Enter)</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 text-white px-5 py-2 text-xs sm:text-sm font-extrabold shadow-md shadow-sky-500/20 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Nộp bài &amp; Mở Transcript</span>
          </button>
        )}
      </div>

      <ShortcutHintBar
        items={[
          '[↑↓←→] Di chuyển',
          '[A–D / 1–4] Chọn',
          '[Enter] Xác nhận / Tiếp theo',
          '[R] Nghe lại',
        ]}
      />
    </div>
  );
}
