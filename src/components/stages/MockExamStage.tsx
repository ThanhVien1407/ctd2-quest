import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  Flame,
  Layers,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MOCK_TESTS } from '../../data/mockTests';
import type { StageProps } from '../../types/app';
import { FullExamMode } from './mock/FullExamMode';
import { MistakeBankMode } from './mock/MistakeBankMode';
import { PartPracticeMode } from './mock/PartPracticeMode';

type MockModeTab = 'mock-full' | 'mock-parts' | 'mock-mistakes';

function resolveInitialTab(initialNodeId?: string): MockModeTab {
  if (initialNodeId === 'mock-parts') return 'mock-parts';
  if (initialNodeId === 'mock-mistakes') return 'mock-mistakes';
  return 'mock-full';
}

export function MockExamStage({
  initialNodeId,
  onBackToRoadmap,
  onMascotMood,
}: StageProps) {
  const { mistakes, mockHistory } = useApp();
  const [activeTab, setActiveTab] = useState<MockModeTab>(() =>
    resolveInitialTab(initialNodeId)
  );

  useEffect(() => {
    if (initialNodeId) {
      setActiveTab(resolveInitialTab(initialNodeId));
    }
  }, [initialNodeId]);

  const unresolvedCount = useMemo(
    () => mistakes.filter((m) => !m.resolved).length,
    [mistakes]
  );

  const bestMockScore = useMemo(() => {
    if (mockHistory.length === 0) return null;
    return Math.max(...mockHistory.map((m) => m.totalScore100));
  }, [mockHistory]);

  return (
    <div className="max-w-[1440px] w-[96%] mx-auto py-5 space-y-5">
      {/* Stage 5 Header Banner (Rose #F43F5E + Emerald + Soft Apricot #FB923C harmony) */}
      <div className="rounded-3xl border border-rose-200/90 bg-white/95 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBackToRoadmap}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              title="Quay về Lộ trình học"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-rose-500 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                  Chặng 5 • Đích A+ KTHP
                </span>
                <span className="rounded-lg bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                  {MOCK_TESTS.length} Đề JSON Chuẩn UEH LMS (70đ L-V-R + 30đ Writing)
                </span>
                <span className="rounded-lg bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-extrabold text-[#EA580C] border border-[#FDBA74]">
                  +120 XP Full Test
                </span>
                {bestMockScore !== null && (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-extrabold text-[#C2410C] border border-[#FB923C]/50">
                    <Trophy className="h-3 w-3 text-[#FB923C]" />
                    Best: {bestMockScore}/100đ
                  </span>
                )}
              </div>
              <h1 className="mt-1 text-lg sm:text-2xl font-black text-slate-900">
                Phòng Thi Thử KTHP & Ngân Hàng Lỗi Sai
              </h1>
            </div>
          </div>

          {/* 3-Mode Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-rose-100 bg-rose-50/60 p-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('mock-full')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                activeTab === 'mock-full'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <Flame className="h-4 w-4" />
              <span>Thi thử Full Test</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('mock-parts')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                activeTab === 'mock-parts'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>Luyện lẻ từng Part</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('mock-mistakes')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                activeTab === 'mock-mistakes'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              {unresolvedCount > 0 ? (
                <AlertOctagon className="h-4 w-4" />
              ) : (
                <ShieldAlert className="h-4 w-4" />
              )}
              <span>Ngân hàng Lỗi sai</span>
              {unresolvedCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                    activeTab === 'mock-mistakes'
                      ? 'bg-white text-rose-600'
                      : 'bg-rose-500 text-white'
                  }`}
                >
                  {unresolvedCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Active Mode Content */}
      {activeTab === 'mock-full' && (
        <FullExamMode
          onJumpToMistakes={() => setActiveTab('mock-mistakes')}
          onMascotMood={onMascotMood}
        />
      )}

      {activeTab === 'mock-parts' && <PartPracticeMode onMascotMood={onMascotMood} />}

      {activeTab === 'mock-mistakes' && (
        <MistakeBankMode
          onJumpToFullTest={() => setActiveTab('mock-full')}
          onMascotMood={onMascotMood}
        />
      )}
    </div>
  );
}

export default MockExamStage;
