import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  MessageSquareText,
  Printer,
  Sparkles,
  Table2,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  THEORY_UNITS,
  type TheoryCoreVocab,
  type TheoryFormulaStep,
  type TheoryUnitData,
} from '../../data/theoryData';
import type { StageId } from '../../types/app';
import { UnitTheoryDiagrams } from './theory/TheoryDiagrams';

export interface TheoryStageProps {
  onBackToRoadmap: () => void;
  onNavigateStage?: (stage: StageId, nodeId?: string) => void;
  initialUnit?: number;
}

const THEORY_DONE_STORAGE_KEY = 'ctd2_theory_done_v1';
const THEORY_REWARDED_STORAGE_KEY = 'ctd2_theory_rewarded_v1';

interface UnitPracticeTarget {
  primaryLabel: string;
  primaryStage: StageId;
  primaryNodeId: string;
  secondaryPills: {
    label: string;
    stage: StageId;
    nodeId: string;
  }[];
}

const UNIT_PRACTICE_MAP: Record<number, UnitPracticeTarget> = {
  1: {
    primaryLabel: 'Đọc hiểu Unit 1 (Emerging Media)',
    primaryStage: 'reading',
    primaryNodeId: 'read-u1',
    secondaryPills: [
      { label: 'Từ vựng U1', stage: 'vocab', nodeId: 'vocab-u1' },
      { label: 'Viết Essay', stage: 'writing', nodeId: 'write-studio' },
    ],
  },
  2: {
    primaryLabel: 'Nghe hiểu Unit 2 (HCI ★)',
    primaryStage: 'listening',
    primaryNodeId: 'listen-u2',
    secondaryPills: [{ label: 'Từ vựng U2 ★', stage: 'vocab', nodeId: 'vocab-u2' }],
  },
  3: {
    primaryLabel: 'Đọc hiểu Unit 3 (Urban Design)',
    primaryStage: 'reading',
    primaryNodeId: 'read-u3',
    secondaryPills: [
      { label: 'Từ vựng U3', stage: 'vocab', nodeId: 'vocab-u3' },
      { label: 'Luyện Paraphrase', stage: 'writing', nodeId: 'write-paraphrase' },
    ],
  },
  4: {
    primaryLabel: 'Nghe hiểu Unit 4 (Architecture ★)',
    primaryStage: 'listening',
    primaryNodeId: 'listen-u4',
    secondaryPills: [{ label: 'Từ vựng U4 ★', stage: 'vocab', nodeId: 'vocab-u4' }],
  },
  5: {
    primaryLabel: 'Đọc hiểu Unit 5 (Agentic AI)',
    primaryStage: 'reading',
    primaryNodeId: 'read-u5',
    secondaryPills: [
      { label: 'Từ vựng U5', stage: 'vocab', nodeId: 'vocab-u5' },
      { label: 'Viết Essay', stage: 'writing', nodeId: 'write-studio' },
    ],
  },
  6: {
    primaryLabel: 'Nghe hiểu Unit 6 (Project Mgmt ★)',
    primaryStage: 'listening',
    primaryNodeId: 'listen-u6',
    secondaryPills: [{ label: 'Từ vựng U6 ★', stage: 'vocab', nodeId: 'vocab-u6' }],
  },
};

function loadUnitNumberArray(key: string): number[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 6);
  } catch {
    return [];
  }
}

const STEP_TONE_CLASSES: Record<
  NonNullable<TheoryFormulaStep['colorTone']>,
  { badge: string; border: string; bg: string }
> = {
  emerald: {
    badge: 'bg-emerald-600 text-white',
    border: 'border-emerald-200',
    bg: 'bg-emerald-50/40',
  },
  apricot: {
    badge: 'bg-orange-500 text-white',
    border: 'border-orange-200',
    bg: 'bg-orange-50/40',
  },
  sky: {
    badge: 'bg-sky-600 text-white',
    border: 'border-sky-200',
    bg: 'bg-sky-50/40',
  },
  indigo: {
    badge: 'bg-indigo-600 text-white',
    border: 'border-indigo-200',
    bg: 'bg-indigo-50/40',
  },
  rose: {
    badge: 'bg-rose-600 text-white',
    border: 'border-rose-200',
    bg: 'bg-rose-50/40',
  },
};

export function TheoryStage({ onBackToRoadmap, onNavigateStage, initialUnit }: TheoryStageProps) {
  const { savedWords, saveWord, addXp, hasClaimedXp, setMascot, openAiTutorWithPrompt } = useApp();

  const [selectedUnit, setSelectedUnit] = useState<number>(() => {
    if (initialUnit && initialUnit >= 1 && initialUnit <= 6) return initialUnit;
    return 1;
  });
  const [accent, setAccent] = useState<'en-GB' | 'en-US'>('en-GB');
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);
  const [reviewedUnits, setReviewedUnits] = useState<number[]>(() =>
    loadUnitNumberArray(THEORY_DONE_STORAGE_KEY)
  );
  const [rewardedUnits, setRewardedUnits] = useState<number[]>(() => {
    const stored = loadUnitNumberArray(THEORY_REWARDED_STORAGE_KEY);
    const done = loadUnitNumberArray(THEORY_DONE_STORAGE_KEY);
    return Array.from(new Set([...stored, ...done]));
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(THEORY_DONE_STORAGE_KEY, JSON.stringify(reviewedUnits));
    } catch {
      // Ignore storage errors
    }
  }, [reviewedUnits]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEORY_REWARDED_STORAGE_KEY, JSON.stringify(rewardedUnits));
    } catch {
      // Ignore storage errors
    }
  }, [rewardedUnits]);

  const activeUnit: TheoryUnitData = useMemo(() => {
    return THEORY_UNITS.find((u) => u.unit === selectedUnit) || THEORY_UNITS[0];
  }, [selectedUnit]);

  const isCurrentUnitReviewed = reviewedUnits.includes(activeUnit.unit);
  const activePracticeTarget = UNIT_PRACTICE_MAP[activeUnit.unit] || UNIT_PRACTICE_MAP[1];

  const savedWordSet = useMemo(() => {
    return new Set(savedWords.map((w) => w.word.trim().toLowerCase()));
  }, [savedWords]);

  const handleToggleReviewed = useCallback(() => {
    const unitNum = activeUnit.unit;
    if (reviewedUnits.includes(unitNum)) {
      setReviewedUnits((prev) => prev.filter((u) => u !== unitNum));
      return;
    }

    setReviewedUnits((prev) => (prev.includes(unitNum) ? prev : [...prev, unitNum]));

    const xpKey = `theory:unit:${unitNum}`;
    if (!rewardedUnits.includes(unitNum) && !hasClaimedXp(xpKey)) {
      setRewardedUnits((prev) => (prev.includes(unitNum) ? prev : [...prev, unitNum]));
      const awarded = addXp(15, `Ôn xong lý thuyết Unit ${unitNum}`, xpKey, {
        silentDuplicate: true,
      });
      if (awarded) {
        setMascot('celebrate', `Tuyệt vời! Bạn đã ôn xong lý thuyết Unit ${unitNum} (+15 XP)!`);
      } else {
        setMascot('cheer', `Ôn lại • +0 XP • Đã đánh dấu ôn xong Unit ${unitNum}`);
      }
    } else {
      setRewardedUnits((prev) => (prev.includes(unitNum) ? prev : [...prev, unitNum]));
      setMascot('cheer', `Ôn lại • +0 XP • Đã đánh dấu ôn xong Unit ${unitNum}`);
    }
  }, [activeUnit.unit, reviewedUnits, rewardedUnits, hasClaimedXp, addXp, setMascot]);

  const handlePrintCheatSheet = useCallback(() => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  }, []);

  const speakWord = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = accent;
        utter.rate = 0.94;
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find((v) =>
          v.lang.toLowerCase().startsWith(accent.toLowerCase())
        );
        if (preferred) utter.voice = preferred;
        setSpeakingWord(text);
        utter.onend = () => setSpeakingWord((prev) => (prev === text ? null : prev));
        utter.onerror = () => setSpeakingWord((prev) => (prev === text ? null : prev));
        window.speechSynthesis.speak(utter);
      } catch {
        setSpeakingWord(null);
      }
    },
    [accent]
  );

  const handleSaveCoreVocab = useCallback(
    (item: TheoryCoreVocab, unitNum: number) => {
      saveWord({
        word: item.word,
        pos: item.pos,
        ipa: item.ipa,
        meaningVi: item.meaningVi,
        example: item.exampleEn,
        unit: unitNum,
        source: 'manual',
      });
    },
    [saveWord]
  );

  const handleAskUnitTutor = useCallback(() => {
    openAiTutorWithPrompt(
      `Hãy tóm tắt ngắn gọn các ý trọng tâm nhất của ${activeUnit.code}: ${activeUnit.titleEn} và cho mình 3 câu hỏi trắc nghiệm nhanh để tự kiểm tra kiến thức KTHP!`,
      `${activeUnit.titleEn} (${activeUnit.examFocusLabel})`
    );
  }, [activeUnit, openAiTutorWithPrompt]);

  const handleAskWordTutor = useCallback(
    (item: TheoryCoreVocab) => {
      openAiTutorWithPrompt(
        `Giải thích chi tiết cách dùng từ "${item.word}" (${item.pos}, ${item.ipa}) trong ngữ cảnh ${activeUnit.titleEn} (UEH CTD2) kèm 2 collocation hay dùng trong bài thi.`,
        `${item.word}: ${item.meaningVi}`
      );
    },
    [activeUnit.titleEn, openAiTutorWithPrompt]
  );

  const handleSelectUnit = (unitNum: number) => {
    setSelectedUnit(unitNum);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-[1440px] w-[96%] mx-auto py-4 pb-20 space-y-4 print:w-full print:max-w-none print:py-0 print:pb-0 print:bg-white">
      {/* Top Header Bar + 6-Unit Quick Selector Strip (hidden when printing) */}
      <div className="bg-white border border-emerald-100 rounded-2xl shadow-2xs p-3.5 sm:p-4 space-y-3 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToRoadmap}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs sm:text-sm font-bold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Lộ trình</span>
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-extrabold text-slate-900 whitespace-normal leading-tight flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-emerald-600 shrink-0 hidden sm:inline" />
                <span>Lý thuyết &amp; Sổ tay CTD2 (Units 1–6)</span>
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">
                Tổng hợp sơ đồ tư duy, bảng đối chiếu, công thức Writing/Speaking &amp; từ vựng cốt lõi chuẩn UEH ({reviewedUnits.length}/6 Unit đã ôn)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrintCheatSheet}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-600" />
              <span>In / Lưu PDF</span>
            </button>
            <button
              type="button"
              onClick={handleAskUnitTutor}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Hỏi Foxy AI Unit {activeUnit.unit}</span>
            </button>
          </div>
        </div>

        {/* Horizontally Scrollable 6-Unit Quick Selector */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {THEORY_UNITS.map((u) => {
            const isActive = u.unit === activeUnit.unit;
            const isListeningCore = u.examFocus === 'listening-vocab';
            const isReviewed = reviewedUnits.includes(u.unit);
            return (
              <button
                key={u.unit}
                type="button"
                data-theory-unit-tab={u.unit}
                onClick={() => handleSelectUnit(u.unit)}
                className={`shrink-0 rounded-xl px-3 py-2 text-left transition-all border cursor-pointer ${
                  isActive
                    ? isListeningCore
                      ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                      : 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                    : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold">{u.code}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : isListeningCore
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {isListeningCore ? 'Nghe/TV' : 'Đọc/Viết'}
                  </span>
                  {isReviewed && (
                    <span
                      data-unit-reviewed-badge={u.unit}
                      title="Đã ôn xong"
                      className={`inline-flex items-center justify-center rounded-full ${
                        isActive ? 'text-white' : 'text-emerald-600'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
                <div
                  className={`text-[11px] font-medium mt-0.5 ${
                    isActive ? 'text-white/90' : 'text-slate-500'
                  }`}
                >
                  {u.shortTitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Unit Hero Overview */}
      <div className="bg-white border border-emerald-100 rounded-2xl shadow-2xs p-4 sm:p-5 print:shadow-none print:border-slate-300 print:bg-white">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                {activeUnit.code}
              </span>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  activeUnit.examFocus === 'listening-vocab'
                    ? 'bg-orange-100 text-orange-800 border border-orange-200'
                    : 'bg-sky-100 text-sky-800 border border-sky-200'
                }`}
              >
                {activeUnit.examFocusLabel}
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">
              {activeUnit.titleEn}
            </h2>
            <p className="text-sm font-semibold text-emerald-700">{activeUnit.titleVi}</p>
            <p className="text-sm text-slate-600 leading-relaxed">{activeUnit.overviewVi}</p>
          </div>

          {/* Mark Unit Reviewed Toggle */}
          <div className="flex items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={handleToggleReviewed}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold border transition cursor-pointer ${
                isCurrentUnitReviewed
                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                  : 'bg-emerald-50/80 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isCurrentUnitReviewed ? '✓ Đã ôn xong Unit này' : 'Đã ôn xong Unit này'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline SVG Visual Diagrams Section */}
      <section className="bg-white border border-emerald-100 rounded-2xl shadow-2xs p-4 sm:p-5 space-y-3 print:shadow-none print:border-slate-300 print:bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              Sơ đồ trực quan (Visual Mindmap &amp; Flow)
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">{activeUnit.diagramCaptionVi}</p>
          </div>
        </div>
        <UnitTheoryDiagrams unit={activeUnit.unit} />
      </section>

      {/* Core Concept Cards */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {activeUnit.concepts.map((concept) => (
          <div
            key={concept.id}
            className="bg-white border border-emerald-100 rounded-2xl shadow-2xs p-4 sm:p-5 flex flex-col justify-between space-y-3 print:shadow-none print:border-slate-300 print:bg-white"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  {concept.badge || 'Concept'}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    openAiTutorWithPrompt(
                      `Giải thích dễ hiểu và cho ví dụ thực tế về "${concept.titleEn}" trong ${activeUnit.code} CTD2.`,
                      concept.summaryVi
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700 cursor-pointer print:hidden"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Hỏi Foxy</span>
                </button>
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">{concept.titleEn}</h3>
                <p className="text-xs font-semibold text-emerald-700">{concept.titleVi}</p>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{concept.summaryVi}</p>
              <ul className="space-y-2 pt-1">
                {concept.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700 leading-relaxed">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>

      {/* Responsive Comparison Tables */}
      {activeUnit.tables.map((table) => (
        <section
          key={table.id}
          className="bg-white border border-emerald-100 rounded-2xl shadow-2xs p-4 sm:p-5 space-y-3 print:shadow-none print:border-slate-300 print:bg-white"
        >
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Table2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                {table.titleVi}
              </h3>
              {table.subtitleVi && (
                <p className="text-xs sm:text-sm text-slate-500">{table.subtitleVi}</p>
              )}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[560px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-emerald-50/90 text-emerald-900">
                  {table.headers.map((h) => (
                    <th
                      key={h}
                      className="border-b border-emerald-200 px-3.5 py-2.5 font-extrabold whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {table.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3.5 py-2.5 align-top leading-relaxed ${
                          cIdx === 0
                            ? 'font-bold text-slate-900 bg-slate-50/40'
                            : 'text-slate-700'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {/* Structured Formula / Framework Section */}
      <section className="bg-white border border-emerald-100 rounded-2xl shadow-2xs p-4 sm:p-5 space-y-3.5 print:shadow-none print:border-slate-300 print:bg-white">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            {activeUnit.formulaBlock.titleVi}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500">
            {activeUnit.formulaBlock.subtitleVi}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {activeUnit.formulaBlock.steps.map((step) => {
            const tone = STEP_TONE_CLASSES[step.colorTone || 'emerald'];
            return (
              <div
                key={step.code}
                className={`rounded-xl border p-3.5 space-y-2 ${tone.border} ${tone.bg} print:bg-white print:border-slate-300`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-black ${tone.badge}`}
                  >
                    {step.code}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-slate-900 leading-tight">
                      {step.titleEn}
                    </div>
                    <div className="text-xs font-semibold text-slate-600">{step.titleVi}</div>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {step.descriptionVi}
                </p>
                <div className="rounded-lg bg-white/90 border border-slate-200/80 px-3 py-2 text-xs italic text-slate-700">
                  “{step.exampleEn}”
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Academic Expressions + Exam Tips */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Expressions */}
        <div className="bg-white border border-emerald-100 rounded-2xl shadow-2xs p-4 sm:p-5 space-y-3 print:shadow-none print:border-slate-300 print:bg-white">
          <div className="flex items-center gap-2">
            <MessageSquareText className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-extrabold text-slate-900">
              Cụm từ Học thuật ăn điểm (Academic Expressions)
            </h3>
          </div>
          <div className="space-y-2.5">
            {activeUnit.expressions.map((exp, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-1 print:bg-white"
              >
                <span className="inline-block rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                  {exp.categoryVi}
                </span>
                <div className="text-sm font-bold text-slate-900">{exp.phraseEn}</div>
                <p className="text-xs text-slate-600">{exp.usageVi}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Exam Tips */}
        <div className="bg-white border border-orange-200/80 rounded-2xl shadow-2xs p-4 sm:p-5 space-y-3 print:shadow-none print:border-slate-300 print:bg-white">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-orange-500" />
            <h3 className="text-base font-extrabold text-slate-900">
              Mẹo ăn điểm KTHP &amp; Tránh bẫy UEH CTD2
            </h3>
          </div>
          <ul className="space-y-2.5">
            {activeUnit.examTipsVi.map((tip, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-orange-100 bg-orange-50/50 p-3 text-sm text-slate-700 leading-relaxed print:bg-white print:border-slate-200"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500 text-[11px] font-extrabold text-white mt-0.5">
                  {idx + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Interactive Core Vocabulary Grid */}
      <section className="bg-white border border-emerald-100 rounded-2xl shadow-2xs p-4 sm:p-5 space-y-4 print:shadow-none print:border-slate-300 print:bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              Từ vựng cốt lõi {activeUnit.code} ({activeUnit.coreVocab.length} thuật ngữ)
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 print:hidden">
              Nghe phát âm UK/US, bấm 1 chạm lưu vào Sổ từ vựng hoặc hỏi Foxy AI đặt câu mẫu
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-emerald-200 bg-emerald-50/60 p-0.5 text-xs font-bold print:hidden">
            <button
              type="button"
              onClick={() => setAccent('en-GB')}
              className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                accent === 'en-GB'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-emerald-800 hover:bg-emerald-100/60'
              }`}
            >
              UK 🇬🇧
            </button>
            <button
              type="button"
              onClick={() => setAccent('en-US')}
              className={`rounded-lg px-2.5 py-1 transition cursor-pointer ${
                accent === 'en-US'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-emerald-800 hover:bg-emerald-100/60'
              }`}
            >
              US 🇺🇸
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {activeUnit.coreVocab.map((item) => {
            const isSaved = savedWordSet.has(item.word.trim().toLowerCase());
            const isSpeaking = speakingWord === item.word;
            return (
              <div
                key={item.word}
                className="flex flex-col justify-between rounded-xl border border-emerald-100 bg-gradient-to-b from-white to-emerald-50/25 p-3.5 space-y-2.5 hover:border-emerald-300 transition print:bg-white print:border-slate-300"
              >
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-extrabold text-slate-900 break-words">
                        {item.word}
                      </h4>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                        <span className="font-semibold text-emerald-700">{item.pos}</span>
                        <span className="font-mono">{item.ipa}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakWord(item.word)}
                      aria-label={`Phát âm ${item.word}`}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition cursor-pointer print:hidden ${
                        isSpeaking
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 leading-snug pt-0.5">
                    {item.meaningVi}
                  </p>
                  <p className="text-[11px] italic text-slate-500 leading-relaxed">
                    “{item.exampleEn}”
                  </p>
                </div>

                <div className="flex items-center gap-1.5 pt-1 border-t border-emerald-100/80 print:hidden">
                  <button
                    type="button"
                    onClick={() => handleSaveCoreVocab(item, activeUnit.unit)}
                    className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                      isSaved
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-300 hover:text-emerald-700'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>Đã lưu</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Lưu từ</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAskWordTutor(item)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-orange-200 bg-orange-50/70 px-2.5 py-1.5 text-[11px] font-bold text-orange-700 hover:bg-orange-100 transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Foxy AI</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Practice CTA Card (hidden when printing) */}
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-orange-50 p-4 sm:p-5 shadow-2xs print:hidden">
        <div className="flex flex-col gap-3.5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
              <span>Sẵn sàng thực chiến {activeUnit.code}</span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              Áp dụng ngay lý thuyết vào bài tập chuẩn KTHP
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Đích trọng tâm: <strong className="text-emerald-800">{activePracticeTarget.primaryLabel}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activePracticeTarget.secondaryPills.map((pill) => (
              <button
                key={`${pill.stage}-${pill.nodeId}`}
                type="button"
                onClick={() => onNavigateStage?.(pill.stage, pill.nodeId)}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 hover:border-emerald-300 transition cursor-pointer"
              >
                <span>{pill.label}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                onNavigateStage?.(
                  activePracticeTarget.primaryStage,
                  activePracticeTarget.primaryNodeId
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 transition cursor-pointer"
            >
              <span>Luyện tập Unit này →</span>
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Unit Pagination (hidden when printing) */}
      <div className="flex items-center justify-between gap-3 pt-1 print:hidden">
        <button
          type="button"
          disabled={activeUnit.unit <= 1}
          onClick={() => handleSelectUnit(activeUnit.unit - 1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-emerald-800 hover:bg-emerald-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Unit trước</span>
        </button>
        <span className="text-xs font-bold text-slate-500">
          Unit {activeUnit.unit} / {THEORY_UNITS.length}
        </span>
        <button
          type="button"
          disabled={activeUnit.unit >= THEORY_UNITS.length}
          onClick={() => handleSelectUnit(activeUnit.unit + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-emerald-800 hover:bg-emerald-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          <span>Unit tiếp</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
