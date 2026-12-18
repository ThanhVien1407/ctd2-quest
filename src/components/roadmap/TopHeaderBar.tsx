import React, { useMemo } from 'react';
import {
  AlertCircle,
  BookMarked,
  BookmarkCheck,
  BookOpen,
  Compass,
  FileCheck2,
  Flame,
  Headphones,
  Map,
  PenTool,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { StageId } from '../../types/app';
import { LeafyMascot as FoxyMascot } from '../mascot/LeafyMascot';
import { ALL_ROADMAP_NODES } from './roadmapData';

export interface TopHeaderBarProps {
  activeView: 'roadmap' | 'theory' | StageId;
  onNavigateRoadmap: () => void;
  onNavigateTheory: () => void;
  onNavigateStage: (stage: StageId, initialNodeId?: string) => void;
}

const NAV_TABS: {
  id: 'roadmap' | 'theory' | StageId;
  label: string;
  shortLabel: string;
  accentHex: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'roadmap', label: 'Lộ trình', shortLabel: 'Map', accentHex: '#10B981', icon: Map },
  { id: 'theory', label: 'Lý thuyết', shortLabel: 'Lý thuyết', accentHex: '#0D9488', icon: BookMarked },
  { id: 'vocab', label: '1. Từ vựng', shortLabel: 'Vocab', accentHex: '#6366F1', icon: BookOpen },
  { id: 'listening', label: '2. Nghe', shortLabel: 'Nghe', accentHex: '#0EA5E9', icon: Headphones },
  { id: 'reading', label: '3. Đọc', shortLabel: 'Đọc', accentHex: '#10B981', icon: Compass },
  { id: 'writing', label: '4. Viết', shortLabel: 'Viết', accentHex: '#FB923C', icon: PenTool },
  { id: 'mock', label: '5. Thi thử', shortLabel: 'Thi', accentHex: '#F43F5E', icon: FileCheck2 },
];

export function TopHeaderBar({
  activeView,
  onNavigateRoadmap,
  onNavigateTheory,
  onNavigateStage,
}: TopHeaderBarProps) {
  const { xp, streak, completedNodes, savedWords, mistakes } = useApp();

  const readinessPct = useMemo(() => {
    const done = ALL_ROADMAP_NODES.filter((n) => completedNodes.includes(n.id)).length;
    return Math.min(100, Math.round((done / ALL_ROADMAP_NODES.length) * 100));
  }, [completedNodes]);

  const unresolvedMistakes = useMemo(
    () => mistakes.filter((m) => !m.resolved).length,
    [mistakes]
  );

  return (
    <header className="sticky top-0 z-30 w-full h-14 bg-white/94 backdrop-blur-md border-b border-emerald-100/90 shadow-2xs flex items-center overflow-x-hidden print:hidden">
      <div className="max-w-[1440px] w-[96%] mx-auto flex flex-nowrap items-center justify-between gap-1.5 md:gap-3 min-w-0">
        {/* Brand Logo with Petite Orange Fox Mascot */}
        <button
          type="button"
          onClick={onNavigateRoadmap}
          className="shrink-0 flex items-center gap-1.5 sm:gap-2 text-left group cursor-pointer"
          aria-label="Về trang lộ trình CTD2 Quest"
        >
          <div className="rounded-xl bg-[#FFF7ED] p-0.5 sm:p-1 border border-[#FED7AA] group-hover:border-[#FB923C] transition-colors shadow-2xs">
            <FoxyMascot mood="idle" size={28} showAura={false} />
          </div>
          <div className="hidden sm:block shrink-0">
            <div className="text-sm font-extrabold tracking-tight text-slate-800 leading-none whitespace-nowrap">
              CTD2 <span className="text-emerald-600">Quest</span>
            </div>
            <div className="hidden xl:block text-[10px] font-semibold text-[#EA580C] mt-0.5 whitespace-nowrap">
              UEH Academic English
            </div>
          </div>
        </button>

        {/* Horizontally Scrollable Single-Row Nav Strip (Safe-centered via mx-auto, never clips edge tabs) */}
        <nav className="flex-1 min-w-0 flex items-center overflow-x-auto no-scrollbar py-0.5">
          <div className="flex items-center gap-1 md:gap-1.5 mx-auto">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  title={tab.label}
                  onClick={() => {
                    if (tab.id === 'roadmap') {
                      onNavigateRoadmap();
                    } else if (tab.id === 'theory') {
                      onNavigateTheory();
                    } else {
                      onNavigateStage(tab.id);
                    }
                  }}
                  className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1 rounded-xl px-1.5 md:px-2 py-1.5 text-[12.5px] 2xl:px-3 2xl:text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'text-white shadow-sm ring-1 sm:ring-2 ring-orange-100'
                      : 'text-slate-600 hover:bg-[#FFF7ED] hover:text-slate-900'
                  }`}
                  style={isActive ? { backgroundColor: tab.accentHex } : undefined}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden md:inline">{tab.label}</span>
                  <span
                    className={
                      isActive ? 'inline md:hidden text-[11px]' : 'hidden sm:inline md:hidden text-[11px]'
                    }
                  >
                    {tab.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Condensed Single-Row Stats & Badges */}
        <div className="shrink-0 flex items-center gap-1">
          {/* Readiness Bar (lg+) */}
          <div
            title={`Độ sẵn sàng thi KTHP: ${readinessPct}%`}
            className="hidden lg:flex items-center gap-1.5 rounded-xl bg-emerald-50/95 border border-emerald-200 px-2 py-0.5"
          >
            <span className="text-[11px] font-extrabold text-emerald-800">A+</span>
            <div className="w-14 xl:w-20 h-2 rounded-full bg-emerald-200/70 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-[#FB923C] transition-all duration-500"
                style={{ width: `${Math.max(4, readinessPct)}%` }}
              />
            </div>
            <span className="text-[11px] font-extrabold text-emerald-700">{readinessPct}%</span>
          </div>

          {/* Streak */}
          <div
            title="Chuỗi ngày học liên tiếp"
            className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] px-1.5 py-0.5 text-[11px] font-extrabold text-[#EA580C]"
          >
            <Flame className="w-3.5 h-3.5 fill-[#FB923C] text-[#EA580C] shrink-0" />
            <span>{streak}</span>
          </div>

          {/* XP */}
          <div
            title={`Chuỗi ${streak} ngày • ${xp} XP`}
            className="inline-flex items-center gap-1 rounded-xl bg-[#FFEDD5]/85 border border-[#FDBA74] px-1.5 py-0.5 text-[11px] font-extrabold text-[#C2410C] whitespace-nowrap"
          >
            <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#FB923C] text-[#EA580C] shrink-0" />
            <span>{xp}</span>
            <span className="hidden sm:inline">XP</span>
          </div>

          {/* My Wordbook Badge */}
          <button
            type="button"
            onClick={() => onNavigateStage('vocab', 'vocab-wordbook')}
            title="Từ vựng của tôi"
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-1.5 py-0.5 text-[11px] font-extrabold text-indigo-700 transition-colors cursor-pointer"
          >
            <BookmarkCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>{savedWords.length}</span>
          </button>

          {/* Mistake Bank Badge */}
          <button
            type="button"
            onClick={() => onNavigateStage('mock', 'mock-mistakes')}
            title="Ngân hàng lỗi sai cần sửa"
            className={`inline-flex items-center gap-1 rounded-xl border px-1.5 py-0.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
              unresolvedMistakes > 0
                ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span>{unresolvedMistakes}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
