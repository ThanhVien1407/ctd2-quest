import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CornerDownLeft,
  HelpCircle,
  LayoutGrid,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import type { MascotMood } from '../../../types/app';
import {
  WRITING_QUIZ_DECKS,
  WRITING_QUIZ_QUESTIONS,
  type WritingQuizDeck,
  type WritingQuizQuestion,
} from '../../../data/writingData';

const QUIZ_STORAGE_KEY = 'ctd2_writing_quizzes_v1';
const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

interface QuestionAttempt {
  graded: boolean;
  isCorrect: boolean;
  xpAwarded?: number;
  singlePick?: number;
  multiPicks?: number[];
  matchingPicks?: Record<number, string>;
}

interface WritingQuizModeProps {
  onNotifyMascot?: (mood: MascotMood, message?: string) => void;
  onProgressChange?: (pct: number, label: string) => void;
}

export function WritingQuizMode({ onNotifyMascot, onProgressChange }: WritingQuizModeProps) {
  const {
    addXp,
    hasClaimedXp,
    completeNode,
    completedNodes,
    recordMistake,
    setMascot,
    openAiTutorWithPrompt,
  } = useApp();

  const [activeDeckId, setActiveDeckId] = useState<WritingQuizDeck['id']>('hedging-lms');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [showJumpPopover, setShowJumpPopover] = useState<boolean>(false);

  const [attempts, setAttempts] = useState<Record<string, QuestionAttempt>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(QUIZ_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, QuestionAttempt>) : {};
    } catch {
      return {};
    }
  });

  // Draft selections & keyboard arrow focus before 1st Enter / Check
  const [draftSingle, setDraftSingle] = useState<number | null>(null);
  const [draftMulti, setDraftMulti] = useState<number[]>([]);
  const [draftMatching, setDraftMatching] = useState<Record<number, string>>({});
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(attempts));
    } catch {
      // Ignore quota errors
    }
  }, [attempts]);

  const notify = useCallback(
    (mood: MascotMood, msg: string) => {
      setMascot(mood, msg);
      onNotifyMascot?.(mood, msg);
    },
    [setMascot, onNotifyMascot]
  );

  const activeDeck = useMemo(
    () => WRITING_QUIZ_DECKS.find((d) => d.id === activeDeckId) || WRITING_QUIZ_DECKS[0],
    [activeDeckId]
  );

  const deckQuestions = useMemo(
    () => WRITING_QUIZ_QUESTIONS.filter((q) => q.deckId === activeDeck.id),
    [activeDeck.id]
  );

  const safeIdx = Math.min(currentIdx, Math.max(0, deckQuestions.length - 1));
  const question: WritingQuizQuestion = deckQuestions[safeIdx];
  const currentAttempt = attempts[question.id];

  useEffect(() => {
    setFocusedOptionIndex(null);
    if (currentAttempt) {
      setDraftSingle(currentAttempt.singlePick ?? null);
      setDraftMulti(currentAttempt.multiPicks ?? []);
      setDraftMatching(currentAttempt.matchingPicks ?? {});
    } else {
      setDraftSingle(null);
      setDraftMulti([]);
      setDraftMatching({});
    }
  }, [question.id, currentAttempt]);

  const matchingChoices = useMemo(() => {
    if (question.type !== 'matching' || !question.matchingPairs) return [];
    return [...question.matchingPairs.map((p) => p.right)].sort((a, b) => a.localeCompare(b));
  }, [question]);

  const deckStats = useMemo(() => {
    const map: Record<string, { answered: number; correct: number; total: number }> = {};
    for (const d of WRITING_QUIZ_DECKS) {
      const qs = WRITING_QUIZ_QUESTIONS.filter((q) => q.deckId === d.id);
      let answered = 0;
      let correct = 0;
      for (const q of qs) {
        const att = attempts[q.id];
        if (att?.graded) {
          answered++;
          if (att.isCorrect) correct++;
        }
      }
      map[d.id] = { answered, correct, total: qs.length };
    }
    return map;
  }, [attempts]);

  const activeStat = deckStats[activeDeck.id] || {
    answered: 0,
    correct: 0,
    total: deckQuestions.length,
  };

  const progressPct =
    activeStat.total > 0 ? Math.round((activeStat.answered / activeStat.total) * 100) : 0;

  useEffect(() => {
    onProgressChange?.(
      progressPct,
      `${activeStat.correct}/${activeStat.total} đúng`
    );
  }, [progressPct, activeStat.correct, activeStat.total, onProgressChange]);

  const checkMilestoneCompletion = useCallback(
    (nextAttempts: Record<string, QuestionAttempt>) => {
      const totalCorrect = Object.values(nextAttempts).filter((a) => a.graded && a.isCorrect).length;
      const deckQs = WRITING_QUIZ_QUESTIONS.filter((q) => q.deckId === activeDeck.id);
      const allDeckAnswered = deckQs.every((q) => nextAttempts[q.id]?.graded);
      if ((allDeckAnswered || totalCorrect >= 15) && !completedNodes.includes('write-hedging')) {
        completeNode('write-hedging', activeDeck.xpReward);
      }
    },
    [activeDeck.id, activeDeck.xpReward, completeNode, completedNodes]
  );

  const handleCheckSingle = useCallback(
    (explicitIdx?: number) => {
      if (currentAttempt?.graded) return;
      const pickedIdx = explicitIdx !== undefined ? explicitIdx : draftSingle;
      if (pickedIdx === null || pickedIdx === undefined) {
        notify('think', 'Hãy chọn 1 đáp án (phím A–D / 1–4 hoặc mũi tên) trước khi nhấn Enter nhé!');
        return;
      }

      const isCorrect = pickedIdx === question.correctIndex;
      let xpAwarded = 0;
      if (isCorrect) {
        const awarded = addXp(
          10,
          `Đúng ${question.numberLabel} (${activeDeck.title})`,
          `writing:quiz:${question.id}`
        );
        xpAwarded = awarded ? 10 : 0;
      }

      const nextAttempt: QuestionAttempt = {
        graded: true,
        isCorrect,
        xpAwarded,
        singlePick: pickedIdx,
      };
      const nextMap = { ...attempts, [question.id]: nextAttempt };
      setAttempts(nextMap);

      if (!isCorrect) {
        const opts = question.options ?? [];
        recordMistake({
          stage: 'writing',
          unit: question.unit,
          questionType:
            question.type === 'true-false' ? 'Writing & Hedging True/False' : 'Writing & Hedging MCQ',
          prompt: question.prompt,
          options: opts,
          userAnswer: opts[pickedIdx] ?? String(pickedIdx),
          correctAnswer: opts[question.correctIndex ?? 0] ?? '',
          explanation: question.explanationVi,
        });
        notify('encourage', 'Chưa chính xác! Đã lưu vào Ngân hàng lỗi sai để ôn lại.');
      }

      checkMilestoneCompletion(nextMap);
    },
    [
      activeDeck.title,
      addXp,
      attempts,
      checkMilestoneCompletion,
      currentAttempt?.graded,
      draftSingle,
      notify,
      question,
      recordMistake,
    ]
  );

  const handleToggleMulti = useCallback(
    (optionIdx: number) => {
      if (currentAttempt?.graded) return;
      const maxPick = question.selectCount ?? 3;
      setDraftMulti((prev) => {
        if (prev.includes(optionIdx)) {
          return prev.filter((i) => i !== optionIdx);
        }
        if (prev.length >= maxPick) {
          return [...prev.slice(1), optionIdx];
        }
        return [...prev, optionIdx];
      });
    },
    [currentAttempt?.graded, question.selectCount]
  );

  const handleGradeMulti = useCallback(() => {
    if (currentAttempt?.graded) return;
    const expected = [...(question.correctIndices ?? [])].sort((a, b) => a - b);
    const picked = [...draftMulti].sort((a, b) => a - b);
    if (picked.length < (question.selectCount ?? 3)) {
      notify('think', `Hãy chọn đủ ${question.selectCount ?? 3} đáp án trước khi kiểm tra nhé!`);
      return;
    }

    const isCorrect =
      picked.length === expected.length && picked.every((val, idx) => val === expected[idx]);

    let xpAwarded = 0;
    if (isCorrect) {
      const awarded = addXp(
        15,
        `Chọn chuẩn 3 câu Hedging (${question.numberLabel})`,
        `writing:quiz:${question.id}`
      );
      xpAwarded = awarded ? 15 : 0;
    }

    const nextAttempt: QuestionAttempt = {
      graded: true,
      isCorrect,
      xpAwarded,
      multiPicks: picked,
    };
    const nextMap = { ...attempts, [question.id]: nextAttempt };
    setAttempts(nextMap);

    if (!isCorrect) {
      const opts = question.options ?? [];
      recordMistake({
        stage: 'writing',
        unit: question.unit,
        questionType: 'Hedging Multi-Select (Choose 3)',
        prompt: question.prompt,
        userAnswer: picked.map((i) => opts[i]).join(' | '),
        correctAnswer: expected.map((i) => opts[i]).join(' | '),
        explanation: question.explanationVi,
      });
      notify('encourage', 'Một vài lựa chọn chưa được hedge chuẩn xác. Xem giải thích bên dưới nhé!');
    }

    checkMilestoneCompletion(nextMap);
  }, [
    addXp,
    attempts,
    checkMilestoneCompletion,
    currentAttempt?.graded,
    draftMulti,
    notify,
    question,
    recordMistake,
  ]);

  const handleGradeMatching = useCallback(() => {
    if (currentAttempt?.graded || !question.matchingPairs) return;
    const pairs = question.matchingPairs;
    const answeredCount = Object.keys(draftMatching).filter((k) => Boolean(draftMatching[Number(k)])).length;
    if (answeredCount < pairs.length) {
      notify('think', `Hãy chọn đủ cả ${pairs.length} cặp chức năng trước khi kiểm tra nhé!`);
      return;
    }

    const isCorrect = pairs.every((p, idx) => draftMatching[idx] === p.right);
    let xpAwarded = 0;
    if (isCorrect) {
      const awarded = addXp(
        20,
        `Nối chuẩn 5 chức năng Hedging (${question.numberLabel})`,
        `writing:quiz:${question.id}`
      );
      xpAwarded = awarded ? 20 : 0;
    }

    const nextAttempt: QuestionAttempt = {
      graded: true,
      isCorrect,
      xpAwarded,
      matchingPicks: { ...draftMatching },
    };
    const nextMap = { ...attempts, [question.id]: nextAttempt };
    setAttempts(nextMap);

    if (!isCorrect) {
      recordMistake({
        stage: 'writing',
        unit: question.unit,
        questionType: 'Hedging Function Matching',
        prompt: question.prompt,
        userAnswer: pairs
          .map((p, idx) => `${p.left} → ${draftMatching[idx] || '?'}`)
          .join(' ; '),
        correctAnswer: pairs.map((p) => `${p.left} → ${p.right}`).join(' ; '),
        explanation: question.explanationVi,
      });
      notify('encourage', 'Có cặp chức năng Hedging bị nhầm. Đối chiếu đáp án xanh nhé!');
    }

    checkMilestoneCompletion(nextMap);
  }, [
    addXp,
    attempts,
    checkMilestoneCompletion,
    currentAttempt?.graded,
    draftMatching,
    notify,
    question,
    recordMistake,
  ]);

  const goPrev = useCallback(() => {
    setShowJumpPopover(false);
    setFocusedOptionIndex(null);
    setCurrentIdx((i) => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    setShowJumpPopover(false);
    setFocusedOptionIndex(null);
    setCurrentIdx((i) => Math.min(deckQuestions.length - 1, i + 1));
  }, [deckQuestions.length]);

  // Support key '5' / 'KeyE' specifically for 5-option multi-select questions (Hedging Q5-Q9)
  useEffect(() => {
    if (question.type !== 'multi') return;
    const onKey5 = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const active = document.activeElement as HTMLElement | null;
      if (
        active &&
        (active.tagName === 'TEXTAREA' ||
          active.tagName === 'INPUT' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable ||
          active.closest('[data-ai-tutor-drawer="true"]') ||
          active.closest('[data-ignore-shortcuts="true"]'))
      ) {
        return;
      }
      const isFifthKey =
        e.code === 'KeyE' ||
        (!e.shiftKey && (e.key === '5' || e.code === 'Digit5' || e.code === 'Numpad5'));
      if (isFifthKey && (question.options?.length ?? 0) >= 5 && !currentAttempt?.graded) {
        e.preventDefault();
        setFocusedOptionIndex(4);
        handleToggleMulti(4);
      }
    };
    window.addEventListener('keydown', onKey5);
    return () => window.removeEventListener('keydown', onKey5);
  }, [question, currentAttempt?.graded, handleToggleMulti]);

  const isGraded = Boolean(currentAttempt?.graded);
  const isMatchingQuestion = question.type === 'matching';
  const currentOptionCount = question.options?.length ?? 0;
  const is2x2Grid = currentOptionCount >= 3;

  // Global Study Shortcuts: 4-arrow option focus, A-D / 1-4 select, Enter/Space confirm -> 2nd Enter advance
  useStudyShortcuts({
    enabled: true,
    optionNavigation: {
      count: currentOptionCount,
      layout: is2x2Grid ? 'grid-2x2' : 'list',
      focusedIndex: focusedOptionIndex,
      onFocusChange: setFocusedOptionIndex,
      locked: isGraded || isMatchingQuestion,
    },
    onSelectOption: (index) => {
      if (isGraded) return;
      if (index < 0 || index >= currentOptionCount) return;
      setFocusedOptionIndex(index);
      if (question.type === 'single' || question.type === 'true-false') {
        setDraftSingle(index);
      } else if (question.type === 'multi') {
        handleToggleMulti(index);
      }
    },
    onSpace: () => {
      if (isGraded || isMatchingQuestion) return;
      if (focusedOptionIndex === null || focusedOptionIndex >= currentOptionCount) return;
      if (question.type === 'single' || question.type === 'true-false') {
        if (draftSingle !== focusedOptionIndex) {
          setDraftSingle(focusedOptionIndex);
        } else {
          handleCheckSingle(focusedOptionIndex);
        }
      } else if (question.type === 'multi') {
        handleToggleMulti(focusedOptionIndex);
      }
    },
    onEnter: () => {
      if (isGraded) {
        if (safeIdx < deckQuestions.length - 1) {
          goNext();
        }
        return;
      }
      if (question.type === 'single' || question.type === 'true-false') {
        const targetIdx = focusedOptionIndex !== null ? focusedOptionIndex : draftSingle;
        if (targetIdx !== null) {
          setDraftSingle(targetIdx);
          handleCheckSingle(targetIdx);
        } else {
          handleCheckSingle();
        }
      } else if (question.type === 'multi') {
        const needed = question.selectCount ?? 3;
        if (draftMulti.length >= needed) {
          handleGradeMulti();
        } else if (focusedOptionIndex !== null && focusedOptionIndex < currentOptionCount) {
          handleToggleMulti(focusedOptionIndex);
        } else {
          handleGradeMulti();
        }
      } else if (question.type === 'matching') {
        handleGradeMatching();
      }
    },
    onPrev: goPrev,
    onNext: goNext,
  });

  const handleResetDeck = () => {
    setAttempts((prev) => {
      const copy = { ...prev };
      for (const q of deckQuestions) {
        delete copy[q.id];
      }
      return copy;
    });
    setCurrentIdx(0);
    setFocusedOptionIndex(null);
    setDraftSingle(null);
    setDraftMulti([]);
    setDraftMatching({});
    setShowJumpPopover(false);
    notify('cheer', `Đã làm mới bộ đề "${activeDeck.title}"!`);
  };

  const handleRetryCurrent = () => {
    setAttempts((prev) => {
      const copy = { ...prev };
      delete copy[question.id];
      return copy;
    });
    setFocusedOptionIndex(null);
    setDraftSingle(null);
    setDraftMulti([]);
    setDraftMatching({});
  };

  const handleAskAiQuestion = () => {
    const optsText = question.options
      ? question.options.join('\n')
      : question.matchingPairs
      ? question.matchingPairs.map((p) => `- ${p.left}: ${p.right}`).join('\n')
      : '';

    const promptForAi = `Giải thích chi tiết câu hỏi Writing / Hedging môn Tiếng Anh CTD2 (UEH) sau đây:

[${activeDeck.title} – ${question.numberLabel}]
Câu hỏi: ${question.prompt}
${optsText}

Giải thích ngắn gọn tại sao đáp án đúng là tối ưu theo văn phong học thuật C1 và tại sao các phương án nhiễu lại sai.`;

    openAiTutorWithPrompt(promptForAi);
  };

  const canCheckNow =
    !currentAttempt?.graded &&
    ((question.type === 'single' || question.type === 'true-false')
      ? draftSingle !== null
      : question.type === 'multi'
      ? draftMulti.length === (question.selectCount ?? 3)
      : Object.keys(draftMatching).filter((k) => Boolean(draftMatching[Number(k)])).length ===
        (question.matchingPairs?.length ?? 0));

  return (
    <div className="space-y-2.5">
      {/* Compact Single-Row Quiz Deck & Jump Sub-Toolbar */}
      <div className="relative rounded-2xl bg-white border border-slate-200/90 px-3 py-2 shadow-2xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <select
            value={activeDeck.id}
            onChange={(e) => {
              setActiveDeckId(e.target.value as WritingQuizDeck['id']);
              setCurrentIdx(0);
              setShowJumpPopover(false);
            }}
            aria-label="Chọn bộ câu hỏi Quiz Writing"
            className="rounded-xl border border-orange-200 bg-[#FFF7ED]/70 px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:border-[#FB923C] focus:outline-none cursor-pointer max-w-full sm:max-w-md truncate"
          >
            {WRITING_QUIZ_DECKS.map((d) => {
              const st = deckStats[d.id] || { answered: 0, correct: 0, total: d.questionCount };
              return (
                <option key={d.id} value={d.id}>
                  {d.title} ({st.correct}/{st.total} đúng)
                </option>
              );
            })}
          </select>

          <span className="hidden sm:inline-flex items-center rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1 text-[11px] font-bold text-emerald-800">
            Đúng {activeStat.correct}/{activeStat.total}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Question Jump Popover Trigger */}
          <button
            type="button"
            onClick={() => setShowJumpPopover((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 hover:bg-orange-50/60 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#FB923C]" />
            <span>
              {safeIdx + 1}/{deckQuestions.length}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={goPrev}
            disabled={safeIdx <= 0}
            className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            title="Câu trước (←)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={safeIdx >= deckQuestions.length - 1}
            className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            title="Câu tiếp (→)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleResetDeck}
            className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 p-1.5 text-slate-600 transition-colors cursor-pointer"
            title="Làm lại bộ đề này"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Floating Question Navigator Grid Popover (zero vertical height impact!) */}
        <AnimatePresence>
          {showJumpPopover && (
            <motion.div
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.14 }}
              className="absolute right-3 top-full mt-1.5 z-30 w-72 sm:w-96 rounded-2xl bg-white border border-orange-200 p-3 shadow-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-700">
                  Chọn nhanh câu hỏi ({activeStat.answered}/{activeStat.total} đã làm)
                </span>
                <button
                  type="button"
                  onClick={() => setShowJumpPopover(false)}
                  className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  Đóng
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
                {deckQuestions.map((q, idx) => {
                  const att = attempts[q.id];
                  const isCurr = idx === safeIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setCurrentIdx(idx);
                        setShowJumpPopover(false);
                      }}
                      className={`h-7 min-w-7 px-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                        isCurr
                          ? 'bg-slate-900 text-white ring-2 ring-[#FB923C]'
                          : att?.graded
                          ? att.isCorrect
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-rose-100 text-rose-800 border border-rose-300'
                          : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-orange-300'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Zero-Scroll Eye-Level Quiz Card */}
      <div className="rounded-2xl bg-white border border-orange-200/90 shadow-sm overflow-hidden">
        {/* Slim Card Meta Bar */}
        <div className="flex items-center justify-between gap-2 px-3.5 sm:px-5 py-2 bg-gradient-to-r from-[#FFF7ED] via-white to-emerald-50/50 border-b border-orange-100">
          <div className="flex items-center gap-2 min-w-0">
            <span className="rounded-lg bg-gradient-to-r from-[#FB923C] to-amber-500 px-2 py-0.5 text-[11px] font-bold text-white shrink-0">
              {question.numberLabel}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 shrink-0">
              Unit {question.unit}
            </span>
            <span className="text-[11px] font-medium text-slate-500 truncate">
              {question.type === 'multi'
                ? `Chọn ${question.selectCount ?? 3} đáp án đúng`
                : question.type === 'matching'
                ? 'Nối 5 chức năng Hedging'
                : question.type === 'true-false'
                ? 'Đúng / Sai'
                : 'Trắc nghiệm 1 đáp án'}
            </span>
          </div>

          <span
            className={`text-[11px] font-bold shrink-0 ${
              (currentAttempt?.xpAwarded ?? 0) > 0
                ? 'text-emerald-700'
                : hasClaimedXp(`writing:quiz:${question.id}`)
                ? 'text-slate-400'
                : 'text-emerald-700'
            }`}
          >
            {(currentAttempt?.xpAwarded ?? 0) > 0
              ? `Đã nhận +${currentAttempt.xpAwarded} XP`
              : hasClaimedXp(`writing:quiz:${question.id}`)
              ? 'Ôn lại • +0 XP'
              : `+${question.type === 'matching' ? 20 : question.type === 'multi' ? 15 : 10} XP`}
          </span>
        </div>

        <div className="p-3.5 sm:p-4 space-y-3">
          {/* Prompt */}
          <h4 className="text-xs sm:text-[15px] font-bold text-slate-800 leading-snug">
            {question.prompt}
          </h4>

          {/* TYPE 1 & 2: SINGLE-CHOICE & TRUE/FALSE — 2x2 ZERO-SCROLL GRID */}
          {(question.type === 'single' || question.type === 'true-false') && question.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {question.options.map((opt, idx) => {
                const graded = Boolean(currentAttempt?.graded);
                const isSelected = graded
                  ? currentAttempt?.singlePick === idx
                  : draftSingle === idx;
                const isFocused = !graded && focusedOptionIndex === idx;
                const isAnswer = question.correctIndex === idx;

                let styleClass = isSelected
                  ? 'bg-[#FFF7ED] border-[#FB923C] text-slate-900 ring-2 ring-orange-200/80'
                  : isFocused
                  ? 'bg-[#FFF7ED]/70 border-[#FB923C] text-slate-900 ring-2 ring-[#FB923C] ring-offset-1'
                  : 'bg-white border-slate-200 hover:border-orange-300 hover:bg-[#FFF7ED]/40 text-slate-800';

                if (isSelected && isFocused) {
                  styleClass =
                    'bg-[#FFF7ED] border-[#FB923C] text-slate-900 ring-2 ring-[#FB923C] ring-offset-1';
                }

                if (graded) {
                  if (isAnswer) {
                    styleClass =
                      'bg-emerald-50 border-emerald-400 text-emerald-950 ring-1 ring-emerald-300';
                  } else if (isSelected && !isAnswer) {
                    styleClass = 'bg-rose-50 border-rose-400 text-rose-950';
                  } else {
                    styleClass = 'bg-slate-50/60 border-slate-200 text-slate-500';
                  }
                }

                // Strip leading "a. ", "b. " if present so badge looks clean without duplicate prefix
                const cleanText = opt.replace(/^[a-e]\.\s+/i, '');

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={graded}
                    data-focused-option={isFocused ? 'true' : undefined}
                    onClick={() => {
                      setFocusedOptionIndex(idx);
                      setDraftSingle(idx);
                    }}
                    onDoubleClick={() => handleCheckSingle(idx)}
                    className={`w-full text-left rounded-xl border px-3 py-2 sm:py-2.5 text-xs sm:text-[13px] font-medium flex items-center justify-between gap-2.5 transition-all ${
                      graded ? 'cursor-default' : 'cursor-pointer'
                    } ${styleClass}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold border transition-colors ${
                          graded
                            ? isAnswer
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : isSelected
                              ? 'bg-rose-600 border-rose-600 text-white'
                              : 'bg-slate-100 border-slate-200 text-slate-500'
                            : isSelected || isFocused
                            ? 'bg-[#FB923C] border-[#FB923C] text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="leading-snug">{cleanText}</span>
                    </div>
                    {graded && isAnswer && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    {graded && isSelected && !isAnswer && (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* TYPE 3: MULTI-SELECT (CHOOSE THREE) — COMPACT 2-COL GRID */}
          {question.type === 'multi' && question.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {question.options.map((opt, idx) => {
                const graded = Boolean(currentAttempt?.graded);
                const isPicked = draftMulti.includes(idx);
                const isFocused = !graded && focusedOptionIndex === idx;
                const isAnswer = (question.correctIndices ?? []).includes(idx);

                let styleClass = isPicked
                  ? 'bg-[#FFF7ED] border-[#FB923C] text-slate-900 ring-1 ring-orange-200'
                  : isFocused
                  ? 'bg-[#FFF7ED]/70 border-[#FB923C] text-slate-900 ring-2 ring-[#FB923C] ring-offset-1'
                  : 'bg-white border-slate-200 hover:border-orange-300 text-slate-800';

                if (isPicked && isFocused) {
                  styleClass =
                    'bg-[#FFF7ED] border-[#FB923C] text-slate-900 ring-2 ring-[#FB923C] ring-offset-1';
                }

                if (graded) {
                  if (isAnswer && isPicked) {
                    styleClass =
                      'bg-emerald-50 border-emerald-400 text-emerald-950 ring-1 ring-emerald-300';
                  } else if (isAnswer && !isPicked) {
                    styleClass =
                      'bg-emerald-50/60 border-emerald-400 border-dashed text-emerald-900';
                  } else if (!isAnswer && isPicked) {
                    styleClass = 'bg-rose-50 border-rose-400 text-rose-950';
                  } else {
                    styleClass = 'bg-slate-50/60 border-slate-200 text-slate-500';
                  }
                }

                const cleanText = opt.replace(/^[a-e]\.\s+/i, '');

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={graded}
                    data-focused-option={isFocused ? 'true' : undefined}
                    onClick={() => {
                      setFocusedOptionIndex(idx);
                      handleToggleMulti(idx);
                    }}
                    className={`w-full text-left rounded-xl border px-3 py-2 text-xs font-medium flex items-center justify-between gap-2 transition-all ${
                      graded ? 'cursor-default' : 'cursor-pointer'
                    } ${styleClass}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold border ${
                          isPicked
                            ? graded
                              ? isAnswer
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-rose-600 border-rose-600 text-white'
                              : 'bg-[#FB923C] border-[#FB923C] text-white'
                            : 'bg-white border-slate-300 text-slate-500'
                        }`}
                      >
                        {isPicked ? <Check className="w-3 h-3" /> : idx + 1}
                      </span>
                      <span className="leading-snug">
                        <strong className="mr-1">{OPTION_LETTERS[idx]}.</strong>
                        {cleanText}
                      </span>
                    </div>
                    {graded && isAnswer && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* TYPE 4: MATCHING (HEDGING Q10) — COMPACT 5 ROWS */}
          {question.type === 'matching' && question.matchingPairs && (
            <div className="space-y-1.5">
              {question.matchingPairs.map((pair, idx) => {
                const graded = Boolean(currentAttempt?.graded);
                const chosen = draftMatching[idx] ?? '';
                const rowCorrect = chosen === pair.right;

                return (
                  <div
                    key={idx}
                    className={`rounded-xl border px-3 py-1.5 ${
                      graded
                        ? rowCorrect
                          ? 'bg-emerald-50/70 border-emerald-300'
                          : 'bg-rose-50/70 border-rose-300'
                        : 'bg-slate-50/70 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-slate-800">
                        {idx + 1}. {pair.left}
                      </span>
                      <select
                        disabled={graded}
                        value={chosen}
                        onChange={(e) =>
                          setDraftMatching((prev) => ({ ...prev, [idx]: e.target.value }))
                        }
                        className="sm:w-76 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 focus:border-[#FB923C] focus:outline-none"
                      >
                        <option value="">-- Chọn câu Hedging --</option>
                        {matchingChoices.map((ch) => (
                          <option key={ch} value={ch}>
                            {ch}
                          </option>
                        ))}
                      </select>
                    </div>
                    {graded && !rowCorrect && (
                      <p className="text-[11px] font-semibold text-emerald-800 mt-0.5">
                        ✓ Đúng: “{pair.right}”
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* INLINE FOOTER: CHECK BAR (UNGRADED) OR COMPACT EXPLANATION + NEXT BAR (GRADED) */}
          {!currentAttempt?.graded ? (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
              <span className="text-[11px] font-medium text-slate-500">
                {question.type === 'multi'
                  ? `Đã chọn ${draftMulti.length}/${question.selectCount ?? 3} đáp án`
                  : question.type === 'matching'
                  ? `Đã nối ${
                      Object.keys(draftMatching).filter((k) => Boolean(draftMatching[Number(k)]))
                        .length
                    }/${question.matchingPairs?.length ?? 5} cặp`
                  : draftSingle !== null
                  ? `Đã chọn phương án [${OPTION_LETTERS[draftSingle]}] — Nhấn Enter để kiểm tra`
                  : focusedOptionIndex !== null
                  ? `Đang trỏ vào [${OPTION_LETTERS[focusedOptionIndex]}] — Nhấn Enter để xác nhận`
                  : 'Dùng ↑↓←→ di chuyển hoặc bấm A–D / 1–4 để chọn'}
              </span>

              <button
                type="button"
                disabled={!canCheckNow}
                onClick={() => {
                  if (question.type === 'single' || question.type === 'true-false') {
                    handleCheckSingle();
                  } else if (question.type === 'multi') {
                    handleGradeMulti();
                  } else {
                    handleGradeMatching();
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-amber-500 hover:from-orange-500 hover:to-amber-600 disabled:opacity-40 px-4 py-2 text-xs font-bold text-white shadow-xs transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Kiểm tra đáp án
                <CornerDownLeft className="w-3 h-3 opacity-80" />
              </button>
            </div>
          ) : (
            <div
              className={`rounded-xl border px-3.5 py-2.5 space-y-2 ${
                currentAttempt.isCorrect
                  ? 'bg-emerald-50/80 border-emerald-300'
                  : 'bg-[#FFF7ED] border-orange-300'
              }`}
            >
              <div className="max-h-24 overflow-y-auto pr-1 space-y-1">
                <div className="flex items-center gap-1.5">
                  {currentAttempt.isCorrect ? (
                    <>
                      <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-xs font-bold text-emerald-900">
                        Chính xác! Chuẩn kiến thức UEH LMS.{' '}
                        <span className="ml-1 inline-flex rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700 border border-emerald-200">
                          {(currentAttempt.xpAwarded ?? 0) > 0
                            ? `+${currentAttempt.xpAwarded} XP`
                            : 'Ôn lại • +0 XP'}
                        </span>
                      </span>
                    </>
                  ) : (
                    <>
                      <HelpCircle className="w-4 h-4 text-[#FB923C] shrink-0" />
                      <span className="text-xs font-bold text-orange-950">
                        Chưa đúng — Đã lưu vào Ngân hàng lỗi sai (Stage 5)!
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong>Giải thích:</strong> {question.explanationVi}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-black/5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleAskAiQuestion}
                    className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-300 px-2.5 py-1 text-[11px] font-bold text-emerald-800 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-600" />
                    Hỏi Foxy AI
                  </button>

                  {!currentAttempt.isCorrect && (
                    <button
                      type="button"
                      onClick={handleRetryCurrent}
                      className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-orange-50 border border-orange-300 px-2.5 py-1 text-[11px] font-bold text-orange-900 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Thử lại
                    </button>
                  )}
                </div>

                {safeIdx < deckQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
                  >
                    Câu tiếp theo
                    <CornerDownLeft className="w-3 h-3 opacity-80" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleResetDeck}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Hoàn tất • Luyện lại bộ đề
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subtle Desktop Keyboard Shortcuts Hint Bar */}
      <ShortcutHintBar
        items={[
          '[↑↓←→] Di chuyển',
          question.type === 'multi' ? '[A–E / 1–5] Chọn' : '[A–D / 1–4] Chọn',
          '[Enter] Xác nhận / Tiếp theo',
        ]}
      />
    </div>
  );
}
