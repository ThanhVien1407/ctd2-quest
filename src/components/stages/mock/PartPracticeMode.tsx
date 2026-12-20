import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Headphones,
  Layers,
  LayoutList,
  PenTool,
  RectangleHorizontal,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  CTD2_WRITING_RUBRIC,
  MOCK_TESTS,
  type MockObjectiveQuestion,
  type MockPartKey,
} from '../../../data/mockTests';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import type { MascotMood, XpClaimItem } from '../../../types/app';
import { MockAudioPlayer } from './MockAudioPlayer';
import { MockQuestionCard } from './MockQuestionCard';
import { WritingRubricSelfGrader } from './WritingRubricSelfGrader';
import {
  EMPTY_EXAM_ANSWERS,
  formatClock,
  gradeSingleObjectiveQuestion,
  type ExamAnswersState,
  type GradedQuestionResult,
} from './mockGrading';

interface PartPracticeModeProps {
  onMascotMood?: (mood: MascotMood, message?: string) => void;
  onCompactHeaderChange?: (compact: boolean) => void;
}

const PART_CARDS: {
  key: MockPartKey;
  label: string;
  shortTitle: string;
  points: number;
  suggestedMins: number;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    key: 'listening',
    label: 'Part 1',
    shortTitle: 'Listening',
    points: 20,
    suggestedMins: 15,
    icon: Headphones,
  },
  {
    key: 'vocabulary',
    label: 'Part 2',
    shortTitle: 'Vocabulary & Hedging',
    points: 30,
    suggestedMins: 12,
    icon: Layers,
  },
  {
    key: 'reading',
    label: 'Part 3',
    shortTitle: 'Reading (Split-Screen)',
    points: 20,
    suggestedMins: 15,
    icon: BookOpen,
  },
  {
    key: 'writing',
    label: 'Part 4',
    shortTitle: 'Argumentative Writing',
    points: 30,
    suggestedMins: 20,
    icon: PenTool,
  },
];

export function PartPracticeMode({
  onMascotMood,
  onCompactHeaderChange,
}: PartPracticeModeProps) {
  const { addXp, claimXpItems, completeNode, recordMistake, openAiTutorWithPrompt } = useApp();

  const [selectedTestId, setSelectedTestId] = useState<string>(MOCK_TESTS[0]?.id ?? '');
  const [selectedPart, setSelectedPart] = useState<MockPartKey>('vocabulary');
  const [practiceStyle, setPracticeStyle] = useState<'untimed' | 'timed'>('untimed');
  const [viewLayout, setViewLayout] = useState<'single' | 'list'>('single');
  const [showPickerPanel, setShowPickerPanel] = useState<boolean>(false);

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<ExamAnswersState>(EMPTY_EXAM_ANSWERS);
  const [instantCheckedIds, setInstantCheckedIds] = useState<Record<string, boolean>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [readingFontLg, setReadingFontLg] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState<number>(12 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [rubricScores, setRubricScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(CTD2_WRITING_RUBRIC.map((c) => [c.id, c.defaultPoints]))
  );

  const isSingleCardDrill =
    viewLayout === 'single' && selectedPart === 'vocabulary' && !showPickerPanel;

  useEffect(() => {
    onCompactHeaderChange?.(isSingleCardDrill);
    return () => onCompactHeaderChange?.(false);
  }, [isSingleCardDrill, onCompactHeaderChange]);

  const activeTest = useMemo(
    () => MOCK_TESTS.find((t) => t.id === selectedTestId) ?? MOCK_TESTS[0],
    [selectedTestId]
  );

  const activePartMeta = PART_CARDS.find((p) => p.key === selectedPart) ?? PART_CARDS[1];

  const resetSession = (nextPart = selectedPart, nextStyle = practiceStyle) => {
    setAnswers(EMPTY_EXAM_ANSWERS);
    setInstantCheckedIds({});
    setActiveIdx(0);
    setFocusedOptionIndex(null);
    setIsSubmitted(false);
    const meta = PART_CARDS.find((p) => p.key === nextPart) ?? PART_CARDS[1];
    setSecondsLeft(meta.suggestedMins * 60);
    setTimerRunning(nextStyle === 'timed');
  };

  useEffect(() => {
    if (practiceStyle !== 'timed' || !timerRunning || isSubmitted) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [practiceStyle, timerRunning, isSubmitted]);

  const partQuestions: MockObjectiveQuestion[] = useMemo(() => {
    if (!activeTest) return [];
    if (selectedPart === 'listening') {
      return activeTest.parts.listening.sections.flatMap((s) => s.questions);
    }
    if (selectedPart === 'vocabulary') {
      return activeTest.parts.vocabulary.questions;
    }
    if (selectedPart === 'reading') {
      return activeTest.parts.reading.questions;
    }
    return [];
  }, [activeTest, selectedPart]);

  const currentQuestion = partQuestions[activeIdx] ?? partQuestions[0];

  const gradedMap = useMemo(() => {
    const map: Record<string, GradedQuestionResult> = {};
    if (!activeTest) return map;
    partQuestions.forEach((q) => {
      map[q.id] = gradeSingleObjectiveQuestion(q, answers, activeTest.code);
    });
    return map;
  }, [activeTest, partQuestions, answers]);

  const partSummary = useMemo(() => {
    let earned = 0;
    let max = 0;
    let correctSub = 0;
    let totalSub = 0;
    partQuestions.forEach((q) => {
      const g = gradedMap[q.id];
      if (!g) return;
      earned += g.earnedPoints;
      max += g.maxPoints;
      correctSub += g.correctSubItems;
      totalSub += g.totalSubItems;
    });
    return {
      earned: Math.round(earned * 100) / 100,
      max,
      correctSub,
      totalSub,
    };
  }, [partQuestions, gradedMap]);

  const goToQuestionIdx = useCallback(
    (nextIdx: number) => {
      if (partQuestions.length === 0) return;
      const clamped = Math.max(0, Math.min(partQuestions.length - 1, nextIdx));
      setActiveIdx(clamped);
      setFocusedOptionIndex(null);
      if (!(viewLayout === 'single' && selectedPart === 'vocabulary')) {
        const targetQ = partQuestions[clamped];
        if (targetQ) {
          window.setTimeout(() => {
            document
              .getElementById(`mock-q-${targetQ.id}`)
              ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 40);
        }
      }
    },
    [partQuestions, viewLayout, selectedPart]
  );

  const handleInstantCheckQuestion = useCallback(
    (questionId: string, overrideOptionIdx?: number) => {
      if (!activeTest) return;
      setInstantCheckedIds((prev) => ({ ...prev, [questionId]: true }));
      const q = partQuestions.find((item) => item.id === questionId);
      const effectiveAnswers =
        overrideOptionIdx !== undefined
          ? {
              ...answers,
              mcqAnswers: { ...answers.mcqAnswers, [questionId]: overrideOptionIdx },
            }
          : answers;
      const res = q
        ? gradeSingleObjectiveQuestion(q, effectiveAnswers, activeTest.code)
        : gradedMap[questionId];
      if (res) {
        res.mistakesToRecord.forEach((m) => recordMistake(m));
        if (res.isFullyCorrect) {
          const awarded = addXp(5, undefined, `mock:${activeTest.id}:${questionId}`, {
            silentDuplicate: true,
          });
          onMascotMood?.('cheer', awarded ? 'Chuẩn xác! +5 XP' : 'Chuẩn xác! • Ôn lại • +0 XP');
        }
      }
    },
    [activeTest, partQuestions, answers, gradedMap, recordMistake, addXp, onMascotMood]
  );

  const handleSelectMcq = useCallback(
    (questionId: string, optionIdx: number) => {
      const qIndex = partQuestions.findIndex((item) => item.id === questionId);
      if (qIndex >= 0) setActiveIdx(qIndex);
      setFocusedOptionIndex(optionIdx);

      setAnswers((prev) => ({
        ...prev,
        mcqAnswers: { ...prev.mcqAnswers, [questionId]: optionIdx },
      }));
      // Reset instant check when user picks a different option before final submit so 1st Enter checks cleanly
      if (!isSubmitted && instantCheckedIds[questionId]) {
        setInstantCheckedIds((prev) => ({ ...prev, [questionId]: false }));
      }
    },
    [partQuestions, isSubmitted, instantCheckedIds]
  );

  const isChoiceQuestion = Boolean(currentQuestion && currentQuestion.type !== 'cloze');
  const currentOptionCount =
    currentQuestion && currentQuestion.type !== 'cloze' ? currentQuestion.options.length : 0;
  const isCurrentChecked = Boolean(
    isSubmitted || (currentQuestion && instantCheckedIds[currentQuestion.id])
  );
  const currentOptionLayout =
    viewLayout === 'single' && selectedPart === 'vocabulary' && currentOptionCount <= 4
      ? 'grid-2x2'
      : 'list';

  // Global Keyboard Shortcuts for Part-by-Part Practice (ignored inside Essay <textarea> & Cloze <input>!)
  useStudyShortcuts({
    enabled: selectedPart !== 'writing' && partQuestions.length > 0,
    allowEnterInInputs: false,
    optionNavigation:
      isChoiceQuestion && currentOptionCount > 0
        ? {
            count: currentOptionCount,
            layout: currentOptionLayout,
            focusedIndex: focusedOptionIndex,
            onFocusChange: setFocusedOptionIndex,
            locked: isCurrentChecked,
          }
        : undefined,
    onSelectOption: (optIdx) => {
      if (isSubmitted || !currentQuestion || currentQuestion.type === 'cloze') return;
      if (optIdx >= 0 && optIdx < currentQuestion.options.length) {
        handleSelectMcq(currentQuestion.id, optIdx);
      }
    },
    onPrev: () => goToQuestionIdx(activeIdx - 1),
    onNext: () => goToQuestionIdx(activeIdx + 1),
    onSpace: () => {
      if (!currentQuestion || currentQuestion.type === 'cloze' || isCurrentChecked) return;
      if (focusedOptionIndex !== null && focusedOptionIndex < currentQuestion.options.length) {
        handleSelectMcq(currentQuestion.id, focusedOptionIndex);
        if (practiceStyle === 'untimed') {
          handleInstantCheckQuestion(currentQuestion.id, focusedOptionIndex);
        }
      }
    },
    onEnter: () => {
      if (!currentQuestion) return;
      if (practiceStyle === 'untimed' && !isSubmitted) {
        const alreadyChecked = Boolean(instantCheckedIds[currentQuestion.id]);
        if (!alreadyChecked) {
          if (currentQuestion.type !== 'cloze') {
            if (
              focusedOptionIndex !== null &&
              focusedOptionIndex < currentQuestion.options.length
            ) {
              handleSelectMcq(currentQuestion.id, focusedOptionIndex);
              handleInstantCheckQuestion(currentQuestion.id, focusedOptionIndex);
              return;
            }
            if (typeof answers.mcqAnswers[currentQuestion.id] !== 'number') {
              return;
            }
          }
          handleInstantCheckQuestion(currentQuestion.id);
        } else {
          goToQuestionIdx(activeIdx + 1);
        }
      } else {
        if (
          !isSubmitted &&
          currentQuestion.type !== 'cloze' &&
          focusedOptionIndex !== null &&
          focusedOptionIndex < currentQuestion.options.length &&
          answers.mcqAnswers[currentQuestion.id] !== focusedOptionIndex
        ) {
          handleSelectMcq(currentQuestion.id, focusedOptionIndex);
          return;
        }
        goToQuestionIdx(activeIdx + 1);
      }
    },
  });

  if (!activeTest) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-6 text-sm text-slate-600">
        Chưa tìm thấy đề thi nào trong <code>src/data/mockTests/</code>.
      </div>
    );
  }

  const handleChangeCloze = (questionId: string, blankId: string, value: string) => {
    const key = `${questionId}::${blankId}`;
    setAnswers((prev) => ({
      ...prev,
      clozeAnswers: { ...prev.clozeAnswers, [key]: value },
    }));
  };

  const handleFocusQuestion = (questionId: string) => {
    const idx = partQuestions.findIndex((q) => q.id === questionId);
    if (idx >= 0 && idx !== activeIdx) {
      setActiveIdx(idx);
      setFocusedOptionIndex(null);
    }
  };

  const handleSubmitPart = () => {
    setIsSubmitted(true);
    setTimerRunning(false);

    let earnedXp = 0;
    if (selectedPart !== 'writing') {
      const claimItems: XpClaimItem[] = [];
      partQuestions.forEach((q) => {
        const g = gradedMap[q.id];
        if (g) {
          g.mistakesToRecord.forEach((m) => recordMistake(m));
          if (g.isFullyCorrect) {
            claimItems.push({
              xpKey: `mock:${activeTest.id}:${q.id}`,
              amount: 5,
            });
          }
        }
      });
      earnedXp = claimXpItems(
        claimItems,
        `Hoàn thành luyện ${activePartMeta.label} (${activeTest.code})`,
        { silentDuplicate: true }
      );
    } else {
      const awarded = addXp(
        25,
        `Hoàn thành luyện ${activePartMeta.label} (${activeTest.code})`,
        `mock:${activeTest.id}:part-writing`,
        { silentDuplicate: true }
      );
      earnedXp = awarded ? 25 : 0;
    }

    completeNode('mock-parts', 60);
    const xpTag = earnedXp > 0 ? `+${earnedXp} XP` : 'Ôn lại • +0 XP';
    onMascotMood?.(
      'celebrate',
      selectedPart === 'writing'
        ? `Đã mở khóa Bài mẫu Writing & Rubric tự chấm 30đ (${xpTag})!`
        : `Hoàn tất ${activePartMeta.label}: đạt ${partSummary.earned}/${partSummary.max} điểm (${xpTag})!`
    );
  };

  const progressPct =
    partQuestions.length > 0
      ? Math.round(((activeIdx + 1) / partQuestions.length) * 100)
      : 100;

  return (
    <div className="space-y-3.5">
      {/* Compact Single-Row Control Toolbar + Collapsible Full Picker */}
      <div
        className={`${
          selectedPart === 'listening' ? 'relative z-10' : 'sticky top-16 z-20'
        } relative overflow-hidden rounded-2xl border border-rose-200 bg-white/95 px-3.5 py-2.5 shadow-sm backdrop-blur-md`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Left: Quick Test Dropdown + Part Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeTest.id}
              onChange={(e) => {
                setSelectedTestId(e.target.value);
                resetSession(selectedPart, practiceStyle);
              }}
              aria-label="Chọn đề thi thử"
              className="rounded-xl border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-xs font-extrabold text-rose-800 outline-none focus:border-rose-400 cursor-pointer"
            >
              {MOCK_TESTS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.code}: {t.title}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              {PART_CARDS.map((p) => {
                const Icon = p.icon;
                const active = selectedPart === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => {
                      setSelectedPart(p.key);
                      resetSession(p.key, practiceStyle);
                    }}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                      active
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>

            {selectedPart === 'vocabulary' && (
              <div className="hidden sm:flex items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewLayout('single')}
                  title="Chế độ 1 câu không cuộn trang"
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold cursor-pointer ${
                    viewLayout === 'single'
                      ? 'bg-rose-500 text-white'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  <RectangleHorizontal className="h-3.5 w-3.5" />
                  <span>1 câu</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewLayout('list')}
                  title="Xem toàn bộ danh sách"
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold cursor-pointer ${
                    viewLayout === 'list'
                      ? 'bg-rose-500 text-white'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  <LayoutList className="h-3.5 w-3.5" />
                  <span>Danh sách</span>
                </button>
              </div>
            )}
          </div>

          {/* Right: Untimed/Timed Toggle + Actions */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex items-center gap-0.5 rounded-xl border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => {
                  setPracticeStyle('untimed');
                  setTimerRunning(false);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold transition cursor-pointer ${
                  practiceStyle === 'untimed'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>Tức thì</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPracticeStyle('timed');
                  setSecondsLeft(activePartMeta.suggestedMins * 60);
                  setTimerRunning(!isSubmitted);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold transition cursor-pointer ${
                  practiceStyle === 'timed'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                <Clock className="h-3 w-3" />
                <span>
                  {practiceStyle === 'timed'
                    ? formatClock(secondsLeft)
                    : `${activePartMeta.suggestedMins}p`}
                </span>
              </button>
            </div>

            {isSubmitted && selectedPart !== 'writing' && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-2.5 py-1 text-xs font-black text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {partSummary.earned}/{partSummary.max}đ
              </span>
            )}

            <button
              type="button"
              onClick={() => resetSession(selectedPart, practiceStyle)}
              title="Làm lại Part này"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            {!isSubmitted && (
              <button
                type="button"
                onClick={handleSubmitPart}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-2xs hover:bg-rose-600 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{selectedPart === 'writing' ? 'Mở Bài Mẫu' : 'Nộp Part'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowPickerPanel((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-2.5 py-1.5 text-xs font-bold text-[#C2410C] hover:bg-orange-100/70 cursor-pointer"
            >
              <Zap className="h-3 w-3 text-[#FB923C]" />
              <span className="hidden md:inline">Chi tiết đề</span>
              {showPickerPanel ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* 3px Bottom Progress Line */}
        {selectedPart !== 'writing' && (
          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-rose-100">
            <div
              className="h-full bg-gradient-to-r from-rose-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Expandable Detailed Test & Part Cards Drawer */}
      {showPickerPanel && (
        <div className="rounded-2xl border border-rose-200 bg-white p-4 shadow-xs space-y-3">
          <div className="grid gap-2.5 md:grid-cols-3">
            {MOCK_TESTS.map((t) => {
              const active = t.id === activeTest.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedTestId(t.id);
                    resetSession(selectedPart, practiceStyle);
                    setShowPickerPanel(false);
                  }}
                  className={`rounded-2xl border p-3 text-left transition cursor-pointer ${
                    active
                      ? 'border-rose-500 bg-rose-50/70 ring-1 ring-rose-300'
                      : 'border-slate-200 bg-slate-50/50 hover:border-rose-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold text-white">
                      {t.code}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700">{t.badge}</span>
                  </div>
                  <div className="mt-1.5 text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-1">
                    {t.title}
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-2">{t.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* PART 1: LISTENING */}
      {selectedPart === 'listening' && (
        <div className="space-y-5">
          {activeTest.parts.listening.sections.map((sec) => (
            <div key={sec.id} className="space-y-3.5">
              <MockAudioPlayer
                section={sec}
                unlockTranscript={isSubmitted || practiceStyle === 'untimed'}
              />
              <div className="space-y-3">
                {sec.questions.map((q) => (
                  <MockQuestionCard
                    key={q.id}
                    question={q}
                    answers={answers}
                    isCurrent={currentQuestion?.id === q.id}
                    focusedOptionIndex={currentQuestion?.id === q.id ? focusedOptionIndex : null}
                    showReview={isSubmitted}
                    gradedResult={gradedMap[q.id]}
                    allowInstantCheck={practiceStyle === 'untimed'}
                    isInstantChecked={Boolean(instantCheckedIds[q.id])}
                    onFocusQuestion={handleFocusQuestion}
                    onInstantCheck={handleInstantCheckQuestion}
                    onNextQuestion={() => goToQuestionIdx(activeIdx + 1)}
                    onSelectMcq={handleSelectMcq}
                    onChangeCloze={handleChangeCloze}
                    onToggleFlag={(qId) =>
                      setAnswers((prev) => ({
                        ...prev,
                        flaggedIds: { ...prev.flaggedIds, [qId]: !prev.flaggedIds[qId] },
                      }))
                    }
                    onAskAi={openAiTutorWithPrompt}
                  />
                ))}
              </div>
            </div>
          ))}
          <ShortcutHintBar
            items={['[↑↓←→] Di chuyển', '[A–D / 1–4] Chọn', '[Enter] Xác nhận / Tiếp theo']}
          />
        </div>
      )}

      {/* PART 2: VOCABULARY (Zero-Scroll Single Card Drill OR Full List) */}
      {selectedPart === 'vocabulary' && (
        <>
          {viewLayout === 'single' && currentQuestion ? (
            <div className="mx-auto max-w-4xl space-y-2.5">
              <div className="flex items-center justify-between gap-2 px-1">
                <button
                  type="button"
                  disabled={activeIdx === 0}
                  onClick={() => goToQuestionIdx(activeIdx - 1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Trước</span>
                </button>

                <div className="flex flex-wrap items-center justify-center gap-1">
                  {partQuestions.map((q, idx) => {
                    const hasAns = typeof answers.mcqAnswers[q.id] === 'number';
                    const checked = isSubmitted || Boolean(instantCheckedIds[q.id]);
                    const ok = gradedMap[q.id]?.isFullyCorrect;
                    let dotCls = 'bg-white border-slate-300 text-slate-600';
                    if (checked) {
                      dotCls = ok
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'bg-rose-500 border-rose-500 text-white';
                    } else if (hasAns) {
                      dotCls = 'bg-emerald-100 border-emerald-400 text-emerald-900';
                    }
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setActiveIdx(idx);
                          setFocusedOptionIndex(null);
                        }}
                        className={`h-6 w-6 rounded-md border text-[11px] font-extrabold transition cursor-pointer ${dotCls} ${
                          idx === activeIdx ? 'ring-2 ring-rose-500 ring-offset-1' : ''
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={activeIdx >= partQuestions.length - 1}
                  onClick={() => goToQuestionIdx(activeIdx + 1)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <span>Tiếp</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <MockQuestionCard
                question={currentQuestion}
                answers={answers}
                isCurrent
                focusedOptionIndex={focusedOptionIndex}
                compactGrid
                showReview={isSubmitted}
                gradedResult={gradedMap[currentQuestion.id]}
                allowInstantCheck={practiceStyle === 'untimed'}
                isInstantChecked={Boolean(instantCheckedIds[currentQuestion.id])}
                onFocusQuestion={handleFocusQuestion}
                onInstantCheck={handleInstantCheckQuestion}
                onNextQuestion={
                  activeIdx < partQuestions.length - 1
                    ? () => goToQuestionIdx(activeIdx + 1)
                    : undefined
                }
                onSelectMcq={handleSelectMcq}
                onChangeCloze={handleChangeCloze}
                onToggleFlag={(qId) =>
                  setAnswers((prev) => ({
                    ...prev,
                    flaggedIds: { ...prev.flaggedIds, [qId]: !prev.flaggedIds[qId] },
                  }))
                }
                onAskAi={openAiTutorWithPrompt}
              />

              <ShortcutHintBar
                items={['[↑↓←→] Di chuyển', '[A–D / 1–4] Chọn', '[Enter] Xác nhận / Tiếp theo']}
              />
            </div>
          ) : (
            <div className="space-y-3">
              {activeTest.parts.vocabulary.questions.map((q) => (
                <MockQuestionCard
                  key={q.id}
                  question={q}
                  answers={answers}
                  isCurrent={currentQuestion?.id === q.id}
                  focusedOptionIndex={currentQuestion?.id === q.id ? focusedOptionIndex : null}
                  showReview={isSubmitted}
                  gradedResult={gradedMap[q.id]}
                  allowInstantCheck={practiceStyle === 'untimed'}
                  isInstantChecked={Boolean(instantCheckedIds[q.id])}
                  onFocusQuestion={handleFocusQuestion}
                  onInstantCheck={handleInstantCheckQuestion}
                  onNextQuestion={() => goToQuestionIdx(activeIdx + 1)}
                  onSelectMcq={handleSelectMcq}
                  onChangeCloze={handleChangeCloze}
                  onToggleFlag={(qId) =>
                    setAnswers((prev) => ({
                      ...prev,
                      flaggedIds: { ...prev.flaggedIds, [qId]: !prev.flaggedIds[qId] },
                    }))
                  }
                  onAskAi={openAiTutorWithPrompt}
                />
              ))}
              <ShortcutHintBar
                items={['[↑↓←→] Di chuyển', '[A–D / 1–4] Chọn', '[Enter] Xác nhận / Tiếp theo']}
              />
            </div>
          )}
        </>
      )}

      {/* PART 3: READING (SPLIT-SCREEN) */}
      {selectedPart === 'reading' && (
        <div className="space-y-3">
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="lg:sticky lg:top-28 max-h-[76vh] overflow-y-auto rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                      Reading Passage • Bôi đen từ bất kỳ để tra nghĩa
                    </span>
                    <h3 className="text-base font-black text-slate-900">
                      {activeTest.parts.reading.passage.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReadingFontLg((v) => !v)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Cỡ chữ: {readingFontLg ? 'Lớn' : 'Vừa'}
                  </button>
                </div>

                <div className="mt-4 space-y-4">
                  {activeTest.parts.reading.passage.paragraphs.map((para) => (
                    <div key={para.id}>
                      <span className="mb-1 inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                        {para.label}
                      </span>
                      <p
                        className={`leading-relaxed text-slate-800 ${
                          readingFontLg ? 'text-base' : 'text-sm'
                        }`}
                      >
                        {para.text}
                      </p>
                    </div>
                  ))}
                </div>
                {activeTest.parts.reading.passage.source && (
                  <p className="mt-4 border-t border-slate-100 pt-2 text-[11px] italic text-slate-400 break-words">
                    {activeTest.parts.reading.passage.source}
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              {activeTest.parts.reading.questions.map((q) => (
                <MockQuestionCard
                  key={q.id}
                  question={q}
                  answers={answers}
                  isCurrent={currentQuestion?.id === q.id}
                  focusedOptionIndex={currentQuestion?.id === q.id ? focusedOptionIndex : null}
                  showReview={isSubmitted}
                  gradedResult={gradedMap[q.id]}
                  allowInstantCheck={practiceStyle === 'untimed'}
                  isInstantChecked={Boolean(instantCheckedIds[q.id])}
                  onFocusQuestion={handleFocusQuestion}
                  onInstantCheck={handleInstantCheckQuestion}
                  onNextQuestion={() => goToQuestionIdx(activeIdx + 1)}
                  onSelectMcq={handleSelectMcq}
                  onChangeCloze={handleChangeCloze}
                  onToggleFlag={(qId) =>
                    setAnswers((prev) => ({
                      ...prev,
                      flaggedIds: { ...prev.flaggedIds, [qId]: !prev.flaggedIds[qId] },
                    }))
                  }
                  onAskAi={openAiTutorWithPrompt}
                />
              ))}
            </div>
          </div>
          <ShortcutHintBar
            items={['[↑↓←→] Di chuyển', '[A–D / 1–4] Chọn', '[Enter] Xác nhận / Tiếp theo']}
          />
        </div>
      )}

      {/* PART 4: WRITING */}
      {selectedPart === 'writing' && (
        <WritingRubricSelfGrader
          task={activeTest.parts.writing}
          essayText={answers.essayText}
          onChangeEssay={(txt) => setAnswers((prev) => ({ ...prev, essayText: txt }))}
          isSubmitted={isSubmitted}
          rubricScores={rubricScores}
          onChangeRubricScore={(id, pts) =>
            setRubricScores((prev) => ({ ...prev, [id]: pts }))
          }
          onAskAi={openAiTutorWithPrompt}
        />
      )}
    </div>
  );
}
