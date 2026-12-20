import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Flag,
  Headphones,
  History,
  Layers,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import {
  CTD2_WRITING_RUBRIC,
  KTHP_EXAM_BLUEPRINT,
  MOCK_TESTS,
  getMockTestQuestionCounts,
  type MockObjectiveQuestion,
  type MockPartKey,
  type MockTestDefinition,
} from '../../../data/mockTests';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import type { MascotMood, XpClaimItem } from '../../../types/app';
import { MockAudioPlayer } from './MockAudioPlayer';
import { MockQuestionCard } from './MockQuestionCard';
import { WritingRubricSelfGrader } from './WritingRubricSelfGrader';
import {
  EMPTY_EXAM_ANSWERS,
  countWords,
  formatClock,
  getQuestionAnswerStatus,
  getReadinessBadge,
  gradeMockTestObjective,
  type ExamAnswersState,
  type FullObjectiveGradeSummary,
} from './mockGrading';

interface FullExamModeProps {
  onJumpToMistakes: () => void;
  onMascotMood?: (mood: MascotMood, message?: string) => void;
}

const PART_TABS: {
  key: MockPartKey;
  shortLabel: string;
  title: string;
  marks: number;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'listening', shortLabel: 'Part 1', title: 'Listening', marks: 20, icon: Headphones },
  { key: 'vocabulary', shortLabel: 'Part 2', title: 'Vocabulary', marks: 30, icon: Layers },
  { key: 'reading', shortLabel: 'Part 3', title: 'Reading', marks: 20, icon: BookOpen },
  { key: 'writing', shortLabel: 'Part 4', title: 'Writing', marks: 30, icon: PenTool },
];

function estimateInitialWritingRubric(essayText: string): Record<string, number> {
  const wc = countWords(essayText);
  if (wc === 0) {
    return Object.fromEntries(CTD2_WRITING_RUBRIC.map((c) => [c.id, 0]));
  }
  const ratio = Math.min(1, wc / 200);
  return Object.fromEntries(
    CTD2_WRITING_RUBRIC.map((c) => [
      c.id,
      Math.max(1, Math.min(c.maxPoints, Math.round(c.defaultPoints * ratio))),
    ])
  );
}

export function FullExamMode({ onJumpToMistakes, onMascotMood }: FullExamModeProps) {
  const {
    mockHistory,
    recordMockAttempt,
    recordMistake,
    completeNode,
    claimXpItems,
    openAiTutorWithPrompt,
  } = useApp();

  const [roomPhase, setRoomPhase] = useState<'lobby' | 'live' | 'review'>('lobby');
  const [selectedTestId, setSelectedTestId] = useState<string>(MOCK_TESTS[0]?.id ?? '');
  const [activePart, setActivePart] = useState<MockPartKey>('listening');
  const [currentQuestionId, setCurrentQuestionId] = useState<string>('');
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number | null>(null);
  const [answers, setAnswers] = useState<ExamAnswersState>(EMPTY_EXAM_ANSWERS);

  const [secondsLeft, setSecondsLeft] = useState<number>(60 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState<boolean>(false);
  const [readingFontLg, setReadingFontLg] = useState<boolean>(false);

  const [gradeSummary, setGradeSummary] = useState<FullObjectiveGradeSummary | null>(null);
  const [rubricScores, setRubricScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(CTD2_WRITING_RUBRIC.map((c) => [c.id, c.defaultPoints]))
  );

  const submittedOnceRef = useRef(false);

  const activeTest: MockTestDefinition | undefined = useMemo(
    () => MOCK_TESTS.find((t) => t.id === selectedTestId) ?? MOCK_TESTS[0],
    [selectedTestId]
  );

  const listeningQuestions = useMemo(
    () => (activeTest ? activeTest.parts.listening.sections.flatMap((s) => s.questions) : []),
    [activeTest]
  );
  const vocabQuestions = useMemo(
    () => (activeTest ? activeTest.parts.vocabulary.questions : []),
    [activeTest]
  );
  const readingQuestions = useMemo(
    () => (activeTest ? activeTest.parts.reading.questions : []),
    [activeTest]
  );

  const allObjectiveQuestions = useMemo(
    () => [...listeningQuestions, ...vocabQuestions, ...readingQuestions],
    [listeningQuestions, vocabQuestions, readingQuestions]
  );

  const orderedNavQuestions = useMemo(
    () => [
      ...listeningQuestions.map((q) => ({ part: 'listening' as const, question: q })),
      ...vocabQuestions.map((q) => ({ part: 'vocabulary' as const, question: q })),
      ...readingQuestions.map((q) => ({ part: 'reading' as const, question: q })),
    ],
    [listeningQuestions, vocabQuestions, readingQuestions]
  );

  // Keep currentQuestionId synchronized when switching parts
  useEffect(() => {
    if (activePart === 'writing') return;
    const inPart = orderedNavQuestions.filter((item) => item.part === activePart);
    if (inPart.length === 0) return;
    const existsInPart = inPart.some((item) => item.question.id === currentQuestionId);
    if (!existsInPart) {
      setCurrentQuestionId(inPart[0].question.id);
      setFocusedOptionIndex(null);
    }
  }, [activePart, orderedNavQuestions, currentQuestionId]);

  const writingScore30 = useMemo(() => {
    return CTD2_WRITING_RUBRIC.reduce((sum, c) => {
      const val = rubricScores[c.id] ?? 0;
      return sum + Math.max(0, Math.min(c.maxPoints, val));
    }, 0);
  }, [rubricScores]);

  const answeredBlocksCount = useMemo(() => {
    const objDone = allObjectiveQuestions.filter(
      (q) => getQuestionAnswerStatus(q, answers) === 'answered'
    ).length;
    const writingDone = countWords(answers.essayText) >= 20 ? 1 : 0;
    return objDone + writingDone;
  }, [allObjectiveQuestions, answers]);

  const totalBlocksCount = allObjectiveQuestions.length + 1;
  const flaggedCount = useMemo(
    () => Object.values(answers.flaggedIds).filter(Boolean).length,
    [answers.flaggedIds]
  );

  const jumpToQuestion = useCallback((part: MockPartKey, questionId?: string) => {
    setActivePart(part);
    setFocusedOptionIndex(null);
    if (questionId) {
      setCurrentQuestionId(questionId);
      window.setTimeout(() => {
        const el = document.getElementById(`mock-q-${questionId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 50);
    } else {
      window.scrollTo({ top: 140, behavior: 'smooth' });
    }
  }, []);

  const stepExamQuestion = useCallback(
    (delta: number) => {
      if (orderedNavQuestions.length === 0) return;
      if (activePart === 'writing') {
        if (delta < 0) {
          const lastRead = readingQuestions[readingQuestions.length - 1];
          if (lastRead) jumpToQuestion('reading', lastRead.id);
        }
        return;
      }

      const curIdx = orderedNavQuestions.findIndex(
        (item) => item.question.id === currentQuestionId
      );
      const baseIdx = curIdx >= 0 ? curIdx : 0;
      const nextIdx = baseIdx + delta;

      if (nextIdx < 0) return;
      if (nextIdx >= orderedNavQuestions.length) {
        jumpToQuestion('writing');
        return;
      }

      const target = orderedNavQuestions[nextIdx];
      jumpToQuestion(target.part, target.question.id);
    },
    [orderedNavQuestions, activePart, readingQuestions, currentQuestionId, jumpToQuestion]
  );

  const activeNavEntry = useMemo(() => {
    if (activePart === 'writing') return undefined;
    return (
      orderedNavQuestions.find((item) => item.question.id === currentQuestionId) ??
      orderedNavQuestions.find((item) => item.part === activePart)
    );
  }, [activePart, orderedNavQuestions, currentQuestionId]);

  const activeChoiceQuestion =
    activeNavEntry && activeNavEntry.question.type !== 'cloze'
      ? activeNavEntry.question
      : undefined;

  // Global Keyboard Shortcuts in Live / Review Exam Room (ignored inside Part 4 Essay <textarea> & Note-taking <input>!)
  useStudyShortcuts({
    enabled: (roomPhase === 'live' || roomPhase === 'review') && !confirmSubmitOpen,
    allowEnterInInputs: false,
    optionNavigation: activeChoiceQuestion
      ? {
          count: activeChoiceQuestion.options.length,
          layout: 'list',
          focusedIndex: focusedOptionIndex,
          onFocusChange: setFocusedOptionIndex,
          locked: roomPhase === 'review',
        }
      : undefined,
    onSelectOption: (optIdx) => {
      if (roomPhase !== 'live' || !activeChoiceQuestion) return;
      if (optIdx >= 0 && optIdx < activeChoiceQuestion.options.length) {
        setCurrentQuestionId(activeChoiceQuestion.id);
        setFocusedOptionIndex(optIdx);
        setAnswers((prev) => ({
          ...prev,
          mcqAnswers: { ...prev.mcqAnswers, [activeChoiceQuestion.id]: optIdx },
        }));
      }
    },
    onPrev: () => stepExamQuestion(-1),
    onNext: () => stepExamQuestion(1),
    onSpace: () => {
      if (roomPhase !== 'live' || !activeChoiceQuestion) return;
      if (
        focusedOptionIndex !== null &&
        focusedOptionIndex < activeChoiceQuestion.options.length
      ) {
        setCurrentQuestionId(activeChoiceQuestion.id);
        setAnswers((prev) => ({
          ...prev,
          mcqAnswers: { ...prev.mcqAnswers, [activeChoiceQuestion.id]: focusedOptionIndex },
        }));
      }
    },
    onEnter: () => {
      if (activePart === 'writing') return;
      if (
        roomPhase === 'live' &&
        activeChoiceQuestion &&
        focusedOptionIndex !== null &&
        focusedOptionIndex < activeChoiceQuestion.options.length &&
        answers.mcqAnswers[activeChoiceQuestion.id] !== focusedOptionIndex
      ) {
        setCurrentQuestionId(activeChoiceQuestion.id);
        setAnswers((prev) => ({
          ...prev,
          mcqAnswers: { ...prev.mcqAnswers, [activeChoiceQuestion.id]: focusedOptionIndex },
        }));
        return;
      }
      stepExamQuestion(1);
    },
  });

  const startExamRoom = (test: MockTestDefinition) => {
    const firstQ = test.parts.listening.sections[0]?.questions[0]?.id ?? '';
    setSelectedTestId(test.id);
    setAnswers(EMPTY_EXAM_ANSWERS);
    setActivePart('listening');
    setCurrentQuestionId(firstQ);
    setFocusedOptionIndex(null);
    setSecondsLeft(test.durationMinutes.fullExam * 60);
    setElapsedSeconds(0);
    setIsPaused(false);
    setConfirmSubmitOpen(false);
    setGradeSummary(null);
    submittedOnceRef.current = false;
    setRoomPhase('live');
    onMascotMood?.('cheer', `Bắt đầu phòng thi ${test.code}! Bình tĩnh phân bổ 60 phút nhé!`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finalizeExamSubmission = useCallback(() => {
    if (!activeTest || submittedOnceRef.current) return;
    submittedOnceRef.current = true;

    const summary = gradeMockTestObjective(activeTest, answers);
    const initialRubric = estimateInitialWritingRubric(answers.essayText);
    const initialWriting30 = CTD2_WRITING_RUBRIC.reduce(
      (acc, c) => acc + (initialRubric[c.id] ?? 0),
      0
    );
    const total100 = Math.round((summary.objectiveScore70 + initialWriting30) * 100) / 100;

    setGradeSummary(summary);
    setRubricScores(initialRubric);
    setFocusedOptionIndex(null);
    setConfirmSubmitOpen(false);
    setRoomPhase('review');

    // Auto-record all missed objective questions to Cross-Stage Mistake Bank
    summary.allMistakes.forEach((m) => recordMistake(m));

    // Save Mock Exam Attempt to History
    recordMockAttempt({
      testId: activeTest.id,
      testTitle: activeTest.title,
      durationSeconds: Math.max(10, elapsedSeconds),
      objectiveScore70: summary.objectiveScore70,
      writingSelfScore30: initialWriting30,
      totalScore100: total100,
      partBreakdown: summary.partBreakdown,
    });

    // Claim XP strictly once per unique correct question (shared keys with PartPracticeMode)
    const claimItems: XpClaimItem[] = [];
    Object.values(summary.byQuestionId).forEach((res) => {
      if (res.isFullyCorrect) {
        claimItems.push({
          xpKey: `mock:${activeTest.id}:${res.questionId}`,
          amount: 5,
        });
      }
    });
    if (summary.objectiveScore70 >= 25) {
      claimItems.push({
        xpKey: `mock:${activeTest.id}:full-complete`,
        amount: 50,
      });
    }

    completeNode('mock-full', 120);
    const earnedXp = claimXpItems(claimItems, `Hoàn thành thi thử ${activeTest.code}`, {
      silentDuplicate: true,
    });
    const xpTag = earnedXp > 0 ? `+${earnedXp} XP` : 'Ôn lại • +0 XP';

    if (total100 >= 75 || summary.objectiveScore70 >= 52) {
      onMascotMood?.(
        'party',
        `Xuất sắc! Điểm trắc nghiệm ${summary.objectiveScore70}/70 • Tổng ước tính ${total100}/100 (${xpTag})!`
      );
      try {
        confetti({
          particleCount: 95,
          spread: 80,
          origin: { y: 0.62 },
          colors: ['#F43F5E', '#10B981', '#22C55E', '#FB923C', '#6366F1'],
        });
      } catch {
        // Ignore headless confetti errors
      }
    } else {
      onMascotMood?.(
        'encourage',
        `Đã chấm xong ${summary.objectiveScore70}/70đ L-V-R (${xpTag})! Hãy tự chấm Writing & ôn lại ${summary.allMistakes.length} câu sai nhé!`
      );
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [
    activeTest,
    answers,
    elapsedSeconds,
    recordMistake,
    recordMockAttempt,
    completeNode,
    claimXpItems,
    onMascotMood,
  ]);

  // Countdown timer in Live Exam Room
  useEffect(() => {
    if (roomPhase !== 'live' || isPaused) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          finalizeExamSubmission();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [roomPhase, isPaused, finalizeExamSubmission]);

  const handleSaveUpdatedWritingScore = (updatedWriting30: number) => {
    if (!activeTest || !gradeSummary) return;
    const updatedTotal100 =
      Math.round((gradeSummary.objectiveScore70 + updatedWriting30) * 100) / 100;

    recordMockAttempt({
      testId: activeTest.id,
      testTitle: `${activeTest.title} (Đã tự chấm Rubric)`,
      durationSeconds: Math.max(10, elapsedSeconds),
      objectiveScore70: gradeSummary.objectiveScore70,
      writingSelfScore30: updatedWriting30,
      totalScore100: updatedTotal100,
      partBreakdown: gradeSummary.partBreakdown,
    });

    if (updatedTotal100 >= 85) {
      try {
        confetti({
          particleCount: 80,
          spread: 75,
          origin: { y: 0.65 },
          colors: ['#10B981', '#F43F5E', '#FB923C'],
        });
      } catch {
        // Ignore
      }
    }
  };

  if (!activeTest) {
    return null;
  }

  /* ============================================================================
   * PHASE 1: EXAM LOBBY (Official KTHP Blueprint + Test Picker + Score History)
   * ============================================================================ */
  if (roomPhase === 'lobby') {
    return (
      <div className="space-y-5">
        {/* Official KTHP Blueprint Card (Matches Cấu trúc bài thi KTHP.png verbatim) */}
        <div className="rounded-3xl border border-rose-200 bg-gradient-to-br from-white via-rose-50/50 to-emerald-50/60 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-3 py-1 text-xs font-extrabold text-white shadow-2xs">
                <ShieldCheck className="h-3.5 w-3.5" />
                Cấu trúc bài thi KTHP Chính Thức • UEH LMS
              </span>
              <h2 className="mt-2 text-xl sm:text-2xl font-black text-slate-900">
                Phòng Thi Thử Kết Thúc Học Phần CTD2 (100 Điểm)
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                Gồm <strong>Sample test_CTD2 [L_V_R] (70/100 marks • 40 phút)</strong> +{' '}
                <strong>Sample test_CTD2 [Writing] (30/100 marks • 20 phút)</strong>.
              </p>
            </div>

            <div className="flex items-center gap-2.5 rounded-2xl border border-[#FDBA74] bg-[#FFF7ED] px-4 py-2.5 shadow-2xs">
              <Award className="h-7 w-7 text-[#FB923C]" />
              <div>
                <div className="text-[11px] font-bold uppercase text-[#C2410C]">
                  Mục tiêu • +120 XP
                </div>
                <div className="text-sm font-black text-emerald-700">A+ CTD2 (≥ 85/100đ)</div>
              </div>
            </div>
          </div>

          {/* 4-Part Structure Pills */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {KTHP_EXAM_BLUEPRINT.parts.map((part) => (
              <div
                key={part.key}
                className="rounded-2xl border border-white/80 bg-white/90 p-3.5 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-rose-100 px-2 py-0.5 text-xs font-extrabold text-rose-700">
                    {part.partLabel}
                  </span>
                  <span className="text-sm font-black text-slate-900">{part.marks} / 100đ</span>
                </div>
                <div className="mt-1.5 text-sm font-extrabold text-slate-900">{part.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{part.format}</p>
                <div className="mt-2 text-[11px] font-semibold text-emerald-700">
                  {part.examGroup}
                </div>
              </div>
            ))}
          </div>

          {/* Scope Summary Strip (Units 1–6) */}
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 border-t border-rose-100 pt-4">
            {KTHP_EXAM_BLUEPRINT.scope.map((sc) => (
              <div
                key={sc.skill}
                className="rounded-xl border border-emerald-100 bg-emerald-50/50 px-3 py-2 text-xs"
              >
                <div className="font-extrabold text-emerald-900">{sc.skill}</div>
                <div className="font-semibold text-slate-700">{sc.units}</div>
                <div className="text-[11px] text-slate-500">{sc.note}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Mock Test JSON Cards */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base sm:text-lg font-black text-slate-900">
              <FileSpreadsheet className="h-5 w-5 text-rose-500" />
              <span>Chọn Đề Thi Thử ({MOCK_TESTS.length} đề JSON tự động nạp)</span>
            </h3>
            <span className="text-xs text-slate-500">
              Thêm file <code>.json</code> vào <code>src/data/mockTests/</code> để mở rộng kho đề
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {MOCK_TESTS.map((test) => {
              const counts = getMockTestQuestionCounts(test);
              const attemptsForTest = mockHistory.filter((h) => h.testId === test.id);
              const bestScore =
                attemptsForTest.length > 0
                  ? Math.max(...attemptsForTest.map((a) => a.totalScore100))
                  : null;
              const hasNativeM4a = test.parts.listening.sections.some((s) => Boolean(s.audioUrl));

              return (
                <div
                  key={test.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-xl bg-rose-500 px-3 py-1 text-xs font-extrabold text-white">
                        {test.code}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                        {test.badge}
                      </span>
                    </div>

                    <h4 className="mt-3 text-base font-black text-slate-900">{test.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{test.subtitle}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                      <span className="rounded-lg bg-slate-100 px-2 py-1 text-slate-700">
                        ⏱ {test.durationMinutes.fullExam} phút ({test.durationMinutes.objectiveLvr}p
                        L-V-R + {test.durationMinutes.writing}p Writing)
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2 py-1 text-slate-700">
                        📋 {counts.totalLmsBlocks} câu LMS ({counts.totalGradableObjectiveItems} ý
                        chấm tự động)
                      </span>
                      <span
                        className={`rounded-lg px-2 py-1 ${
                          hasNativeM4a
                            ? 'bg-sky-50 text-sky-700'
                            : 'bg-[#FFF7ED] text-[#C2410C]'
                        }`}
                      >
                        🎧 {hasNativeM4a ? 'Audio gốc .m4a' : 'Audio Bài giảng LMS'}
                      </span>
                    </div>

                    {bestScore !== null && (
                      <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs">
                        <span className="font-bold text-emerald-800">
                          Kỷ lục cá nhân ({attemptsForTest.length} lần thi):
                        </span>
                        <span className="text-sm font-black text-emerald-700">
                          {bestScore}/100đ ({getReadinessBadge(bestScore).grade})
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => startExamRoom(test)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-500 px-4 py-3 text-xs sm:text-sm font-extrabold text-white shadow-sm transition hover:bg-rose-600 cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    <span>Vào Phòng Thi Full Test (100đ)</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Score History Table / Badges from mockHistory */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h3 className="flex items-center gap-2 text-base font-black text-slate-900">
              <History className="h-5 w-5 text-rose-500" />
              <span>Lịch Sử Điểm Thi Thử ({mockHistory.length} lượt)</span>
            </h3>
            {mockHistory.length > 0 && (
              <span className="text-xs font-bold text-emerald-700">
                Điểm cao nhất: {Math.max(...mockHistory.map((m) => m.totalScore100))}/100đ
              </span>
            )}
          </div>

          {mockHistory.length === 0 ? (
            <p className="py-6 text-center text-xs sm:text-sm text-slate-500">
              Chưa có lượt thi thử nào. Hãy chọn một đề phía trên để ghi dấu mốc đầu tiên!
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 pr-3">Đề thi</th>
                    <th className="py-2.5 px-3">Ngày thi</th>
                    <th className="py-2.5 px-3">Thời gian</th>
                    <th className="py-2.5 px-3">L-V-R (/70)</th>
                    <th className="py-2.5 px-3">Writing (/30)</th>
                    <th className="py-2.5 px-3">Tổng (/100)</th>
                    <th className="py-2.5 pl-3">Đánh giá</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mockHistory.slice(0, 10).map((att) => {
                    const badge = getReadinessBadge(att.totalScore100);
                    return (
                      <tr key={att.id} className="hover:bg-slate-50/80">
                        <td className="py-3 pr-3 font-bold text-slate-900">
                          <div>{att.testTitle}</div>
                          <div className="mt-0.5 text-[11px] font-normal text-slate-500">
                            L: {att.partBreakdown.listening.correct}/
                            {att.partBreakdown.listening.total} • V:{' '}
                            {att.partBreakdown.vocabulary.correct}/
                            {att.partBreakdown.vocabulary.total} • R:{' '}
                            {att.partBreakdown.reading.correct}/{att.partBreakdown.reading.total}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-600">
                          {new Date(att.date).toLocaleString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-600">
                          {formatClock(att.durationSeconds)}
                        </td>
                        <td className="py-3 px-3 font-extrabold text-slate-800">
                          {att.objectiveScore70} / 70
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-700">
                          {att.writingSelfScore30 ?? 0} / 30
                        </td>
                        <td className="py-3 px-3 text-sm font-black text-rose-600">
                          {att.totalScore100} / 100
                        </td>
                        <td className="py-3 pl-3">
                          <span
                            className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${badge.colorClass}`}
                          >
                            {badge.grade}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ============================================================================
   * PHASE 2 & 3: LIVE EXAM ROOM & POST-SUBMISSION REVIEW
   * ============================================================================ */
  const isReview = roomPhase === 'review';
  const estimatedTotal100 = gradeSummary
    ? Math.round((gradeSummary.objectiveScore70 + writingScore30) * 100) / 100
    : 0;
  const readiness = getReadinessBadge(estimatedTotal100);

  const renderNavigatorCell = (q: MockObjectiveQuestion, part: MockPartKey) => {
    const status = getQuestionAnswerStatus(q, answers);
    const isFlagged = Boolean(answers.flaggedIds[q.id]);
    const isCurrent = currentQuestionId === q.id && activePart === part;
    const g = gradeSummary?.byQuestionId[q.id];

    let cellClass = 'border-slate-300 bg-white text-slate-700 hover:border-rose-400';
    if (isReview && g) {
      if (g.isFullyCorrect) {
        cellClass = 'border-emerald-500 bg-emerald-500 text-white';
      } else if (g.earnedPoints > 0) {
        cellClass = 'border-amber-500 bg-amber-500 text-white';
      } else {
        cellClass = 'border-rose-500 bg-rose-500 text-white';
      }
    } else if (status === 'answered') {
      cellClass = 'border-emerald-500 bg-emerald-600 text-white';
    } else if (status === 'partial') {
      cellClass = 'border-teal-400 bg-teal-100 text-teal-900';
    }

    return (
      <button
        key={q.id}
        type="button"
        onClick={() => jumpToQuestion(part, q.id)}
        className={`relative flex h-8 w-8 items-center justify-center rounded-lg border text-xs font-extrabold transition cursor-pointer ${cellClass} ${
          isCurrent ? 'ring-2 ring-rose-500 ring-offset-1' : ''
        }`}
      >
        <span>{q.lmsNumber}</span>
        {isFlagged && (
          <span
            title="Đã đặt cờ xem lại"
            className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white"
          />
        )}
      </button>
    );
  };

  return (
    <div className="space-y-4">
      {/* Post-Submission Result Summary Hero */}
      {isReview && gradeSummary && (
        <div className="rounded-3xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 via-white to-rose-50 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white">
                <Trophy className="h-3.5 w-3.5" />
                Kết Quả Chấm Thi • {activeTest.code}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Tổng Điểm Ước Tính: <span className="text-rose-600">{estimatedTotal100} / 100</span>
              </h2>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1 text-xs font-extrabold ${readiness.colorClass}`}
                >
                  Hạng {readiness.grade} • {readiness.label}
                </span>
                <span className="text-xs text-slate-500">
                  Thời gian làm bài: {formatClock(elapsedSeconds)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {gradeSummary.allMistakes.length > 0 && (
                <button
                  type="button"
                  onClick={onJumpToMistakes}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Ôn ngay {gradeSummary.allMistakes.length} lỗi vừa sai</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => startExamRoom(activeTest)}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Thi lại đề này</span>
              </button>
              <button
                type="button"
                onClick={() => setRoomPhase('lobby')}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Về Danh Sách Đề</span>
              </button>
            </div>
          </div>

          {/* 4-Part Score Breakdown Cards */}
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => setActivePart('listening')}
              className="rounded-2xl border border-sky-200 bg-white p-3.5 text-left hover:border-sky-400 cursor-pointer"
            >
              <div className="text-xs font-bold text-sky-700">Part 1 • Listening</div>
              <div className="mt-1 text-xl font-black text-slate-900">
                {gradeSummary.listeningPoints} / {gradeSummary.listeningMax}đ
              </div>
              <div className="text-[11px] text-slate-500">
                Đúng {gradeSummary.partBreakdown.listening.correct}/
                {gradeSummary.partBreakdown.listening.total} ý
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActivePart('vocabulary')}
              className="rounded-2xl border border-indigo-200 bg-white p-3.5 text-left hover:border-indigo-400 cursor-pointer"
            >
              <div className="text-xs font-bold text-indigo-700">Part 2 • Vocabulary</div>
              <div className="mt-1 text-xl font-black text-slate-900">
                {gradeSummary.vocabularyPoints} / {gradeSummary.vocabularyMax}đ
              </div>
              <div className="text-[11px] text-slate-500">
                Đúng {gradeSummary.partBreakdown.vocabulary.correct}/
                {gradeSummary.partBreakdown.vocabulary.total} câu
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActivePart('reading')}
              className="rounded-2xl border border-emerald-200 bg-white p-3.5 text-left hover:border-emerald-400 cursor-pointer"
            >
              <div className="text-xs font-bold text-emerald-700">Part 3 • Reading</div>
              <div className="mt-1 text-xl font-black text-slate-900">
                {gradeSummary.readingPoints} / {gradeSummary.readingMax}đ
              </div>
              <div className="text-[11px] text-slate-500">
                Đúng {gradeSummary.partBreakdown.reading.correct}/
                {gradeSummary.partBreakdown.reading.total} ý
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActivePart('writing')}
              className="rounded-2xl border border-rose-300 bg-rose-50/60 p-3.5 text-left hover:border-rose-400 cursor-pointer"
            >
              <div className="text-xs font-bold text-rose-700">
                Part 4 • Writing (Tự chấm Rubric)
              </div>
              <div className="mt-1 text-xl font-black text-rose-600">{writingScore30} / 30đ</div>
              <div className="text-[11px] font-semibold text-rose-700">
                Nhấn để xem Bài mẫu & chỉnh thanh Rubric →
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Top Live Exam Control Bar (sticky in Parts 2-4; yields top-16 slot to sticky MockAudioPlayer in Part 1 Listening) */}
      <div
        className={`${
          activePart === 'listening' ? 'relative z-10' : 'sticky top-16 z-20'
        } rounded-2xl border border-rose-200 bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur-md`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setRoomPhase('lobby')}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Đổi đề</span>
            </button>
            <div>
              <div className="text-xs font-black text-slate-900 sm:text-sm">{activeTest.title}</div>
              <div className="text-[11px] text-slate-500">
                Tiến độ: <strong>{answeredBlocksCount}/{totalBlocksCount}</strong> mục
                {flaggedCount > 0 ? ` • Đang đặt cờ: ${flaggedCount}` : ''}
              </div>
            </div>
          </div>

          {/* Part Switcher Pills */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {PART_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activePart === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActivePart(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                    active
                      ? 'bg-rose-500 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tab.shortLabel}:</span>
                  <span>{tab.title}</span>
                  <span className="opacity-80">({tab.marks}đ)</span>
                </button>
              );
            })}
          </div>

          {/* Countdown Timer & Submit Button */}
          {!isReview ? (
            <div className="flex items-center gap-2">
              <div
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 font-mono text-sm font-black ${
                  secondsLeft <= 300
                    ? 'border-rose-400 bg-rose-100 text-rose-700 animate-pulse'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>{formatClock(secondsLeft)}</span>
              </div>

              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                title={isPaused ? 'Tiếp tục tính giờ' : 'Tạm dừng đồng hồ'}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-rose-300 cursor-pointer"
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-rose-600 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Nộp bài</span>
              </button>
            </div>
          ) : (
            <span className="rounded-xl bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
              Xem Giải Chi Tiết • L-V-R: {gradeSummary?.objectiveScore70}/70đ
            </span>
          )}
        </div>

        {/* Inline Submit Confirmation Strip */}
        {confirmSubmitOpen && !isReview && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs text-amber-950">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Bạn đã hoàn thành <strong>{answeredBlocksCount}/{totalBlocksCount}</strong> mục
                {flaggedCount > 0 ? ` (còn ${flaggedCount} câu gắn cờ xem lại)` : ''}. Xác nhận nộp
                bài để chấm tự động 70đ L-V-R và mở khóa Bài mẫu + Rubric Writing 30đ?
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Kiểm tra tiếp
              </button>
              <button
                type="button"
                onClick={finalizeExamSubmission}
                className="rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-rose-700 cursor-pointer"
              >
                Xác nhận Nộp bài ngay
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Exam Workspace + Right UEH Moodle Question Navigator Sidebar */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* Left/Center Content Area */}
        <div className="xl:col-span-9 space-y-4">
          {/* PART 1: LISTENING */}
          {activePart === 'listening' && (
            <div className="space-y-5">
              {activeTest.parts.listening.sections.map((sec) => (
                <div key={sec.id} className="space-y-3.5">
                  <MockAudioPlayer section={sec} unlockTranscript={isReview} />
                  <div className="space-y-3">
                    {sec.questions.map((q) => (
                      <MockQuestionCard
                        key={q.id}
                        question={q}
                        answers={answers}
                        isCurrent={currentQuestionId === q.id}
                        focusedOptionIndex={currentQuestionId === q.id ? focusedOptionIndex : null}
                        showReview={isReview}
                        gradedResult={gradeSummary?.byQuestionId[q.id]}
                        onFocusQuestion={(qId) => {
                          if (qId !== currentQuestionId) {
                            setCurrentQuestionId(qId);
                            setFocusedOptionIndex(null);
                          }
                        }}
                        onSelectMcq={(qId, optIdx) => {
                          setCurrentQuestionId(qId);
                          setFocusedOptionIndex(optIdx);
                          setAnswers((prev) => ({
                            ...prev,
                            mcqAnswers: { ...prev.mcqAnswers, [qId]: optIdx },
                          }));
                        }}
                        onChangeCloze={(qId, bId, val) => {
                          setCurrentQuestionId(qId);
                          setAnswers((prev) => ({
                            ...prev,
                            clozeAnswers: { ...prev.clozeAnswers, [`${qId}::${bId}`]: val },
                          }));
                        }}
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

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => jumpToQuestion('vocabulary', vocabQuestions[0]?.id)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
                >
                  <span>Sang Part 2: Vocabulary (30đ)</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* PART 2: VOCABULARY */}
          {activePart === 'vocabulary' && (
            <div className="space-y-3.5">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-900">
                {activeTest.parts.vocabulary.instruction}
              </div>

              <div className="space-y-3">
                {vocabQuestions.map((q) => (
                  <MockQuestionCard
                    key={q.id}
                    question={q}
                    answers={answers}
                    isCurrent={currentQuestionId === q.id}
                    focusedOptionIndex={currentQuestionId === q.id ? focusedOptionIndex : null}
                    showReview={isReview}
                    gradedResult={gradeSummary?.byQuestionId[q.id]}
                    onFocusQuestion={(qId) => {
                      if (qId !== currentQuestionId) {
                        setCurrentQuestionId(qId);
                        setFocusedOptionIndex(null);
                      }
                    }}
                    onSelectMcq={(qId, optIdx) => {
                      setCurrentQuestionId(qId);
                      setFocusedOptionIndex(optIdx);
                      setAnswers((prev) => ({
                        ...prev,
                        mcqAnswers: { ...prev.mcqAnswers, [qId]: optIdx },
                      }));
                    }}
                    onChangeCloze={(qId, bId, val) => {
                      setCurrentQuestionId(qId);
                      setAnswers((prev) => ({
                        ...prev,
                        clozeAnswers: { ...prev.clozeAnswers, [`${qId}::${bId}`]: val },
                      }));
                    }}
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

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => jumpToQuestion('listening', listeningQuestions[0]?.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Quay lại Part 1</span>
                </button>
                <button
                  type="button"
                  onClick={() => jumpToQuestion('reading', readingQuestions[0]?.id)}
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
                >
                  <span>Sang Part 3: Reading (20đ)</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* PART 3: READING (SPLIT-SCREEN PASSAGE + QUESTIONS) */}
          {activePart === 'reading' && (
            <div className="space-y-4">
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <div className="lg:sticky lg:top-32 max-h-[75vh] overflow-y-auto rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                          Thông Tin Bài Đọc • Split-Screen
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
                      {activeTest.parts.reading.passage.paragraphs.map((p) => (
                        <div key={p.id}>
                          <span className="mb-1 inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                            {p.label}
                          </span>
                          <p
                            className={`leading-relaxed text-slate-800 ${
                              readingFontLg ? 'text-base' : 'text-sm'
                            }`}
                          >
                            {p.text}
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
                  {readingQuestions.map((q) => (
                    <MockQuestionCard
                      key={q.id}
                      question={q}
                      answers={answers}
                      isCurrent={currentQuestionId === q.id}
                      focusedOptionIndex={currentQuestionId === q.id ? focusedOptionIndex : null}
                      showReview={isReview}
                      gradedResult={gradeSummary?.byQuestionId[q.id]}
                      onFocusQuestion={(qId) => {
                        if (qId !== currentQuestionId) {
                          setCurrentQuestionId(qId);
                          setFocusedOptionIndex(null);
                        }
                      }}
                      onSelectMcq={(qId, optIdx) => {
                        setCurrentQuestionId(qId);
                        setFocusedOptionIndex(optIdx);
                        setAnswers((prev) => ({
                          ...prev,
                          mcqAnswers: { ...prev.mcqAnswers, [qId]: optIdx },
                        }));
                      }}
                      onChangeCloze={(qId, bId, val) => {
                        setCurrentQuestionId(qId);
                        setAnswers((prev) => ({
                          ...prev,
                          clozeAnswers: { ...prev.clozeAnswers, [`${qId}::${bId}`]: val },
                        }));
                      }}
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

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => jumpToQuestion('vocabulary', vocabQuestions[0]?.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Quay lại Part 2</span>
                </button>
                <button
                  type="button"
                  onClick={() => jumpToQuestion('writing')}
                  className="inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-rose-600 cursor-pointer"
                >
                  <span>Sang Part 4: Writing Essay (30đ)</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* PART 4: WRITING */}
          {activePart === 'writing' && (
            <div className="space-y-4">
              <WritingRubricSelfGrader
                task={activeTest.parts.writing}
                essayText={answers.essayText}
                onChangeEssay={(txt) => setAnswers((prev) => ({ ...prev, essayText: txt }))}
                isSubmitted={isReview}
                rubricScores={rubricScores}
                onChangeRubricScore={(id, pts) =>
                  setRubricScores((prev) => ({ ...prev, [id]: pts }))
                }
                onSaveSelfScore={handleSaveUpdatedWritingScore}
                onAskAi={openAiTutorWithPrompt}
              />

              {!isReview && (
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => jumpToQuestion('reading', readingQuestions[0]?.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Quay lại Part 3: Reading</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmSubmitOpen(true)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-6 py-3 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:bg-rose-600 cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Hoàn tất & Nộp bài thi (100đ)</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activePart !== 'writing' && (
            <ShortcutHintBar
              items={['[↑↓←→] Di chuyển', '[A–D / 1–4] Chọn', '[Enter] Xác nhận / Tiếp theo']}
            />
          )}
        </div>

        {/* Right Sticky Question Navigator Grid (Bảng câu hỏi chuẩn giao diện UEH LMS) */}
        <div className="xl:col-span-3">
          <div className="xl:sticky xl:top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-xs font-black uppercase tracking-wider text-rose-600">
                Bảng câu hỏi ({activeTest.code})
              </span>
              {!isReview ? (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF7ED] border border-[#FDBA74] px-2 py-0.5 font-mono text-xs font-black text-[#C2410C]">
                  <Clock className="h-3 w-3 text-[#FB923C]" />
                  {formatClock(secondsLeft)}
                </span>
              ) : (
                <span className="text-[11px] font-bold text-slate-500">
                  {answeredBlocksCount}/{totalBlocksCount} đã làm
                </span>
              )}
            </div>

            {/* LISTENING */}
            <div>
              <div className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Listening (20đ)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {listeningQuestions.map((q) => renderNavigatorCell(q, 'listening'))}
              </div>
            </div>

            {/* VOCAB & USEFUL LANGUAGE */}
            <div>
              <div className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Vocab & Useful Language (30đ)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {vocabQuestions.map((q) => renderNavigatorCell(q, 'vocabulary'))}
              </div>
            </div>

            {/* READING */}
            <div>
              <div className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Reading (20đ)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {readingQuestions.map((q) => renderNavigatorCell(q, 'reading'))}
              </div>
            </div>

            {/* WRITING */}
            <div>
              <div className="mb-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                Writing Essay (30đ)
              </div>
              <button
                type="button"
                onClick={() => jumpToQuestion('writing')}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-extrabold transition cursor-pointer ${
                  activePart === 'writing'
                    ? 'border-rose-500 bg-rose-50 text-rose-800 ring-1 ring-rose-300'
                    : countWords(answers.essayText) >= 20
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-rose-300'
                }`}
              >
                <span>Câu 36 • Essay</span>
                <span>{countWords(answers.essayText)} từ</span>
              </button>
            </div>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-1.5 border-t border-slate-100 pt-2.5 text-[11px] text-slate-600">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs bg-emerald-600" />
                <span>{isReview ? 'Đúng hoàn toàn' : 'Đã trả lời'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`h-3 w-3 rounded-xs ${
                    isReview ? 'bg-rose-500' : 'border border-slate-300 bg-white'
                  }`}
                />
                <span>{isReview ? 'Chưa đúng' : 'Chưa làm'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Flag className="h-3 w-3 fill-amber-400 text-amber-600" />
                <span>Đặt cờ xem lại</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-xs ring-2 ring-rose-500" />
                <span>Đang chọn</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
