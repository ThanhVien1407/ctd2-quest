import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Eye,
  Filter,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import type { MascotMood, MistakeItem, StageId } from '../../../types/app';
import { normalizeAnswerText } from './mockGrading';

interface MistakeBankModeProps {
  onJumpToFullTest: () => void;
  onMascotMood?: (mood: MascotMood, message?: string) => void;
  onCompactHeaderChange?: (compact: boolean) => void;
}

type SkillFilter = 'all' | StageId;
type StatusFilter = 'unresolved' | 'resolved' | 'all';

const SKILL_TABS: { id: SkillFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'vocab', label: 'Vocab' },
  { id: 'listening', label: 'Listening' },
  { id: 'reading', label: 'Reading' },
  { id: 'writing', label: 'Writing' },
  { id: 'mock', label: 'Mock Exam' },
];

const STAGE_LABELS: Record<StageId, { label: string; pill: string }> = {
  vocab: { label: 'Stage 1 • Vocab', pill: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  listening: { label: 'Stage 2 • Listening', pill: 'bg-sky-100 text-sky-800 border-sky-200' },
  reading: { label: 'Stage 3 • Reading', pill: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  writing: { label: 'Stage 4 • Writing', pill: 'bg-amber-100 text-amber-800 border-amber-200' },
  mock: { label: 'Stage 5 • Mock Exam', pill: 'bg-rose-100 text-rose-800 border-rose-200' },
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function MistakeBankMode({
  onJumpToFullTest,
  onMascotMood,
  onCompactHeaderChange,
}: MistakeBankModeProps) {
  const { mistakes, resolveMistake, completeNode, openAiTutorWithPrompt, setMascot } = useApp();

  const [skillFilter, setSkillFilter] = useState<SkillFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('unresolved');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Interactive Zero-Scroll 100vh Re-Practice Quiz state
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [quizQueue, setQuizQueue] = useState<MistakeItem[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string>('');
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number | null>(null);
  const [typedInput, setTypedInput] = useState<string>('');
  const [hintChars, setHintChars] = useState<number>(1);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [lastXpAwarded, setLastXpAwarded] = useState<boolean>(false);
  const [fixedInSession, setFixedInSession] = useState(0);
  const [sessionXpEarned, setSessionXpEarned] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    onCompactHeaderChange?.(isQuizActive);
    return () => onCompactHeaderChange?.(false);
  }, [isQuizActive, onCompactHeaderChange]);

  const unresolvedTotal = useMemo(
    () => mistakes.filter((m) => !m.resolved).length,
    [mistakes]
  );
  const resolvedTotal = useMemo(
    () => mistakes.filter((m) => Boolean(m.resolved)).length,
    [mistakes]
  );

  const filteredMistakes = useMemo(() => {
    return mistakes.filter((m) => {
      if (skillFilter !== 'all' && m.stage !== skillFilter) return false;
      if (statusFilter === 'unresolved' && m.resolved) return false;
      if (statusFilter === 'resolved' && !m.resolved) return false;
      return true;
    });
  }, [mistakes, skillFilter, statusFilter]);

  const unresolvedInSkill = useMemo(() => {
    return mistakes.filter(
      (m) => !m.resolved && (skillFilter === 'all' || m.stage === skillFilter)
    );
  }, [mistakes, skillFilter]);

  const startRepracticeQuiz = (customList?: MistakeItem[]) => {
    const source = customList && customList.length > 0 ? customList : unresolvedInSkill;
    if (source.length === 0) return;
    setQuizQueue(source.slice(0, 20));
    setQuizIdx(0);
    setSelectedOpt('');
    setFocusedOptionIndex(null);
    setTypedInput('');
    setHintChars(1);
    setQuizFeedback('idle');
    setLastXpAwarded(false);
    setFixedInSession(0);
    setSessionXpEarned(0);
    setIsQuizActive(true);
  };

  const currentQuizItem = quizQueue[quizIdx];
  const hasMcqOptions = Boolean(
    currentQuizItem?.options && currentQuizItem.options.length > 0
  );

  // Auto-focus text input whenever switching to a non-MCQ mistake card in idle state
  useEffect(() => {
    if (isQuizActive && currentQuizItem && !hasMcqOptions && quizFeedback === 'idle') {
      const id = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
      return () => window.clearTimeout(id);
    }
  }, [isQuizActive, quizIdx, currentQuizItem, hasMcqOptions, quizFeedback]);

  const handleCheckQuizAnswer = useCallback(
    (candidateAnswer?: string) => {
      if (!currentQuizItem) return;
      const rawCandidate =
        candidateAnswer !== undefined
          ? candidateAnswer
          : currentQuizItem.options && currentQuizItem.options.length > 0
            ? selectedOpt
            : typedInput;

      if (!rawCandidate.trim()) return;

      const acceptedParts = currentQuizItem.correctAnswer
        .split(/\s*\/\s*/)
        .map((s) => normalizeAnswerText(s))
        .filter(Boolean);
      const normCand = normalizeAnswerText(rawCandidate);
      const isMatch =
        normCand === normalizeAnswerText(currentQuizItem.correctAnswer) ||
        acceptedParts.includes(normCand);

      if (isMatch) {
        setQuizFeedback('correct');
        setFixedInSession((c) => c + 1);
        const awarded = resolveMistake(currentQuizItem.id);
        setLastXpAwarded(awarded);
        if (awarded) {
          setSessionXpEarned((x) => x + 15);
          onMascotMood?.('celebrate', 'Tuyệt vời! Bạn vừa xóa thành công 1 lỗi sai (+15 XP)!');
        } else {
          onMascotMood?.('cheer', 'Chính xác! Đã xóa lỗi sai • Ôn lại • +0 XP');
        }
        try {
          confetti({
            particleCount: 38,
            spread: 55,
            origin: { y: 0.72 },
            colors: ['#10B981', '#22C55E', '#F43F5E', '#FB923C'],
          });
        } catch {
          // Ignore confetti errors
        }
      } else {
        setLastXpAwarded(false);
        setQuizFeedback('wrong');
        setMascot('encourage', 'Chưa chính xác! Xem đáp án chuẩn hoặc bấm Enter để sang câu tiếp!');
      }
    },
    [currentQuizItem, selectedOpt, typedInput, resolveMistake, onMascotMood, setMascot]
  );

  const goQuizStep = useCallback(
    (delta: number) => {
      if (quizQueue.length === 0) return;
      const nextIdx = quizIdx + delta;
      if (nextIdx < 0) return;
      if (nextIdx >= quizQueue.length) {
        setIsQuizActive(false);
        if (fixedInSession > 0) {
          completeNode('mock-mistakes', 60);
        }
        return;
      }
      setQuizIdx(nextIdx);
      setSelectedOpt('');
      setFocusedOptionIndex(null);
      setTypedInput('');
      setHintChars(1);
      setQuizFeedback('idle');
      setLastXpAwarded(false);
    },
    [quizQueue.length, quizIdx, fixedInSession, completeNode]
  );

  // Global Keyboard Shortcuts in Mistake Bank Active Quiz
  const optionCount = currentQuizItem?.options?.length ?? 0;

  useStudyShortcuts({
    enabled: isQuizActive && Boolean(currentQuizItem),
    allowEnterInInputs: true,
    optionNavigation:
      hasMcqOptions && optionCount > 0
        ? {
            count: optionCount,
            layout: 'grid-2x2',
            focusedIndex: focusedOptionIndex,
            onFocusChange: setFocusedOptionIndex,
            locked: quizFeedback !== 'idle',
          }
        : undefined,
    onSelectOption: (idx) => {
      if (!currentQuizItem?.options || quizFeedback !== 'idle') return;
      if (idx >= 0 && idx < currentQuizItem.options.length) {
        setFocusedOptionIndex(idx);
        setSelectedOpt(currentQuizItem.options[idx]);
      }
    },
    onSpace: () => {
      if (!currentQuizItem || !hasMcqOptions || !currentQuizItem.options) return;
      if (quizFeedback === 'idle' && focusedOptionIndex !== null) {
        const focusedVal = currentQuizItem.options[focusedOptionIndex];
        if (focusedVal) {
          setSelectedOpt(focusedVal);
          handleCheckQuizAnswer(focusedVal);
        }
      }
    },
    onEnter: () => {
      if (!currentQuizItem) return;
      if (quizFeedback === 'idle') {
        if (hasMcqOptions && currentQuizItem.options && focusedOptionIndex !== null) {
          const focusedVal = currentQuizItem.options[focusedOptionIndex];
          if (focusedVal) {
            setSelectedOpt(focusedVal);
            handleCheckQuizAnswer(focusedVal);
            return;
          }
        }
        handleCheckQuizAnswer();
      } else {
        goQuizStep(1);
      }
    },
    onPrev: () => goQuizStep(-1),
    onNext: () => goQuizStep(1),
    onHint: () => {
      if (!currentQuizItem || hasMcqOptions) return;
      setHintChars((h) => Math.min(currentQuizItem.correctAnswer.length, h + 1));
    },
  });

  const handleAskAiMistake = (m: MistakeItem) => {
    openAiTutorWithPrompt(
      `Giải thích giúp em vì sao câu này em làm sai và mẹo nhớ nhanh để không sai lại trong đề thi KTHP CTD2: "${m.prompt}"`,
      `Kỹ năng: ${m.stage.toUpperCase()} (${m.questionType})\nĐáp án em đã chọn/điền: "${m.userAnswer}"\nĐáp án đúng: "${m.correctAnswer}"\nGiải thích gốc: ${m.explanation || 'Không có'}`
    );
  };

  /* ============================================================================
   * ZERO-SCROLL 100VH ACTIVE RE-PRACTICE QUIZ VIEW
   * ============================================================================ */
  if (isQuizActive && currentQuizItem) {
    const progressPct = Math.round(((quizIdx + 1) / Math.max(1, quizQueue.length)) * 100);
    const hintPrefix = currentQuizItem.correctAnswer.slice(0, hintChars);

    return (
      <div className="mx-auto flex max-w-4xl flex-col justify-center space-y-2.5">
        {/* Compact Quiz Top Strip + 3px Progress Bar */}
        <div className="relative overflow-hidden rounded-2xl border border-rose-200 bg-white px-4 py-2.5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsQuizActive(false)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Danh sách lỗi</span>
              </button>

              <span className="rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-extrabold text-white">
                Câu {quizIdx + 1}/{quizQueue.length}
              </span>

              <span
                className={`rounded-lg border px-2 py-0.5 text-xs font-bold ${
                  STAGE_LABELS[currentQuizItem.stage].pill
                }`}
              >
                {STAGE_LABELS[currentQuizItem.stage].label}
              </span>

              <span className="rounded-lg bg-[#FFF7ED] border border-[#FDBA74] px-2 py-0.5 text-xs font-extrabold text-[#C2410C]">
                Đã xóa: {fixedInSession} ({sessionXpEarned > 0 ? `+${sessionXpEarned} XP` : '+0 XP'})
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={quizIdx === 0}
                onClick={() => goQuizStep(-1)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                ← Trước
              </button>
              <button
                type="button"
                onClick={() => goQuizStep(1)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                {quizIdx + 1 >= quizQueue.length ? 'Kết thúc' : 'Tiếp →'}
              </button>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-rose-100">
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Zero-Scroll Centered Question Card with 2x2 Option Grid */}
        <div className="rounded-2xl border border-rose-300 bg-white p-4 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Lỗi cũ:{' '}
              <strong className="text-rose-600 line-through">{currentQuizItem.userAnswer}</strong>
            </span>
            <span className="font-semibold text-slate-400">{currentQuizItem.questionType}</span>
          </div>

          <p className="mt-2 text-sm sm:text-base font-extrabold leading-snug text-slate-900">
            {currentQuizItem.prompt}
          </p>

          {hasMcqOptions && currentQuizItem.options ? (
            <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {currentQuizItem.options.map((opt, idx) => {
                const isPicked = selectedOpt === opt;
                const isFocused = quizFeedback === 'idle' && focusedOptionIndex === idx;
                const isRight =
                  normalizeAnswerText(opt) ===
                  normalizeAnswerText(currentQuizItem.correctAnswer);

                let cls =
                  'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-rose-300 hover:bg-rose-50/40';
                if (quizFeedback === 'idle' && isFocused && isPicked) {
                  cls =
                    'border-[#FB923C] bg-rose-50 text-rose-950 ring-2 ring-[#FB923C] ring-offset-1';
                } else if (quizFeedback === 'idle' && isFocused) {
                  cls =
                    'border-[#FB923C] bg-[#FFF7ED]/80 text-slate-900 ring-2 ring-[#FB923C] ring-offset-1';
                } else if (quizFeedback === 'idle' && isPicked) {
                  cls = 'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-300';
                } else if (quizFeedback !== 'idle') {
                  if (isRight) {
                    cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-300';
                  } else if (isPicked) {
                    cls = 'border-rose-400 bg-rose-50 text-rose-900';
                  } else {
                    cls = 'border-slate-200 bg-white text-slate-500 opacity-80';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={quizFeedback !== 'idle'}
                    data-focused-option={isFocused ? 'true' : undefined}
                    onClick={() => {
                      setFocusedOptionIndex(idx);
                      setSelectedOpt(opt);
                    }}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs sm:text-sm font-semibold transition cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                        quizFeedback === 'idle' && isPicked
                          ? 'bg-rose-500 text-white'
                          : quizFeedback !== 'idle' && isRight
                            ? 'bg-emerald-600 text-white'
                            : quizFeedback !== 'idle' && isPicked && !isRight
                              ? 'bg-rose-500 text-white'
                              : 'border border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {OPTION_LETTERS[idx] || idx + 1}
                    </span>
                    <span className="flex-1 leading-snug">{opt}</span>
                    {quizFeedback === 'idle' && idx < 4 && (
                      <span className="hidden md:inline-block rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-400">
                        {idx + 1}
                      </span>
                    )}
                    {quizFeedback !== 'idle' && isRight && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                    {quizFeedback === 'wrong' && isPicked && !isRight && (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="mt-3.5 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  readOnly={quizFeedback !== 'idle'}
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  placeholder={`Gõ đáp án đúng (Gợi ý: "${hintPrefix}...")`}
                  className={`min-w-[220px] flex-1 rounded-xl border px-3.5 py-2 text-sm font-semibold outline-none ${
                    quizFeedback === 'correct'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : quizFeedback === 'wrong'
                        ? 'border-rose-400 bg-rose-50 text-rose-900'
                        : 'border-slate-300 bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-100'
                  }`}
                />
                {quizFeedback === 'idle' && (
                  <button
                    type="button"
                    onClick={() =>
                      setHintChars((h) =>
                        Math.min(currentQuizItem.correctAnswer.length, h + 1)
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 cursor-pointer"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>Gợi ý ({hintPrefix}…)</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Compact Inline Check / Feedback Footer */}
          <div className="mt-3.5 border-t border-slate-100 pt-3">
            {quizFeedback === 'idle' ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleAskAiMistake(currentQuizItem)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>Hỏi Foxy AI</span>
                </button>

                <button
                  type="button"
                  disabled={hasMcqOptions ? !selectedOpt : !typedInput.trim()}
                  onClick={() => handleCheckQuizAnswer()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                >
                  <span>Kiểm tra đáp án [Enter]</span>
                </button>
              </div>
            ) : (
              <div
                className={`rounded-xl border px-3.5 py-2.5 ${
                  quizFeedback === 'correct'
                    ? 'border-emerald-300 bg-emerald-50/90'
                    : 'border-rose-200 bg-rose-50/80'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold">
                    {quizFeedback === 'correct' ? (
                      <>
                        <Trophy className="h-4 w-4 text-emerald-600" />
                        <span className="text-emerald-800">
                          {lastXpAwarded
                            ? 'Chính xác! Đã xóa lỗi sai (+15 XP)'
                            : 'Chính xác! Đã xóa lỗi sai • Ôn lại • +0 XP'}
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4 text-rose-600" />
                        <span className="text-rose-800">
                          Đáp án đúng: <span className="underline">{currentQuizItem.correctAnswer}</span>
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAskAiMistake(currentQuizItem)}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      <span>Hỏi AI</span>
                    </button>

                    {quizFeedback === 'wrong' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOpt('');
                          setFocusedOptionIndex(null);
                          setTypedInput('');
                          setQuizFeedback('idle');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Thử lại</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => goQuizStep(1)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-1 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      <span>
                        {quizIdx + 1 >= quizQueue.length ? 'Hoàn tất [Enter]' : 'Câu tiếp [Enter]'}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {currentQuizItem.explanation && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-slate-700">
                    <strong>Giải thích: </strong>
                    {currentQuizItem.explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <ShortcutHintBar
          items={
            hasMcqOptions
              ? ['[↑↓←→] Di chuyển', '[A–D / 1–4] Chọn', '[Enter] Xác nhận / Tiếp theo']
              : ['[Enter] Xác nhận / Tiếp theo', '[Alt+H] Gợi ý chữ', '[←→] Chuyển câu']
          }
        />
      </div>
    );
  }

  /* ============================================================================
   * MISTAKE BANK OVERVIEW & FILTERABLE LIST VIEW
   * ============================================================================ */
  return (
    <div className="space-y-4">
      {/* Compact Top KPI + Filter Card */}
      <div className="rounded-2xl border border-rose-200 bg-gradient-to-r from-white via-rose-50/50 to-emerald-50/60 p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] border border-[#FDBA74] px-2.5 py-0.5 text-[11px] font-extrabold text-[#C2410C]">
              <Sparkles className="h-3 w-3 text-[#FB923C]" />
              Cross-Stage Mistake Bank • +15 XP mỗi lỗi xóa
            </span>
            <h2 className="mt-1 text-lg sm:text-xl font-black text-slate-900">
              Ngân Hàng Lỗi Sai Cá Nhân
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-center">
              <span className="text-base font-black text-rose-600">{unresolvedTotal}</span>
              <span className="ml-1.5 text-xs font-bold text-slate-500">Chưa sửa</span>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-center">
              <span className="text-base font-black text-emerald-600">{resolvedTotal}</span>
              <span className="ml-1.5 text-xs font-bold text-slate-500">Đã sửa ✓</span>
            </div>
            <button
              type="button"
              disabled={unresolvedInSkill.length === 0}
              onClick={() => startRepracticeQuiz()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-white" />
              <span>Luyện xóa {unresolvedInSkill.length} lỗi ngay</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 border-t border-rose-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="mr-0.5 h-3.5 w-3.5 text-slate-400" />
            {SKILL_TABS.map((tab) => {
              const count = mistakes.filter(
                (m) =>
                  (tab.id === 'all' || m.stage === tab.id) &&
                  (statusFilter === 'all'
                    ? true
                    : statusFilter === 'resolved'
                      ? Boolean(m.resolved)
                      : !m.resolved)
              ).length;
              const active = skillFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSkillFilter(tab.id)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'border-rose-500 bg-rose-500 text-white shadow-2xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-rose-300'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 text-[10px] font-extrabold ${
                      active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {(
              [
                { id: 'unresolved', label: 'Cần sửa' },
                { id: 'resolved', label: 'Đã sửa ✓' },
                { id: 'all', label: 'Tất cả' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mistake Cards List */}
      {filteredMistakes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-emerald-300 bg-white/90 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h3 className="mt-3 text-base sm:text-lg font-extrabold text-slate-900">
            {mistakes.length === 0
              ? 'Chưa có lỗi sai nào được ghi nhận!'
              : 'Tuyệt vời! Bạn đã xử lý sạch các lỗi sai trong mục này!'}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs sm:text-sm text-slate-600">
            {mistakes.length === 0
              ? 'Hãy thử sức với một bài Thi thử Full Test 100đ hoặc luyện tập các Chặng 1–4 để hệ thống tự động bắt lỗi giúp bạn.'
              : 'Đổi bộ lọc sang "Đã sửa ✓" để xem lại lịch sử tiến bộ hoặc vào phòng thi thử đề mới.'}
          </p>
          <button
            type="button"
            onClick={onJumpToFullTest}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-rose-600 cursor-pointer"
          >
            <span>Vào Phòng Thi Thử Full Test</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredMistakes.map((item) => {
            const stageMeta = STAGE_LABELS[item.stage] ?? STAGE_LABELS.mock;
            const isRevealed = Boolean(item.resolved || revealedIds[item.id]);

            return (
              <div
                key={item.id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-2xs transition ${
                  item.resolved ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold ${stageMeta.pill}`}
                      >
                        {stageMeta.label}
                      </span>
                      {item.unit && (
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          U{item.unit}
                        </span>
                      )}
                      {item.resolved && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" />
                          Đã sửa
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] text-slate-400">
                      {new Date(item.timestamp).toLocaleDateString('vi-VN')}
                    </span>
                  </div>

                  <p className="mt-2 text-sm font-bold text-slate-900 leading-snug">
                    {item.prompt}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-rose-800">
                      <span className="font-semibold">Sai: </span>
                      <span className="font-bold line-through">{item.userAnswer}</span>
                    </div>

                    {isRevealed ? (
                      <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-800">
                        <span className="font-semibold">Đúng: </span>
                        <span className="font-extrabold">{item.correctAnswer}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRevealedIds((p) => ({ ...p, [item.id]: true }))}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Hiện đáp án</span>
                      </button>
                    )}
                  </div>

                  {isRevealed && item.explanation && (
                    <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-700">
                      <strong className="text-emerald-800">Giải thích: </strong>
                      {item.explanation}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-2.5">
                  {!item.resolved && (
                    <button
                      type="button"
                      onClick={() => startRepracticeQuiz([item])}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-2xs hover:bg-rose-600 cursor-pointer"
                    >
                      <Play className="h-3 w-3 fill-white" />
                      <span>Làm lại câu này</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleAskAiMistake(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    <span>Hỏi AI giải thích lỗi sai này</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
