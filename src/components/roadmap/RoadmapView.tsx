import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Coffee,
  Compass,
  FileCheck2,
  Flag,
  Gift,
  Headphones,
  Heart,
  Layers,
  PenTool,
  QrCode,
  Sparkles,
  Star,
  Trophy,
  Unlock,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { StageId } from '../../types/app';
import { LeafyMascot } from '../mascot/LeafyMascot';
import {
  ALL_ROADMAP_NODES,
  ROADMAP_STAGES,
  type RoadmapStageConfig,
  type RoadmapSubNode,
} from './roadmapData';

export interface RoadmapViewProps {
  onSelectStageNode: (stage: StageId, nodeId?: string) => void;
}

type OverviewWaypointPayload =
  | { type: 'start' }
  | { type: 'station'; stage: RoadmapStageConfig }
  | {
      type: 'chest';
      stage: RoadmapStageConfig;
      chest: NonNullable<RoadmapStageConfig['chestAfter']>;
    }
  | { type: 'finish' };

interface OverviewWaypoint {
  key: string;
  xPct: number;
  y: number;
  payload: OverviewWaypointPayload;
}

const STAGE_ICONS: Record<StageId, React.ComponentType<{ className?: string }>> = {
  vocab: BookOpen,
  listening: Headphones,
  reading: Compass,
  writing: PenTool,
  mock: FileCheck2,
};

// Gentle S-curve horizontal positions for the 5 Main Stage Stations
const STATION_X_PCT = [30, 70, 30, 70, 34];

function buildSmoothSvgPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midY = (prev.y + curr.y) / 2;
    d += ` C ${prev.x} ${midY}, ${curr.x} ${midY}, ${curr.x} ${curr.y}`;
  }
  return d;
}

export function RoadmapView({ onSelectStageNode }: RoadmapViewProps) {
  const {
    xp,
    completedNodes,
    openedChests,
    savedWords,
    mistakes,
    mockHistory,
    mascotMood,
    mascotMessage,
    openChest,
    setMascot,
  } = useApp();

  const [activeDrawerStage, setActiveDrawerStage] = useState<RoadmapStageConfig | null>(null);
  const [selectedChestNotice, setSelectedChestNotice] = useState<{
    chestId: string;
    title: string;
    stage: RoadmapStageConfig;
    xpReward: number;
  } | null>(null);
  const [qrLoadError, setQrLoadError] = useState(false);

  // Close Stage Drawer on Escape key
  useEffect(() => {
    if (!activeDrawerStage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveDrawerStage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDrawerStage]);

  const totalNodes = ALL_ROADMAP_NODES.length;
  const completedValidCount = useMemo(
    () => ALL_ROADMAP_NODES.filter((n) => completedNodes.includes(n.id)).length,
    [completedNodes]
  );
  const readinessPct = Math.min(100, Math.round((completedValidCount / totalNodes) * 100));
  const unresolvedMistakesCount = useMemo(
    () => mistakes.filter((m) => !m.resolved).length,
    [mistakes]
  );
  const bestMockScore = useMemo(
    () => (mockHistory.length > 0 ? Math.max(...mockHistory.map((m) => m.totalScore100)) : null),
    [mockHistory]
  );

  // Determine which of the 5 Main Stations is currently the active frontier
  const activeStageId = useMemo<StageId>(() => {
    for (const st of ROADMAP_STAGES) {
      const allDone = st.nodes.every((n) => completedNodes.includes(n.id));
      if (!allDone) return st.id;
    }
    return 'mock';
  }, [completedNodes]);

  // Overview Winding Trail: Start -> 5 Main Stations (+ 4 Treasure Chests) -> Finish A+
  const { waypoints, totalHeight } = useMemo(() => {
    const list: OverviewWaypoint[] = [];
    let currentY = 66;

    list.push({
      key: 'start',
      xPct: 50,
      y: currentY,
      payload: { type: 'start' },
    });

    ROADMAP_STAGES.forEach((stage, idx) => {
      currentY += 132;
      list.push({
        key: `station-${stage.id}`,
        xPct: STATION_X_PCT[idx % STATION_X_PCT.length],
        y: currentY,
        payload: { type: 'station', stage },
      });

      if (stage.chestAfter) {
        currentY += 116;
        list.push({
          key: stage.chestAfter.id,
          xPct: 50,
          y: currentY,
          payload: { type: 'chest', stage, chest: stage.chestAfter },
        });
      }
    });

    currentY += 138;
    list.push({
      key: 'finish',
      xPct: 50,
      y: currentY,
      payload: { type: 'finish' },
    });

    return { waypoints: list, totalHeight: currentY + 86 };
  }, []);

  const svgPoints = useMemo(
    () => waypoints.map((wp) => ({ x: wp.xPct * 10, y: wp.y })),
    [waypoints]
  );

  const fullPathD = useMemo(() => buildSmoothSvgPath(svgPoints), [svgPoints]);

  const progressPathD = useMemo(() => {
    let activeWpIdx = waypoints.findIndex(
      (wp) => wp.payload.type === 'station' && wp.payload.stage.id === activeStageId
    );
    if (completedValidCount === totalNodes) {
      activeWpIdx = waypoints.length - 1;
    }
    if (activeWpIdx < 1) activeWpIdx = 1;
    return buildSmoothSvgPath(svgPoints.slice(0, activeWpIdx + 1));
  }, [waypoints, svgPoints, activeStageId, completedValidCount, totalNodes]);

  const handleChestClick = (
    stage: RoadmapStageConfig,
    chest: NonNullable<RoadmapStageConfig['chestAfter']>
  ) => {
    if (openedChests.includes(chest.id)) {
      setMascot('cheer', `${chest.title} đã mở rồi! Cùng Cáo nhỏ chinh phục trạm kế tiếp nhé!`);
      return;
    }
    const stageDoneCount = stage.nodes.filter((n) => completedNodes.includes(n.id)).length;
    if (stageDoneCount >= 1) {
      openChest(chest.id, chest.xpReward);
      setSelectedChestNotice(null);
    } else {
      setSelectedChestNotice((prev) =>
        prev?.chestId === chest.id
          ? null
          : {
              chestId: chest.id,
              title: chest.title,
              stage,
              xpReward: chest.xpReward,
            }
      );
    }
  };

  const getRecommendedNode = (stage: RoadmapStageConfig): RoadmapSubNode => {
    return stage.nodes.find((n) => !completedNodes.includes(n.id)) || stage.nodes[0];
  };

  return (
    <div className="max-w-[1440px] w-[96%] mx-auto pt-5 pb-20 overflow-x-hidden">
      {/* Hero Dashboard Card (Emerald + Soft Orange/Apricot Harmony) */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-600 p-5 sm:p-7 text-white shadow-xl shadow-emerald-900/10 mb-6 border border-emerald-400/30"
      >
        <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-[#FB923C]/20 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-20 h-48 w-48 rounded-full bg-emerald-300/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="shrink-0 rounded-2xl bg-[#FFF7ED] p-2 shadow-lg ring-4 ring-[#FED7AA]/60">
              <LeafyMascot mood={mascotMood} size={76} />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED]/20 border border-[#FED7AA]/40 px-3 py-0.5 text-xs font-bold tracking-wide backdrop-blur-sm mb-1.5 text-[#FFF7ED]">
                <Sparkles className="w-3.5 h-3.5 text-[#FDBA74]" />
                <span>Lộ trình 5 Trạm Tiếng Anh Chuyên Ngành CTD2 • UEH</span>
              </div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight">
                Bản đồ Chinh phục A+ KTHP
              </h1>
              <p className="text-emerald-50 text-xs sm:text-sm mt-1 max-w-2xl">
                {mascotMessage}
              </p>
            </div>
          </div>

          {/* Readiness & Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-white/15 backdrop-blur-sm px-4 py-3 border border-white/20">
              <div className="text-[11px] text-emerald-100 font-medium">Độ sẵn sàng</div>
              <div className="text-xl font-extrabold flex items-baseline gap-1 mt-0.5">
                {readinessPct}%
                <span className="text-[11px] font-normal text-emerald-100">
                  ({completedValidCount}/{totalNodes})
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#FFF7ED]/95 px-4 py-3 border border-[#FED7AA] text-slate-800 shadow-sm">
              <div className="text-[11px] text-[#C2410C] font-bold">Kinh nghiệm</div>
              <div className="text-xl font-extrabold flex items-center gap-1 text-[#EA580C] mt-0.5">
                <Zap className="w-4 h-4 fill-[#FB923C] text-[#EA580C]" />
                {xp} XP
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectStageNode('vocab', 'vocab-wordbook')}
              className="rounded-2xl bg-white/15 hover:bg-white/25 transition-colors backdrop-blur-sm px-4 py-3 border border-white/20 text-left cursor-pointer"
            >
              <div className="text-[11px] text-emerald-100 font-medium">Sổ từ của tôi</div>
              <div className="text-xl font-extrabold mt-0.5">{savedWords.length} từ</div>
            </button>

            <button
              type="button"
              onClick={() => onSelectStageNode('mock', 'mock-mistakes')}
              className="rounded-2xl bg-white/15 hover:bg-white/25 transition-colors backdrop-blur-sm px-4 py-3 border border-white/20 text-left cursor-pointer"
            >
              <div className="text-[11px] text-emerald-100 font-medium">Lỗi cần sửa</div>
              <div className="text-xl font-extrabold mt-0.5">
                {unresolvedMistakesCount > 0
                  ? `${unresolvedMistakesCount} câu`
                  : bestMockScore
                  ? `${bestMockScore}/100đ`
                  : '0 câu'}
              </div>
            </button>
          </div>
        </div>

        {/* Official KTHP Blueprint Strip */}
        <div className="relative z-10 mt-4 pt-3.5 border-t border-white/20 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-emerald-50">Cấu trúc KTHP (100đ):</span>
            <span className="rounded-full bg-white/20 px-3 py-0.5 font-semibold">
              70đ Trắc nghiệm L-V-R (Nghe U2,4,6 • Từ vựng U1–6 • Đọc U1,3,5)
            </span>
            <span className="rounded-full bg-[#FFF7ED] text-[#C2410C] px-3 py-0.5 font-extrabold shadow-2xs">
              30đ Writing Argumentative Essay
            </span>
          </div>
          <span className="text-emerald-50 font-medium">
            🦊 Bấm vào bất kỳ <strong>Trạm lớn (1–5)</strong> nào để mở danh sách bài học chi tiết!
          </span>
        </div>
      </motion.section>

      {/* Quick 5-Station Overview Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6">
        {ROADMAP_STAGES.map((stage) => {
          const Icon = STAGE_ICONS[stage.id];
          const doneCount = stage.nodes.filter((n) => completedNodes.includes(n.id)).length;
          const isCurrent = stage.id === activeStageId;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveDrawerStage(stage)}
              className={`group flex items-center justify-between gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 text-left transition-all cursor-pointer border-2 ${
                isCurrent
                  ? 'border-[#FB923C] bg-[#FFF7ED]/50 shadow-md shadow-orange-500/10'
                  : 'border-emerald-100 hover:border-[#FDBA74] shadow-2xs hover:shadow-sm'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs group-hover:scale-105 transition-transform"
                  style={{ backgroundColor: stage.accentHex }}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-800 truncate">
                    Trạm {stage.stageNumber}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {stage.title.replace(/^Chặng \d+:\s*/, '')}
                  </div>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#FFF7ED] border border-[#FED7AA] px-2 py-0.5 text-[11px] font-extrabold text-[#C2410C]">
                {doneCount}/{stage.nodes.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Interactive 5-Station Winding SVG Adventure Map */}
      <div className="relative rounded-[2rem] bg-gradient-to-b from-white via-[#F0FDF4] to-[#FFF7ED]/60 border-2 border-emerald-200/80 shadow-sm overflow-hidden">
        <div
          className="absolute inset-0 opacity-35 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#86EFAC 1.35px, transparent 1.35px)',
            backgroundSize: '30px 30px',
          }}
        />

        {/* Mobile (< md): Single Centered 1-Column Vertical Trail (Zero Horizontal Zig-Zag / Overflow) */}
        <div className="flex md:hidden flex-col items-center relative z-10 w-full max-w-[92vw] mx-auto py-6 px-2 gap-4">
          {/* Centered vertical dashed connector line */}
          <div
            aria-hidden="true"
            className="absolute top-12 bottom-12 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-emerald-300 pointer-events-none"
          />

          {/* Mobile Start Badge */}
          <div className="relative z-10 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2 text-white font-extrabold text-xs shadow-md shadow-emerald-700/20 ring-4 ring-emerald-100">
            <Flag className="w-3.5 h-3.5 text-[#FDBA74] fill-[#FDBA74] shrink-0" />
            <span>VẠCH XUẤT PHÁT • START</span>
          </div>

          {ROADMAP_STAGES.map((stage) => {
            const Icon = STAGE_ICONS[stage.id];
            const doneInStage = stage.nodes.filter((n) => completedNodes.includes(n.id)).length;
            const totalInStage = stage.nodes.length;
            const pct = Math.round((doneInStage / totalInStage) * 100);
            const isAllDone = doneInStage === totalInStage;
            const isCurrentStation = stage.id === activeStageId;
            const totalStageXp = stage.nodes.reduce((acc, n) => acc + n.xpReward, 0);
            const chest = stage.chestAfter;
            const isChestOpened = chest ? openedChests.includes(chest.id) : false;
            const canOpenChest = Boolean(chest && !isChestOpened && doneInStage >= 1);
            const isChestNoticeOpen = Boolean(chest && selectedChestNotice?.chestId === chest.id);

            return (
              <React.Fragment key={`mobile-${stage.id}`}>
                {/* Centered Full-Width Mobile Station Card */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedChestNotice(null);
                    setActiveDrawerStage(stage);
                  }}
                  className={`relative z-10 w-full rounded-2xl bg-white p-3.5 text-left transition-all cursor-pointer border-2 ${
                    isAllDone
                      ? 'border-amber-400 shadow-md shadow-amber-500/10'
                      : isCurrentStation
                      ? 'border-[#FB923C] shadow-lg shadow-orange-500/15 ring-4 ring-[#FFEDD5]'
                      : 'border-emerald-200/90 hover:border-[#FB923C] shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                      style={{ backgroundColor: isAllDone ? '#F59E0B' : stage.accentHex }}
                    >
                      {isAllDone ? (
                        <Star className="w-5 h-5 fill-white text-white" />
                      ) : (
                        <Icon className="w-5 h-5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-0.5">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="inline-flex items-center rounded-full bg-[#FFF7ED] border border-[#FED7AA] px-2 py-0.5 text-[10px] font-extrabold text-[#C2410C]">
                            TRẠM {stage.stageNumber} • {stage.examWeight}
                          </span>
                          {isCurrentStation && (
                            <span className="inline-flex items-center rounded-full bg-[#FB923C] px-2 py-0.5 text-[10px] font-extrabold text-white">
                              Hiện tại
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-extrabold text-[#EA580C] shrink-0">
                          +{totalStageXp} XP
                        </span>
                      </div>

                      <h2 className="text-sm font-extrabold text-slate-900 break-words mt-1">
                        {stage.title.replace(/^Chặng \d+:\s*/, '')}
                      </h2>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                        {stage.subtitle}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex-1 min-w-[110px] flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.max(doneInStage > 0 ? 10 : 0, pct)}%`,
                                backgroundColor: isAllDone ? '#F59E0B' : stage.accentHex,
                              }}
                            />
                          </div>
                          <span className="text-[11px] font-extrabold text-slate-600 shrink-0">
                            {doneInStage}/{totalInStage} mốc
                          </span>
                        </div>

                        <span className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] px-2.5 py-1 text-[11px] font-extrabold text-[#C2410C]">
                          <Layers className="w-3 h-3" />
                          <span>Chọn bài</span>
                          <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                </button>

                {/* Centered Mobile Treasure Chest */}
                {chest && (
                  <div className="relative z-10 w-full flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => handleChestClick(stage, chest)}
                      className={`w-full max-w-[320px] flex items-center gap-3 rounded-2xl px-3.5 py-2.5 border-2 shadow-sm transition-all cursor-pointer ${
                        isChestOpened
                          ? 'bg-[#FFF7ED] border-[#FDBA74] text-[#9A3412]'
                          : canOpenChest
                          ? 'bg-gradient-to-r from-[#FB923C] via-amber-500 to-orange-500 border-[#FFF7ED] text-white shadow-md ring-2 ring-[#FFEDD5]'
                          : 'bg-white/95 border-[#FED7AA] text-slate-700'
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isChestOpened
                            ? 'bg-[#FFEDD5] text-[#EA580C]'
                            : canOpenChest
                            ? 'bg-white/25 text-white'
                            : 'bg-[#FFF7ED] text-[#FB923C]'
                        }`}
                      >
                        <Gift className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1 text-left">
                        <div className="text-xs font-extrabold truncate">{chest.title}</div>
                        <div
                          className={`text-[11px] font-semibold leading-snug ${
                            canOpenChest ? 'text-orange-50' : 'text-[#EA580C]'
                          }`}
                        >
                          {isChestOpened
                            ? '✓ Đã nhận thưởng'
                            : canOpenChest
                            ? `Bấm để mở ngay! +${chest.xpReward} XP`
                            : `Hoàn thành 1 mốc Trạm ${stage.stageNumber} (+${chest.xpReward} XP)`}
                        </div>
                      </div>
                    </button>

                    {isChestNoticeOpen && (
                      <div className="mt-2 w-full max-w-[320px] rounded-2xl bg-white p-3 shadow-md border-2 border-[#FED7AA] text-center">
                        <p className="text-xs font-extrabold text-slate-800 mb-1">
                          {chest.title} (+{chest.xpReward} XP)
                        </p>
                        <p className="text-[11px] text-slate-600 mb-2.5">
                          Hoàn thành ít nhất 1 bài trong <strong>Trạm {stage.stageNumber}</strong> để
                          mở rương kho báu này nhé!
                        </p>
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedChestNotice(null);
                              setActiveDrawerStage(stage);
                            }}
                            className="rounded-xl bg-[#FB923C] hover:bg-[#EA580C] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                          >
                            Mở Trạm {stage.stageNumber}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedChestNotice(null)}
                            className="rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                          >
                            Đóng
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </React.Fragment>
            );
          })}

          {/* Mobile Finish A+ Card */}
          <button
            type="button"
            onClick={() => onSelectStageNode('mock', 'mock-full')}
            className={`relative z-10 w-full flex items-center gap-3 rounded-2xl px-4 py-3 shadow-md border-2 cursor-pointer text-left ${
              readinessPct === 100
                ? 'bg-gradient-to-r from-[#FB923C] via-emerald-500 to-teal-500 border-[#FED7AA] text-white'
                : 'bg-white border-emerald-400 text-slate-800'
            }`}
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FB923C] to-amber-500 text-white shadow-sm">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-600">
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>ĐÍCH ĐẾN CUỐI KỲ</span>
              </div>
              <div className="text-sm font-extrabold">ĐẠT A+ TIẾNG ANH CTD2</div>
              <div className="text-[11px] text-slate-500">
                Sẵn sàng {readinessPct}% • Vào thẳng Phòng Thi Thử 100đ
              </div>
            </div>
          </button>
        </div>

        {/* Desktop (md+): Exact Winding SVG Zig-Zag Adventure Map */}
        <div className="hidden md:block relative w-full max-w-5xl mx-auto" style={{ height: totalHeight }}>
          {/* Winding SVG Trail */}
          <svg
            viewBox={`0 0 1000 ${totalHeight}`}
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <defs>
              <linearGradient id="v2TrailProgressGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" />
                <stop offset="60%" stopColor="#22C55E" />
                <stop offset="100%" stopColor="#FB923C" />
              </linearGradient>
            </defs>

            {/* Outer soft trail curb */}
            <path
              d={fullPathD}
              fill="none"
              stroke="#D1FAE5"
              strokeWidth="42"
              strokeLinecap="round"
            />
            {/* Base road */}
            <path
              d={fullPathD}
              fill="none"
              stroke="#A7F3D0"
              strokeWidth="22"
              strokeLinecap="round"
            />
            {/* Completed/Active Emerald-to-Apricot Progress Road */}
            <path
              d={progressPathD}
              fill="none"
              stroke="url(#v2TrailProgressGrad)"
              strokeWidth="22"
              strokeLinecap="round"
            />
            {/* Center dashed white road markings */}
            <path
              d={fullPathD}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeDasharray="12 14"
              strokeLinecap="round"
              opacity="0.9"
            />
          </svg>

          {/* Overview Waypoints: Start, 5 Main Stations, 4 Chests, Finish */}
          {waypoints.map((wp) => {
            const { payload } = wp;

            if (payload.type === 'start') {
              return (
                <div
                  key={wp.key}
                  style={{ left: `${wp.xPct}%`, top: `${wp.y}px` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
                >
                  <div className="inline-flex items-center gap-2.5 rounded-full bg-emerald-600 px-6 py-2.5 text-white font-extrabold text-sm shadow-lg shadow-emerald-700/20 ring-4 ring-emerald-100">
                    <Flag className="w-4 h-4 text-[#FDBA74] fill-[#FDBA74]" />
                    <span>VẠCH XUẤT PHÁT • START</span>
                  </div>
                </div>
              );
            }

            if (payload.type === 'station') {
              const { stage } = payload;
              const Icon = STAGE_ICONS[stage.id];
              const doneInStage = stage.nodes.filter((n) => completedNodes.includes(n.id)).length;
              const totalInStage = stage.nodes.length;
              const pct = Math.round((doneInStage / totalInStage) * 100);
              const isAllDone = doneInStage === totalInStage;
              const isCurrentStation = stage.id === activeStageId;
              const totalStageXp = stage.nodes.reduce((acc, n) => acc + n.xpReward, 0);
              const placeMascotLeft = wp.xPct >= 50;

              return (
                <div
                  key={wp.key}
                  style={{ left: `${wp.xPct}%`, top: `${wp.y}px` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                >
                  <div className="relative flex items-center justify-center">
                    {/* Petite Orange Fox Mascot perched beside the active Station */}
                    {isCurrentStation && (
                      <motion.div
                        initial={{ scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={`hidden md:flex flex-col items-center absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                          placeMascotLeft ? '-left-32' : '-right-32'
                        }`}
                      >
                        <div className="rounded-full bg-[#FB923C] px-3 py-0.5 text-[10px] font-extrabold text-white shadow-sm mb-1 whitespace-nowrap ring-2 ring-[#FFF7ED]">
                          Trạm hiện tại!
                        </div>
                        <LeafyMascot mood={mascotMood} size={74} />
                      </motion.div>
                    )}

                    {/* Active Soft-Apricot pulsing glow */}
                    {isCurrentStation && (
                      <span className="absolute -inset-2 rounded-3xl bg-[#FB923C]/25 animate-pulse pointer-events-none" />
                    )}

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03, y: -3 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setSelectedChestNotice(null);
                        setActiveDrawerStage(stage);
                      }}
                      className={`group relative w-[290px] sm:w-[375px] lg:w-[415px] rounded-3xl bg-white p-4 text-left transition-all cursor-pointer border-2 ${
                        isAllDone
                          ? 'border-amber-400 shadow-lg shadow-amber-500/10'
                          : isCurrentStation
                          ? 'border-[#FB923C] shadow-xl shadow-orange-500/15 ring-4 ring-[#FFEDD5]'
                          : 'border-emerald-200/90 hover:border-[#FB923C] shadow-md'
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        {/* Station Icon Medallion */}
                        <div
                          className="flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-2xl text-white shadow-md group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: isAllDone ? '#F59E0B' : stage.accentHex }}
                        >
                          {isAllDone ? (
                            <Star className="w-6 h-6 fill-white text-white" />
                          ) : (
                            <Icon className="w-6 h-6" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] border border-[#FED7AA] px-2.5 py-0.5 text-[10px] font-extrabold text-[#C2410C]">
                              TRẠM {stage.stageNumber} • {stage.examWeight}
                            </span>
                            <span className="text-[11px] font-extrabold text-[#EA580C]">
                              +{totalStageXp} XP
                            </span>
                          </div>

                          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 truncate mt-1">
                            {stage.title.replace(/^Chặng \d+:\s*/, '')}
                          </h2>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                            {stage.subtitle}
                          </p>

                          {/* Progress bar + Open Drawer Pill */}
                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="flex-1 flex items-center gap-2">
                              <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all duration-500"
                                  style={{
                                    width: `${Math.max(doneInStage > 0 ? 10 : 0, pct)}%`,
                                    backgroundColor: isAllDone ? '#F59E0B' : stage.accentHex,
                                  }}
                                />
                              </div>
                              <span className="text-[11px] font-extrabold text-slate-600">
                                {doneInStage}/{totalInStage} mốc
                              </span>
                            </div>

                            <span className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#FFF7ED] group-hover:bg-[#FB923C] border border-[#FED7AA] group-hover:border-[#FB923C] px-2.5 py-1 text-[11px] font-extrabold text-[#C2410C] group-hover:text-white transition-colors">
                              <Layers className="w-3 h-3" />
                              <span>Chọn bài</span>
                              <ChevronRight className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  </div>
                </div>
              );
            }

            if (payload.type === 'chest') {
              const { stage, chest } = payload;
              const isOpened = openedChests.includes(chest.id);
              const stageDoneCount = stage.nodes.filter((n) => completedNodes.includes(n.id)).length;
              const canOpen = !isOpened && stageDoneCount >= 1;
              const isChestPopoverOpen = selectedChestNotice?.chestId === chest.id;

              return (
                <div
                  key={wp.key}
                  style={{ left: `${wp.xPct}%`, top: `${wp.y}px` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                    isChestPopoverOpen ? 'z-40' : 'z-20'
                  }`}
                >
                  <div className="relative flex flex-col items-center">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.95 }}
                      animate={canOpen ? { y: [0, -6, 0], rotate: [0, -3, 3, 0] } : undefined}
                      transition={
                        canOpen ? { duration: 1.3, repeat: Infinity, ease: 'easeInOut' } : undefined
                      }
                      onClick={() => handleChestClick(stage, chest)}
                      className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 border-2 shadow-md transition-all cursor-pointer ${
                        isOpened
                          ? 'bg-[#FFF7ED] border-[#FDBA74] text-[#9A3412]'
                          : canOpen
                          ? 'bg-gradient-to-r from-[#FB923C] via-amber-500 to-orange-500 border-[#FFF7ED] text-white shadow-lg shadow-orange-500/30 ring-4 ring-[#FFEDD5]'
                          : 'bg-white/95 border-[#FED7AA] text-slate-700 hover:border-[#FB923C]'
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          isOpened
                            ? 'bg-[#FFEDD5] text-[#EA580C]'
                            : canOpen
                            ? 'bg-white/25 text-white'
                            : 'bg-[#FFF7ED] text-[#FB923C]'
                        }`}
                      >
                        <Gift className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-extrabold">{chest.title}</div>
                        <div
                          className={`text-[11px] font-semibold ${
                            canOpen ? 'text-orange-50' : 'text-[#EA580C]'
                          }`}
                        >
                          {isOpened
                            ? '✓ Đã nhận thưởng'
                            : canOpen
                            ? `Bấm để mở ngay! +${chest.xpReward} XP`
                            : `Hoàn thành 1 mốc Trạm ${stage.stageNumber} để mở (+${chest.xpReward} XP)`}
                        </div>
                      </div>
                    </motion.button>

                    <AnimatePresence>
                      {isChestPopoverOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.95 }}
                          className="absolute top-full mt-2 z-40 w-68 rounded-2xl bg-white p-3.5 shadow-xl border-2 border-[#FED7AA] text-center"
                        >
                          <p className="text-xs font-extrabold text-slate-800 mb-1">
                            {chest.title} (+{chest.xpReward} XP)
                          </p>
                          <p className="text-[11px] text-slate-600 mb-3">
                            Hoàn thành ít nhất 1 bài trong{' '}
                            <strong>Trạm {stage.stageNumber}</strong> để mở rương kho báu này nhé!
                          </p>
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedChestNotice(null);
                                setActiveDrawerStage(stage);
                              }}
                              className="rounded-xl bg-[#FB923C] hover:bg-[#EA580C] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                            >
                              Mở Trạm {stage.stageNumber}
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedChestNotice(null)}
                              className="rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                            >
                              Đóng
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            }

            if (payload.type === 'finish') {
              const isAllDone = readinessPct === 100;
              return (
                <div
                  key={wp.key}
                  style={{ left: `${wp.xPct}%`, top: `${wp.y}px` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
                >
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    type="button"
                    onClick={() => onSelectStageNode('mock', 'mock-full')}
                    className={`flex items-center gap-3.5 rounded-3xl px-6 py-3.5 shadow-xl border-2 cursor-pointer ${
                      isAllDone
                        ? 'bg-gradient-to-r from-[#FB923C] via-emerald-500 to-teal-500 border-[#FED7AA] text-white'
                        : 'bg-white border-emerald-400 hover:border-[#FB923C] text-slate-800'
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FB923C] to-amber-500 text-white shadow-md">
                      <Trophy className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                      <div className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-emerald-600">
                        <Award className="w-3.5 h-3.5" />
                        <span>ĐÍCH ĐẾN CUỐI KỲ</span>
                      </div>
                      <div className="text-base font-extrabold">ĐẠT A+ TIẾNG ANH CTD2</div>
                      <div className="text-xs text-slate-500">
                        Sẵn sàng {readinessPct}% • Bấm vào thẳng Phòng Thi Thử 100đ
                      </div>
                    </div>
                  </motion.button>
                </div>
              );
            }

            return null;
          })}
        </div>
      </div>

      {/* Author Support / Donate Card — Võ Thanh Viễn */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-8 rounded-3xl bg-gradient-to-r from-[#FFF7ED] via-white to-emerald-50/80 border-2 border-[#FED7AA] p-5 sm:p-6 shadow-md"
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="shrink-0 rounded-2xl bg-white p-2 border border-[#FED7AA] shadow-sm">
              <LeafyMascot mood="cheer" size={62} showAura={false} />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFEDD5] px-3 py-0.5 text-[11px] font-extrabold text-[#C2410C] mb-1.5">
                <Coffee className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>Buy Me a Coffee • CTD2 Quest</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <span>Ủng hộ tác giả — Võ Thanh Viễn</span>
                <Heart className="w-4 h-4 fill-[#FB923C] text-[#FB923C]" />
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">
                Nếu CTD2 Quest giúp bạn ôn thi nhẹ nhàng hơn, mời mình một ly cà phê nhé! Chúc bạn
                ôn tập thật hiệu quả và tự tin ẵm trọn điểm A+ môn Tiếng Anh Chuyên Ngành CTD2 UEH.
              </p>
            </div>
          </div>

          {/* Styled QR Box with automatic /qr-donate.png fallback */}
          <div className="shrink-0 flex flex-col items-center">
            <div className="w-44 min-h-44 rounded-2xl bg-white p-3 border-2 border-dashed border-[#FDBA74] shadow-sm flex flex-col items-center justify-center text-center">
              {!qrLoadError ? (
                <img
                  src="/qr-donate.png"
                  alt="Mã QR ủng hộ tác giả Võ Thanh Viễn"
                  onError={() => setQrLoadError(true)}
                  className="w-36 h-36 object-contain rounded-xl"
                />
              ) : (
                <div className="flex flex-col items-center justify-center px-2 py-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF7ED] text-[#FB923C] border border-[#FED7AA] mb-2">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <p className="text-[11px] font-bold text-[#9A3412] leading-snug">
                    Khung Mã QR Ủng Hộ
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                    Thả ảnh mã QR đặt tên{' '}
                    <code className="rounded bg-[#FFF7ED] px-1 py-0.5 font-bold text-[#C2410C]">
                      qr-donate.png
                    </code>{' '}
                    vào thư mục{' '}
                    <code className="rounded bg-emerald-50 px-1 py-0.5 font-bold text-emerald-700">
                      public/
                    </code>{' '}
                    là tự động hiển thị tại đây
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Stage Detail Modal / Drawer when clicking any of the 5 Main Stations */}
      <AnimatePresence>
        {activeDrawerStage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveDrawerStage(null)}
            className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-3xl bg-white shadow-2xl border-2 border-[#FED7AA] overflow-hidden"
            >
              {/* Modal Header */}
              {(() => {
                const stage = activeDrawerStage;
                const Icon = STAGE_ICONS[stage.id];
                const doneCount = stage.nodes.filter((n) => completedNodes.includes(n.id)).length;
                const recNode = getRecommendedNode(stage);

                return (
                  <>
                    <div className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 px-5 sm:px-6 py-4 text-white flex items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md ring-2 ring-white/40"
                          style={{ backgroundColor: stage.accentHex }}
                        >
                          <Icon className="w-6 h-6" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[10px] font-extrabold text-[#C2410C]">
                              TRẠM {stage.stageNumber} • {stage.examWeight}
                            </span>
                            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                              Hoàn thành {doneCount}/{stage.nodes.length} mốc
                            </span>
                          </div>
                          <h2 className="text-base sm:text-xl font-extrabold truncate mt-1">
                            {stage.title}
                          </h2>
                          <p className="text-xs text-emerald-50 truncate">{stage.subtitle}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveDrawerStage(null)}
                        className="rounded-xl bg-white/15 hover:bg-white/25 p-2 text-white transition-colors cursor-pointer"
                        aria-label="Đóng cửa sổ"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Sub-nodes Detailed Grid */}
                    <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-[#F0FDF4]/60">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-2">
                          <LeafyMascot mood="cheer" size={40} showAura={false} />
                          <p className="text-xs sm:text-sm font-semibold text-slate-700">
                            Chọn mốc bất kỳ bên dưới để vào học ngay (hỗ trợ{' '}
                            <strong className="text-[#EA580C]">Học tự do</strong> không giới hạn!):
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveDrawerStage(null);
                            onSelectStageNode(stage.id, recNode.id);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FB923C] hover:bg-[#EA580C] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition-colors cursor-pointer"
                        >
                          <span>Học tiếp: {recNode.title}</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {stage.nodes.map((node, idx) => {
                          const isCompleted = completedNodes.includes(node.id);
                          const isNextRecommended = node.id === recNode.id && !isCompleted;

                          return (
                            <motion.button
                              key={node.id}
                              type="button"
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.99 }}
                              onClick={() => {
                                setActiveDrawerStage(null);
                                onSelectStageNode(node.stage, node.id);
                              }}
                              className={`group flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 text-left transition-all cursor-pointer border-2 ${
                                isCompleted
                                  ? 'border-amber-300 shadow-2xs'
                                  : isNextRecommended
                                  ? 'border-[#FB923C] ring-2 ring-[#FFEDD5] shadow-sm'
                                  : 'border-emerald-100 hover:border-[#FDBA74] shadow-2xs'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold shadow-2xs ${
                                    isCompleted
                                      ? 'bg-gradient-to-br from-amber-400 to-amber-500 text-white'
                                      : isNextRecommended
                                      ? 'text-white'
                                      : 'bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]'
                                  }`}
                                  style={
                                    isNextRecommended
                                      ? { backgroundColor: stage.accentHex }
                                      : undefined
                                  }
                                >
                                  {isCompleted ? (
                                    <Star className="w-5 h-5 fill-white text-white" />
                                  ) : (
                                    <span>{node.code || `#${idx + 1}`}</span>
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                                      {node.title}
                                    </h4>
                                    {node.isCoreExam && (
                                      <span className="rounded bg-[#FFF7ED] border border-[#FED7AA] px-1.5 py-0.2 text-[9px] font-extrabold text-[#EA580C]">
                                        ★ THI
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                                    {node.subtitle}
                                  </p>
                                  <div className="mt-1.5 flex items-center gap-2">
                                    {isCompleted ? (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600">
                                        <CheckCircle2 className="w-3 h-3" />
                                        Đã hoàn thành
                                      </span>
                                    ) : isNextRecommended ? (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#EA580C]">
                                        <Sparkles className="w-3 h-3" />
                                        Đề xuất học ngay
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                                        <Unlock className="w-3 h-3" />
                                        Học tự do
                                      </span>
                                    )}
                                    <span className="rounded-full bg-[#FFF7ED] px-2 py-0.2 text-[10px] font-extrabold text-[#C2410C]">
                                      +{node.xpReward} XP
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <span className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-50 group-hover:bg-[#FB923C] px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-700 group-hover:text-white transition-colors">
                                <span>{isCompleted ? 'Ôn lại' : 'Học ngay'}</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
