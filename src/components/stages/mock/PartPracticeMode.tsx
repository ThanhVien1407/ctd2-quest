import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Headphones,
  Layers,
  PenTool,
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
import type { MascotMood } from '../../../types/app';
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

export function PartPracticeMode({ onMascotMood }: PartPracticeModeProps) {
  const { addXp, completeNode, recordMistake, openAiTutorWithPrompt } = useApp();

  const [selectedTestId, setSelectedTestId] = useState<string>(MOCK_TESTS[0]?.id ?? '');
  const [selectedPart, setSelectedPart] = useState<MockPartKey>('vocabulary');
  const [practiceStyle, setPracticeStyle] = useState<'untimed' | 'timed'>('untimed');

  const [answers, setAnswers] = useState<ExamAnswersState>(EMPTY_EXAM_ANSWERS);
  const [instantCheckedIds, setInstantCheckedIds] = useState<Record<string, boolean>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [readingFontLg, setReadingFontLg] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState<number>(12 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [rubricScores, setRubricScores] = useState<Record<string, number>>(() =>
    Object.fromEntries(CTD2_WRITING_RUBRIC.map((c) => [c.id, c.defaultPoints]))
  );

  const activeTest = useMemo(
    () => MOCK_TESTS.find((t) => t.id === selectedTestId) ?? MOCK_TESTS[0],
    [selectedTestId]
  );

  const activePartMeta = PART_CARDS.find((p) => p.key === selectedPart) ?? PART_CARDS[1];

  const resetSession = (nextPart = selectedPart, nextStyle = practiceStyle) => {
    setAnswers(EMPTY_EXAM_ANSWERS);
    setInstantCheckedIds({});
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

  if (!activeTest) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-6 text-sm text-slate-600">
        Chưa tìm thấy đề thi nào trong <code>src/data/mockTests/</code>.
      </div>
    );
  }

  const handleSelectMcq = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => ({
      ...prev,
      mcqAnswers: { ...prev.mcqAnswers, [questionId]: optionIdx },
    }));
    if (practiceStyle === 'untimed') {
      setInstantCheckedIds((prev) => ({ ...prev, [questionId]: true }));
      const q = partQuestions.find((item) => item.id === questionId);
      if (q && (q.type === 'mcq' || q.type === 'tfng')) {
        if (optionIdx !== q.correctIndex) {
          const tempRes = gradeSingleObjectiveQuestion(
            q,
            { ...answers, mcqAnswers: { ...answers.mcqAnswers, [questionId]: optionIdx } },
            activeTest.code
          );
          tempRes.mistakesToRecord.forEach((m) => recordMistake(m));
        } else {
          addXp(5);
        }
      }
    }
  };

  const handleChangeCloze = (questionId: string, blankId: string, value: string) => {
    const key = `${questionId}::${blankId}`;
    setAnswers((prev) => ({
      ...prev,
      clozeAnswers: { ...prev.clozeAnswers, [key]: value },
    }));
  };

  const handleInstantCheckQuestion = (questionId: string) => {
    setInstantCheckedIds((prev) => ({ ...prev, [questionId]: true }));
    const res = gradedMap[questionId];
    if (res) {
      res.mistakesToRecord.forEach((m) => recordMistake(m));
      if (res.isFullyCorrect) {
        onMascotMood?.('cheer', 'Chuẩn xác! Giữ vững phong độ nhé!');
      }
    }
  };

  const handleSubmitPart = () => {
    setIsSubmitted(true);
    setTimerRunning(false);

    if (selectedPart !== 'writing') {
      partQuestions.forEach((q) => {
        const g = gradedMap[q.id];
        if (g) {
          g.mistakesToRecord.forEach((m) => recordMistake(m));
        }
      });
    }

    completeNode('mock-parts', 60);
    addXp(25, `Hoàn thành luyện ${activePartMeta.label} (${activeTest.code})`);
    onMascotMood?.(
      'celebrate',
      selectedPart === 'writing'
        ? 'Đã mở khóa Bài mẫu Writing & Rubric tự chấm 30đ!'
        : `Hoàn tất ${activePartMeta.label}: đạt ${partSummary.earned}/${partSummary.max} điểm!`
    );
  };

  return (
    <div className="space-y-5">
      {/* Selector Card: Pick Mock Test JSON + Pick Part + Untimed vs Timed */}
      <div className="rounded-3xl border border-rose-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] border border-[#FDBA74] px-3 py-0.5 text-xs font-extrabold text-[#C2410C]">
              <Zap className="h-3.5 w-3.5 text-[#FB923C]" />
              Part-by-Part Focused Drill • +60 XP
            </span>
            <h2 className="mt-1 text-lg sm:text-xl font-black text-slate-900">
              Luyện Lẻ Từng Part Theo Đề Mẫu KTHP
            </h2>
          </div>

          {/* Mode Toggle: Untimed Instant vs Timed */}
          <div className="flex items-center gap-1 rounded-2xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => {
                setPracticeStyle('untimed');
                setTimerRunning(false);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                practiceStyle === 'untimed'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Không bấm giờ (Chấm tức thì)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPracticeStyle('timed');
                setSecondsLeft(activePartMeta.suggestedMins * 60);
                setTimerRunning(!isSubmitted);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                practiceStyle === 'timed'
                  ? 'bg-rose-500 text-white shadow-2xs'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Bấm giờ ({activePartMeta.suggestedMins}p)</span>
            </button>
          </div>
        </div>

        {/* Step 1: Choose Test JSON */}
        <div>
          <div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            1. Chọn đề thi trong kho JSON ({MOCK_TESTS.length} đề hiện có)
          </div>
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
                  }}
                  className={`rounded-2xl border p-3.5 text-left transition cursor-pointer ${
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

        {/* Step 2: Choose Part 1 / 2 / 3 / 4 */}
        <div>
          <div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            2. Chọn Part muốn luyện tập trung
          </div>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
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
                  className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                    active
                      ? 'border-emerald-500 bg-emerald-50/80 ring-1 ring-emerald-300'
                      : 'border-slate-200 bg-white hover:border-emerald-300'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      active ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase text-emerald-700">
                      {p.label} • {p.points}đ
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900">
                      {p.shortTitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Strip (sticky in Parts 2-4; yields top-16 slot to sticky MockAudioPlayer in Part 1 Listening) */}
      <div
        className={`${
          selectedPart === 'listening' ? 'relative z-10' : 'sticky top-16 z-20'
        } flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur-md`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-xl bg-rose-50 px-3 py-1 text-xs font-extrabold text-rose-700 border border-rose-200">
            {activeTest.code} • {activePartMeta.label}: {activePartMeta.shortTitle}
          </span>
          {practiceStyle === 'timed' && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 font-mono text-xs font-black ${
                secondsLeft <= 60
                  ? 'bg-rose-100 text-rose-700 animate-pulse'
                  : 'bg-slate-100 text-slate-800'
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-rose-500" />
              {formatClock(secondsLeft)}
            </span>
          )}
          {isSubmitted && selectedPart !== 'writing' && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Kết quả: {partSummary.earned} / {partSummary.max} điểm ({partSummary.correctSub}/
              {partSummary.totalSub} ý đúng)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => resetSession(selectedPart, practiceStyle)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Làm lại Part này</span>
          </button>

          {!isSubmitted && (
            <button
              type="button"
              onClick={handleSubmitPart}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-rose-600 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {selectedPart === 'writing'
                  ? 'Nộp bài & Mở Bài Mẫu + Rubric 30đ'
                  : `Chấm tổng kết ${activePartMeta.label}`}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* PART 1: LISTENING */}
      {selectedPart === 'listening' && (
        <div className="space-y-6">
          {activeTest.parts.listening.sections.map((sec) => (
            <div key={sec.id} className="space-y-4">
              <MockAudioPlayer
                section={sec}
                unlockTranscript={isSubmitted || practiceStyle === 'untimed'}
              />
              <div className="space-y-3.5">
                {sec.questions.map((q) => (
                  <MockQuestionCard
                    key={q.id}
                    question={q}
                    answers={answers}
                    showReview={isSubmitted}
                    gradedResult={gradedMap[q.id]}
                    allowInstantCheck={practiceStyle === 'untimed'}
                    isInstantChecked={Boolean(instantCheckedIds[q.id])}
                    onInstantCheck={handleInstantCheckQuestion}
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
        </div>
      )}

      {/* PART 2: VOCABULARY */}
      {selectedPart === 'vocabulary' && (
        <div className="space-y-3.5">
          {activeTest.parts.vocabulary.questions.map((q) => (
            <MockQuestionCard
              key={q.id}
              question={q}
              answers={answers}
              showReview={isSubmitted}
              gradedResult={gradedMap[q.id]}
              allowInstantCheck={practiceStyle === 'untimed'}
              isInstantChecked={Boolean(instantCheckedIds[q.id])}
              onInstantCheck={handleInstantCheckQuestion}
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
      )}

      {/* PART 3: READING (SPLIT-SCREEN) */}
      {selectedPart === 'reading' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-32 max-h-[76vh] overflow-y-auto rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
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

          <div className="lg:col-span-6 space-y-3.5">
            {activeTest.parts.reading.questions.map((q) => (
              <MockQuestionCard
                key={q.id}
                question={q}
                answers={answers}
                showReview={isSubmitted}
                gradedResult={gradedMap[q.id]}
                allowInstantCheck={practiceStyle === 'untimed'}
                isInstantChecked={Boolean(instantCheckedIds[q.id])}
                onInstantCheck={handleInstantCheckQuestion}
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
