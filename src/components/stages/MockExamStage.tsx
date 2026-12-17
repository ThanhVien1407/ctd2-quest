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
  const [compactHeader, setCompactHeader] = useState(false);

  useEffect(() => {
    if (initialNodeId) {
      setActiveTab(resolveInitialTab(initialNodeId));
    }
  }, [initialNodeId]);

  useEffect(() => {
    if (activeTab === 'mock-full') {
      setCompactHeader(false);
    }
  }, [activeTab]);

  const unresolvedCount = useMemo(
    () => mistakes.filter((m) => !m.resolved).length,
    [mistakes]
  );

  const bestMockScore = useMemo(() => {
    if (mockHistory.length === 0) return null;
    return Math.max(...mockHistory.map((m) => m.totalScore100));
  }, [mockHistory]);

  return (
    <div
      className={`max-w-[1440px] w-[96%] mx-auto ${
        compactHeader ? 'py-2 space-y-2.5' : 'py-4 space-y-4'
      }`}
    >
      {/* Slim Single-Row Stage 5 Toolbar (condenses further during active zero-scroll drills) */}
      <div
        className={`rounded-2xl border border-rose-200/90 bg-white/95 shadow-2xs ${
          compactHeader ? 'px-3 py-1.5' : 'px-4 py-2.5 sm:px-5 sm:py-3'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToRoadmap}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
              title="Quay về Lộ trình học"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lộ trình</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-rose-500 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
                Chặng 5
              </span>
              <h1 className="text-sm sm:text-base font-black text-slate-900">
                Phòng Thi Thử KTHP
              </h1>
              {!compactHeader && (
                <span className="hidden lg:inline-block rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                  {MOCK_TESTS.length} Đề JSON (70đ L-V-R + 30đ Writing)
                </span>
              )}
              {bestMockScore !== null && (
                <span className="hidden md:inline-flex items-center gap-1 rounded-lg bg-[#FFF7ED] px-2 py-0.5 text-[11px] font-extrabold text-[#C2410C] border border-[#FB923C]/50">
                  <Trophy className="h-3 w-3 text-[#FB923C]" />
                  Best: {bestMockScore}/100đ
                </span>
              )}
            </div>
          </div>

          {/* 3-Mode Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-rose-100 bg-rose-50/60 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('mock-full')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                activeTab === 'mock-full'
                  ? 'bg-rose-500 text-white shadow-2xs'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              <span>Full Test</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('mock-parts')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                activeTab === 'mock-parts'
                  ? 'bg-rose-500 text-white shadow-2xs'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Luyện từng Part</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('mock-mistakes')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                activeTab === 'mock-mistakes'
                  ? 'bg-rose-500 text-white shadow-2xs'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              {unresolvedCount > 0 ? (
                <AlertOctagon className="h-3.5 w-3.5" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5" />
              )}
              <span>Lỗi sai</span>
              {unresolvedCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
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

      {activeTab === 'mock-parts' && (
        <PartPracticeMode
          onMascotMood={onMascotMood}
          onCompactHeaderChange={setCompactHeader}
        />
      )}

      {activeTab === 'mock-mistakes' && (
        <MistakeBankMode
          onJumpToFullTest={() => setActiveTab('mock-full')}
          onMascotMood={onMascotMood}
          onCompactHeaderChange={setCompactHeader}
        />
      )}
    </div>
  );
}

export default MockExamStage;
