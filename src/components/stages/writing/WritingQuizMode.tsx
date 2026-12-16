import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { MascotMood } from '../../../types/app';
import {
  WRITING_QUIZ_DECKS,
  WRITING_QUIZ_QUESTIONS,
  type WritingQuizDeck,
  type WritingQuizQuestion,
} from '../../../data/writingData';

const QUIZ_STORAGE_KEY = 'ctd2_writing_quizzes_v1';

interface QuestionAttempt {
  graded: boolean;
  isCorrect: boolean;
  singlePick?: number;
  multiPicks?: number[];
  matchingPicks?: Record<number, string>;
}

interface WritingQuizModeProps {
  onNotifyMascot?: (mood: MascotMood, message?: string) => void;
}

export function WritingQuizMode({ onNotifyMascot }: WritingQuizModeProps) {
  const {
    addXp,
    completeNode,
    completedNodes,
    recordMistake,
    setMascot,
    openAiTutorWithPrompt,
  } = useApp();

  const [activeDeckId, setActiveDeckId] = useState<WritingQuizDeck['id']>('hedging-lms');
  const [currentIdx, setCurrentIdx] = useState<number>(0);

  const [attempts, setAttempts] = useState<Record<string, QuestionAttempt>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(QUIZ_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, QuestionAttempt>) : {};
    } catch {
      return {};
    }
  });

  // Draft selections before grading for multi-select and matching
  const [draftMulti, setDraftMulti] = useState<number[]>([]);
  const [draftMatching, setDraftMatching] = useState<Record<number, string>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(attempts));
    } catch {
      // Ignore quota errors
    }
  }, [attempts]);

  const notify = (mood: MascotMood, msg: string) => {
    setMascot(mood, msg);
    onNotifyMascot?.(mood, msg);
  };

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
    if (currentAttempt) {
      setDraftMulti(currentAttempt.multiPicks ?? []);
      setDraftMatching(currentAttempt.matchingPicks ?? {});
    } else {
      setDraftMulti([]);
      setDraftMatching({});
    }
  }, [question.id, currentAttempt]);

  // Deterministic shuffled right-side choices for matching question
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

  const checkMilestoneCompletion = (nextAttempts: Record<string, QuestionAttempt>) => {
    const totalCorrect = Object.values(nextAttempts).filter((a) => a.graded && a.isCorrect).length;
    const deckQs = WRITING_QUIZ_QUESTIONS.filter((q) => q.deckId === activeDeck.id);
    const allDeckAnswered = deckQs.every((q) => nextAttempts[q.id]?.graded);
    if ((allDeckAnswered || totalCorrect >= 15) && !completedNodes.includes('write-hedging')) {
      completeNode('write-hedging', activeDeck.xpReward);
    }
  };

  const handleGradeSingle = (optionIdx: number) => {
    if (currentAttempt?.graded) return;
    const isCorrect = optionIdx === question.correctIndex;
    const nextAttempt: QuestionAttempt = {
      graded: true,
      isCorrect,
      singlePick: optionIdx,
    };
    const nextMap = { ...attempts, [question.id]: nextAttempt };
    setAttempts(nextMap);

    if (isCorrect) {
      addXp(10, `Đúng ${question.numberLabel} (${activeDeck.title})`);
    } else {
      const opts = question.options ?? [];
      recordMistake({
        stage: 'writing',
        unit: question.unit,
        questionType:
          question.type === 'true-false' ? 'Writing & Hedging True/False' : 'Writing & Hedging MCQ',
        prompt: question.prompt,
        options: opts,
        userAnswer: opts[optionIdx] ?? String(optionIdx),
        correctAnswer: opts[question.correctIndex ?? 0] ?? '',
        explanation: question.explanationVi,
      });
      notify('encourage', 'Chưa chính xác! Đã lưu vào Ngân hàng lỗi sai để bạn ôn lại sau nhé.');
    }

    checkMilestoneCompletion(nextMap);
  };

  const handleToggleMulti = (optionIdx: number) => {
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
  };

  const handleGradeMulti = () => {
    if (currentAttempt?.graded) return;
    const expected = [...(question.correctIndices ?? [])].sort((a, b) => a - b);
    const picked = [...draftMulti].sort((a, b) => a - b);
    if (picked.length < (question.selectCount ?? 3)) {
      notify('think', `Hãy chọn đủ ${question.selectCount ?? 3} đáp án trước khi kiểm tra nhé!`);
      return;
    }

    const isCorrect =
      picked.length === expected.length && picked.every((val, idx) => val === expected[idx]);

    const nextAttempt: QuestionAttempt = {
      graded: true,
      isCorrect,
      multiPicks: picked,
    };
    const nextMap = { ...attempts, [question.id]: nextAttempt };
    setAttempts(nextMap);

    if (isCorrect) {
      addXp(15, `Chọn chuẩn 3 câu Hedging (${question.numberLabel})`);
    } else {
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
  };

  const handleGradeMatching = () => {
    if (currentAttempt?.graded || !question.matchingPairs) return;
    const pairs = question.matchingPairs;
    const answeredCount = Object.keys(draftMatching).filter((k) => Boolean(draftMatching[Number(k)])).length;
    if (answeredCount < pairs.length) {
      notify('think', `Hãy chọn đủ cả ${pairs.length} cặp chức năng trước khi kiểm tra nhé!`);
      return;
    }

    const isCorrect = pairs.every((p, idx) => draftMatching[idx] === p.right);
    const nextAttempt: QuestionAttempt = {
      graded: true,
      isCorrect,
      matchingPicks: { ...draftMatching },
    };
    const nextMap = { ...attempts, [question.id]: nextAttempt };
    setAttempts(nextMap);

    if (isCorrect) {
      addXp(20, `Nối chuẩn 5 chức năng Hedging (${question.numberLabel})`);
    } else {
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
      notify('encourage', 'Có cặp chức năng Hedging bị nhầm. Đối chiếu đáp án xanh bên dưới nhé!');
    }

    checkMilestoneCompletion(nextMap);
  };

  const handleResetDeck = () => {
    setAttempts((prev) => {
      const copy = { ...prev };
      for (const q of deckQuestions) {
        delete copy[q.id];
      }
      return copy;
    });
    setCurrentIdx(0);
    setDraftMulti([]);
    setDraftMatching({});
    notify('cheer', `Đã làm mới bộ đề "${activeDeck.title}" để bạn luyện lại!`);
  };

  const handleRetryCurrent = () => {
    setAttempts((prev) => {
      const copy = { ...prev };
      delete copy[question.id];
      return copy;
    });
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

Giải thích ngắn gọn tại sao đáp án đúng là tối ưu theo văn phong học thuật C1 và tại sao các phương án nhiễu lại sai (ví dụ: quá tuyệt đối, sai cấu trúc bài luận...).`;

    openAiTutorWithPrompt(promptForAi);
  };

  const activeStat = deckStats[activeDeck.id] || { answered: 0, correct: 0, total: deckQuestions.length };

  return (
    <div className="space-y-5">
      {/* Deck Selector Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {WRITING_QUIZ_DECKS.map((deck) => {
          const st = deckStats[deck.id] || { answered: 0, correct: 0, total: deck.questionCount };
          const isSelected = deck.id === activeDeck.id;
          const pct = st.total > 0 ? Math.round((st.answered / st.total) * 100) : 0;
          return (
            <button
              key={deck.id}
              type="button"
              onClick={() => {
                setActiveDeckId(deck.id);
                setCurrentIdx(0);
              }}
              className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-white border-amber-400 ring-2 ring-amber-200 shadow-sm'
                  : 'bg-white/90 border-slate-200 hover:border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                    isSelected
                      ? 'bg-amber-500 text-white'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {deck.sourceBadge}
                </span>
                <span className="text-xs font-bold text-slate-600">
                  {st.correct}/{st.total} đúng
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-800 mb-1">{deck.title}</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2 mb-3">
                {deck.subtitle}
              </p>
              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Question Navigator & Deck Summary Strip */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="text-xs sm:text-sm font-bold text-slate-800">
              {activeDeck.title} • Đã làm {activeStat.answered}/{activeStat.total} câu (Đúng{' '}
              {activeStat.correct})
            </span>
          </div>

          <button
            type="button"
            onClick={handleResetDeck}
            className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm lại bộ đề này
          </button>
        </div>

        {/* Numbered Jump Grid */}
        <div className="flex flex-wrap gap-1.5">
          {deckQuestions.map((q, idx) => {
            const att = attempts[q.id];
            const isCurr = idx === safeIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`h-7 min-w-7 px-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  isCurr
                    ? 'bg-slate-900 text-white ring-2 ring-amber-300 scale-105'
                    : att?.graded
                    ? att.isCorrect
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border border-rose-300'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-amber-300'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card */}
      <div className="rounded-2xl bg-white border border-amber-200/90 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-gradient-to-r from-amber-50/80 via-white to-emerald-50/60 border-b border-amber-100">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-bold text-white">
              {question.numberLabel}
            </span>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              Unit {question.unit}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {question.type === 'multi'
                ? `Chọn ${question.selectCount ?? 3} đáp án đúng`
                : question.type === 'matching'
                ? 'Nối cặp chức năng Hedging'
                : question.type === 'true-false'
                ? 'Đúng / Sai'
                : 'Trắc nghiệm 1 đáp án'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              disabled={safeIdx <= 0}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-600 px-1">
              {safeIdx + 1} / {deckQuestions.length}
            </span>
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.min(deckQuestions.length - 1, i + 1))}
              disabled={safeIdx >= deckQuestions.length - 1}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <h4 className="text-sm sm:text-base font-bold text-slate-800 leading-relaxed">
            {question.prompt}
          </h4>

          {/* TYPE 1 & 2: SINGLE-CHOICE & TRUE/FALSE */}
          {(question.type === 'single' || question.type === 'true-false') && question.options && (
            <div className="space-y-2.5">
              {question.options.map((opt, idx) => {
                const graded = Boolean(currentAttempt?.graded);
                const isPicked = currentAttempt?.singlePick === idx;
                const isAnswer = question.correctIndex === idx;

                let styleClass =
                  'bg-white border-slate-200 hover:border-amber-400 hover:bg-amber-50/40 text-slate-800';
                if (graded) {
                  if (isAnswer) {
                    styleClass =
                      'bg-emerald-50 border-emerald-400 text-emerald-950 ring-1 ring-emerald-300';
                  } else if (isPicked && !isAnswer) {
                    styleClass = 'bg-rose-50 border-rose-400 text-rose-950';
                  } else {
                    styleClass = 'bg-slate-50/60 border-slate-200 text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={graded}
                    onClick={() => handleGradeSingle(idx)}
                    className={`w-full text-left rounded-xl border p-3.5 text-xs sm:text-sm font-medium flex items-center justify-between gap-3 transition-all ${
                      graded ? 'cursor-default' : 'cursor-pointer'
                    } ${styleClass}`}
                  >
                    <span className="leading-relaxed">{opt}</span>
                    {graded && isAnswer && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                    {graded && isPicked && !isAnswer && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* TYPE 3: MULTI-SELECT (CHOOSE THREE) */}
          {question.type === 'multi' && question.options && (
            <div className="space-y-3">
              <div className="space-y-2">
                {question.options.map((opt, idx) => {
                  const graded = Boolean(currentAttempt?.graded);
                  const isPicked = draftMulti.includes(idx);
                  const isAnswer = (question.correctIndices ?? []).includes(idx);

                  let styleClass = isPicked
                    ? 'bg-amber-50 border-amber-400 text-amber-950 ring-1 ring-amber-300'
                    : 'bg-white border-slate-200 hover:border-amber-300 text-slate-800';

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

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={graded}
                      onClick={() => handleToggleMulti(idx)}
                      className={`w-full text-left rounded-xl border p-3.5 text-xs sm:text-sm font-medium flex items-center justify-between gap-3 transition-all ${
                        graded ? 'cursor-default' : 'cursor-pointer'
                      } ${styleClass}`}
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            isPicked
                              ? graded
                                ? isAnswer
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-rose-600 border-rose-600 text-white'
                                : 'bg-amber-500 border-amber-500 text-white'
                              : 'bg-white border-slate-300'
                          }`}
                        >
                          {isPicked && <Check className="w-3 h-3" />}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </div>
                      {graded && isAnswer && (
                        <span className="shrink-0 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          Đáp án đúng ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {!currentAttempt?.graded && (
                <button
                  type="button"
                  onClick={handleGradeMulti}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Kiểm tra {draftMulti.length}/{question.selectCount ?? 3} lựa chọn
                </button>
              )}
            </div>
          )}

          {/* TYPE 4: MATCHING (HEDGING Q10) */}
          {question.type === 'matching' && question.matchingPairs && (
            <div className="space-y-3">
              <div className="space-y-2.5">
                {question.matchingPairs.map((pair, idx) => {
                  const graded = Boolean(currentAttempt?.graded);
                  const chosen = draftMatching[idx] ?? '';
                  const rowCorrect = chosen === pair.right;

                  return (
                    <div
                      key={idx}
                      className={`rounded-xl border p-3 space-y-2 ${
                        graded
                          ? rowCorrect
                            ? 'bg-emerald-50/70 border-emerald-300'
                            : 'bg-rose-50/70 border-rose-300'
                          : 'bg-slate-50/70 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-slate-800">
                          {idx + 1}. {pair.left}
                        </span>
                        <select
                          disabled={graded}
                          value={chosen}
                          onChange={(e) =>
                            setDraftMatching((prev) => ({ ...prev, [idx]: e.target.value }))
                          }
                          className="sm:w-80 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-amber-500 focus:outline-none"
                        >
                          <option value="">-- Chọn câu Hedging phù hợp --</option>
                          {matchingChoices.map((ch) => (
                            <option key={ch} value={ch}>
                              {ch}
                            </option>
                          ))}
                        </select>
                      </div>

                      {graded && !rowCorrect && (
                        <p className="text-xs font-semibold text-emerald-800">
                          ✓ Đáp án chuẩn: “{pair.right}”
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {!currentAttempt?.graded && (
                <button
                  type="button"
                  onClick={handleGradeMatching}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Kiểm tra 5 cặp nối
                </button>
              )}
            </div>
          )}

          {/* GRADED EXPLANATION & NEXT ACTIONS */}
          <AnimatePresence>
            {currentAttempt?.graded && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className={`rounded-xl border p-4 space-y-3 ${
                  currentAttempt.isCorrect
                    ? 'bg-emerald-50/80 border-emerald-300'
                    : 'bg-amber-50/80 border-amber-300'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {currentAttempt.isCorrect ? (
                      <>
                        <Award className="w-5 h-5 text-emerald-600" />
                        <span className="text-xs sm:text-sm font-bold text-emerald-900">
                          Chính xác! Bạn nắm rất chắc kiến thức chuẩn UEH LMS.
                        </span>
                      </>
                    ) : (
                      <>
                        <HelpCircle className="w-5 h-5 text-amber-600" />
                        <span className="text-xs sm:text-sm font-bold text-amber-950">
                          Chưa đúng — Đã ghi nhận vào Ngân hàng lỗi sai (Stage 5) để ôn tập!
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <strong>Giải thích:</strong> {question.explanationVi}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAskAiQuestion}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-300 px-3 py-1.5 text-xs font-bold text-emerald-800 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      Hỏi AI giải thích sâu hơn
                    </button>

                    {!currentAttempt.isCorrect && (
                      <button
                        type="button"
                        onClick={handleRetryCurrent}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-900 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Thử làm lại câu này
                      </button>
                    )}
                  </div>

                  {safeIdx < deckQuestions.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
                    >
                      Câu tiếp theo
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
