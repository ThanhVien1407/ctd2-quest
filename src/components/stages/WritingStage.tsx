import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  PenTool,
  ShieldCheck,
  Wand2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { StageProps } from '../../types/app';
import {
  PARAPHRASE_DRILLS,
  WRITING_PROMPTS,
  WRITING_QUIZ_QUESTIONS,
} from '../../data/writingData';
import { ParaphraseDrillMode } from './writing/ParaphraseDrillMode';
import { WritingQuizMode } from './writing/WritingQuizMode';
import { WritingStudioMode } from './writing/WritingStudioMode';

type WritingModeId = 'write-studio' | 'write-paraphrase' | 'write-hedging';

function resolveMode(nodeId?: string): WritingModeId {
  if (nodeId === 'write-paraphrase') return 'write-paraphrase';
  if (nodeId === 'write-hedging') return 'write-hedging';
  return 'write-studio';
}

const MODE_TABS: {
  id: WritingModeId;
  shortLabel: string;
  title: string;
  subtitle: string;
  countBadge: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'write-studio',
    shortLabel: 'Studio (30đ)',
    title: 'Writing Studio (Viết luận 30đ)',
    subtitle: '15 đề LMS & Units 1–6 • B2 vs C1 • Rubric',
    countBadge: `${WRITING_PROMPTS.length} đề`,
    icon: PenTool,
  },
  {
    id: 'write-paraphrase',
    shortLabel: 'Paraphrase',
    title: 'Paraphrase Drill',
    subtitle: '5 kỹ thuật viết lại câu chuẩn C1',
    countBadge: `${PARAPHRASE_DRILLS.length} câu`,
    icon: Wand2,
  },
  {
    id: 'write-hedging',
    shortLabel: 'Hedging & Quiz',
    title: 'Hedging & Essay Quizzes',
    subtitle: 'Trọn bộ Quiz LMS Hedging, Unit 1 & Kahoot',
    countBadge: `${WRITING_QUIZ_QUESTIONS.length} câu`,
    icon: ShieldCheck,
  },
];

export function WritingStage({ initialNodeId, onBackToRoadmap, onMascotMood }: StageProps) {
  const { completedNodes, setMascot } = useApp();
  const [activeMode, setActiveMode] = useState<WritingModeId>(() => resolveMode(initialNodeId));
  const [quizProgressPct, setQuizProgressPct] = useState<number>(0);
  const [quizScoreLabel, setQuizScoreLabel] = useState<string>('');

  useEffect(() => {
    setActiveMode(resolveMode(initialNodeId));
  }, [initialNodeId]);

  const completedWritingCount = ['write-studio', 'write-paraphrase', 'write-hedging'].filter((id) =>
    completedNodes.includes(id)
  ).length;

  const handleQuizProgress = useCallback((pct: number, label: string) => {
    setQuizProgressPct(pct);
    setQuizScoreLabel(label);
  }, []);

  const handleSelectMode = (mode: WritingModeId) => {
    setActiveMode(mode);
    const tipMap: Record<WritingModeId, string> = {
      'write-studio':
        'Nhớ có đủ Counter-argument + Refutation và dùng Hedging để đạt mốc 25–30/30đ nhé!',
      'write-paraphrase':
        'Kết hợp Danh từ hóa (Nominalization) + Từ đồng nghĩa giúp câu văn bứt phá lên C1!',
      'write-hedging':
        'Tránh các từ quá tuyệt đối (definitely, obviously, all users) khi chọn đáp án Hedging nhé!',
    };
    setMascot('think', tipMap[mode]);
    onMascotMood?.('think', tipMap[mode]);
  };

  const isCompactQuiz = activeMode === 'write-hedging';

  return (
    <div
      className={`max-w-[1440px] w-[96%] mx-auto ${
        isCompactQuiz ? 'pt-2.5 pb-3 space-y-2.5' : 'pt-4 pb-16 space-y-4'
      }`}
    >
      {/* =====================================================================
          HEADER: COMPACT ~48PX TOOLBAR + 3PX PROGRESS BAR IN QUIZ MODE,
          OR FULL STAGE HEADER IN STUDIO / PARAPHRASE MODES
         ===================================================================== */}
      {isCompactQuiz ? (
        <div className="relative rounded-2xl bg-white border border-orange-200/90 shadow-2xs overflow-hidden">
          <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBackToRoadmap}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-50 hover:bg-[#FFF7ED] border border-orange-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#FB923C]" />
                <span className="hidden sm:inline">Lộ trình</span>
              </button>

              <span className="hidden md:inline-flex items-center rounded-lg bg-gradient-to-r from-[#FB923C] to-amber-500 px-2 py-1 text-[11px] font-bold text-white">
                Chặng 4 • Writing C1
              </span>
            </div>

            {/* Compact Mode Tabs */}
            <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl">
              {MODE_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeMode === tab.id;
                const isDone = completedNodes.includes(tab.id);
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSelectMode(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-2xs ring-1 ring-orange-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`w-3.5 h-3.5 ${
                        isActive ? 'text-[#FB923C]' : 'text-slate-500'
                      }`}
                    />
                    <span>{tab.shortLabel}</span>
                    {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs font-bold text-slate-600">
              {quizScoreLabel && (
                <span className="rounded-lg bg-[#FFF7ED] border border-orange-200 px-2 py-0.5 text-[11px] text-orange-900">
                  {quizScoreLabel}
                </span>
              )}
              <span className="text-[11px] text-emerald-700">
                {completedWritingCount}/3 nhánh
              </span>
            </div>
          </div>

          {/* 3px Progress Bar along bottom edge of Compact Toolbar */}
          <div className="h-[3px] w-full bg-slate-100">
            <div
              className="h-full bg-gradient-to-r from-[#FB923C] via-amber-400 to-emerald-500 transition-all duration-300"
              style={{ width: `${Math.max(4, quizProgressPct)}%` }}
            />
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-orange-200/90 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-[#FFF7ED] via-amber-50/60 to-emerald-500/10 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-orange-100">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBackToRoadmap}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#FFF7ED] border border-orange-200 px-3 py-2 text-xs font-bold text-slate-700 shadow-2xs transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#FB923C]" />
                Lộ trình
              </button>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-gradient-to-r from-[#FB923C] to-amber-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-2xs">
                    Chặng 4 • Writing C1
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    Part 4 KTHP: 30 / 100 điểm
                  </span>
                </div>
                <h1 className="text-base sm:text-xl font-extrabold text-slate-900 mt-0.5">
                  Argumentative Essay Studio, Paraphrasing & Hedging
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-2xl bg-white/90 border border-emerald-200 px-3.5 py-1.5">
              <ClipboardCheck className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-slate-700">
                Hoàn thành: {completedWritingCount}/3 nhánh Writing
              </span>
            </div>
          </div>

          {/* 3 Mode Switcher Tabs */}
          <div className="p-2.5 grid grid-cols-1 md:grid-cols-3 gap-2.5 bg-slate-50/50">
            {MODE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeMode === tab.id;
              const isDone = completedNodes.includes(tab.id);

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectMode(tab.id)}
                  className={`text-left rounded-2xl p-3 border transition-all flex items-start gap-3 cursor-pointer ${
                    isActive
                      ? 'bg-white border-[#FB923C] ring-2 ring-orange-200/80 shadow-sm'
                      : 'bg-white/80 border-slate-200/90 hover:border-orange-300 hover:bg-white'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isActive
                        ? 'bg-gradient-to-br from-[#FB923C] to-amber-500 text-white shadow-xs'
                        : 'bg-[#FFF7ED] text-[#FB923C] border border-orange-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                        {tab.title}
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0 rounded-full bg-[#FFF7ED] border border-orange-200 px-2 py-0.5 text-[10px] font-bold text-orange-900">
                        {tab.countBadge}
                        {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">{tab.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode Body */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeMode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.16 }}
        >
          {activeMode === 'write-studio' && (
            <WritingStudioMode onNotifyMascot={onMascotMood} />
          )}
          {activeMode === 'write-paraphrase' && (
            <ParaphraseDrillMode onNotifyMascot={onMascotMood} />
          )}
          {activeMode === 'write-hedging' && (
            <WritingQuizMode
              onNotifyMascot={onMascotMood}
              onProgressChange={handleQuizProgress}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default WritingStage;
