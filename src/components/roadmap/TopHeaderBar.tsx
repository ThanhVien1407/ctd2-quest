import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  BookmarkCheck,
  BookOpen,
  Compass,
  FileCheck2,
  Flame,
  Headphones,
  LogIn,
  LogOut,
  Map,
  PenTool,
  PlayCircle,
  ShieldCheck,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../contexts/AuthContext';
import { isAccessAdmin } from '../../lib/supabase';
import type { StageId } from '../../types/app';
import { getRankByXp } from '../../utils/rankUtils';
import { soundEngine } from '../../utils/soundEngine';
import { LeafyMascot as FoxyMascot } from '../mascot/LeafyMascot';
import { ALL_ROADMAP_NODES } from './roadmapData';

export type AppActiveView = 'roadmap' | 'theory' | 'duel' | 'leaderboard' | StageId;

export interface TopHeaderBarProps {
  activeView: AppActiveView;
  onNavigateRoadmap: () => void;
  onNavigateTheory: () => void;
  onNavigateDuel: () => void;
  onNavigateLeaderboard: () => void;
  onNavigateStage: (stage: StageId, initialNodeId?: string) => void;
  onOpenPromoVideo: () => void;
  onOpenAdminAccess?: () => void;
}

const NAV_TABS: {
  id: 'roadmap' | 'theory' | StageId;
  label: string;
  shortLabel: string;
  accentHex: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'roadmap', label: 'Lộ trình', shortLabel: 'Map', accentHex: '#10B981', icon: Map },
  {
    id: 'theory',
    label: 'Lý thuyết',
    shortLabel: 'Lý thuyết',
    accentHex: '#0D9488',
    icon: BookMarked,
  },
  { id: 'vocab', label: '1. Từ vựng', shortLabel: 'Vocab', accentHex: '#6366F1', icon: BookOpen },
  { id: 'listening', label: '2. Nghe', shortLabel: 'Nghe', accentHex: '#0EA5E9', icon: Headphones },
  { id: 'reading', label: '3. Đọc', shortLabel: 'Đọc', accentHex: '#10B981', icon: Compass },
  { id: 'writing', label: '4. Viết', shortLabel: 'Viết', accentHex: '#FB923C', icon: PenTool },
  { id: 'mock', label: '5. Thi thử', shortLabel: 'Thi', accentHex: '#F43F5E', icon: FileCheck2 },
];

function getInitials(name: string | null | undefined): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function TopHeaderBar({
  activeView,
  onNavigateRoadmap,
  onNavigateTheory,
  onNavigateDuel,
  onNavigateLeaderboard,
  onNavigateStage,
  onOpenPromoVideo,
  onOpenAdminAccess,
}: TopHeaderBarProps) {
  const { xp, streak, completedNodes, savedWords, mistakes } = useApp();
  const { user, profile, openLoginModal, signOut } = useAuth();
  const canOpenAdminAccess = isAccessAdmin(user?.email);

  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return soundEngine.subscribe((muted) => setIsMuted(muted));
  }, []);

  const readinessPct = useMemo(() => {
    const done = ALL_ROADMAP_NODES.filter((n) => completedNodes.includes(n.id)).length;
    return Math.min(100, Math.round((done / ALL_ROADMAP_NODES.length) * 100));
  }, [completedNodes]);

  const unresolvedMistakes = useMemo(
    () => mistakes.filter((m) => !m.resolved).length,
    [mistakes]
  );

  const displayXp = Math.max(xp, profile?.total_xp ?? 0);
  const displayStreak = Math.max(streak, profile?.streak ?? 1);

  const resolvedFullName =
    profile?.full_name ||
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    null;

  const userRank = useMemo(
    () =>
      getRankByXp(displayXp, {
        email: user?.email ?? null,
        fullName: resolvedFullName,
      }),
    [displayXp, user?.email, resolvedFullName]
  );

  const displayName =
    resolvedFullName || user?.email?.split('@')[0] || 'Học viên UEH';

  const avatarUrl =
    profile?.avatar_url ||
    (user?.user_metadata?.avatar_url as string | undefined) ||
    (user?.user_metadata?.picture as string | undefined) ||
    null;

  useEffect(() => {
    setAvatarError(false);
  }, [avatarUrl]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 w-full h-14 bg-white/94 backdrop-blur-md border-b border-emerald-100/90 shadow-2xs flex items-center print:hidden">
      <div className="max-w-[1440px] w-[96%] mx-auto flex flex-nowrap items-center justify-between gap-1.5 md:gap-2.5 min-w-0">
        {/* Brand Logo with Petite Orange Fox Mascot */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNavigateRoadmap();
          }}
          className="shrink-0 flex items-center gap-1.5 text-left group cursor-pointer"
          aria-label="Về trang lộ trình CTD2 Quest"
        >
          <div className="rounded-xl bg-[#FFF7ED] p-0.5 sm:p-1 border border-[#FED7AA] group-hover:border-[#FB923C] transition-colors shadow-2xs">
            <FoxyMascot mood="idle" size={28} showAura={false} />
          </div>
          <div className="hidden sm:block shrink-0">
            <div className="text-sm font-extrabold tracking-tight text-slate-800 leading-none whitespace-nowrap">
              CTD2 <span className="text-emerald-600">Quest</span>
            </div>
            <div className="hidden 2xl:block text-[10px] font-semibold text-[#EA580C] mt-0.5 whitespace-nowrap">
              UEH Academic English
            </div>
          </div>
        </button>

        {/* Horizontally Scrollable Single-Row Nav Strip (7 Full Labels Centered Safely via mx-auto) */}
        <nav className="flex-1 min-w-0 flex items-center overflow-x-auto no-scrollbar py-0.5">
          <div className="flex items-center gap-1 2xl:gap-1.5 mx-auto">
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  title={tab.label}
                  onClick={() => {
                    soundEngine.playClick();
                    if (tab.id === 'roadmap') {
                      onNavigateRoadmap();
                    } else if (tab.id === 'theory') {
                      onNavigateTheory();
                    } else {
                      onNavigateStage(tab.id);
                    }
                  }}
                  className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1 rounded-xl px-1.5 md:px-2 py-1.5 text-[12px] 2xl:px-3 2xl:text-[13px] font-bold transition-all cursor-pointer ${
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
                      isActive
                        ? 'inline md:hidden text-[11px]'
                        : 'hidden sm:inline md:hidden text-[11px]'
                    }
                  >
                    {tab.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Right Cluster: Arena + Leaderboard + Condensed Stats + Google Auth/Avatar */}
        <div className="shrink-0 flex items-center gap-1">
          {/* Đấu trường (PvP Arena) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigateDuel();
            }}
            title="Đấu trường PvP tốc độ"
            aria-label="Đấu trường"
            className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1 rounded-xl px-1.5 min-[1360px]:px-2 py-1 text-[11.5px] font-extrabold border transition-all cursor-pointer ${
              activeView === 'duel'
                ? 'bg-gradient-to-r from-[#FB923C] to-rose-500 text-white border-orange-300 shadow-sm'
                : 'bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#C2410C] border-[#FED7AA]'
            }`}
          >
            <Swords className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden min-[1360px]:inline">Đấu trường</span>
          </button>

          {/* Xếp hạng (Leaderboard) - Highlighted NEW/HOT */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigateLeaderboard();
            }}
            title="Bảng xếp hạng UEH — Tính năng HOT"
            aria-label="Bảng xếp hạng Top"
            className={`relative mr-1 whitespace-nowrap shrink-0 inline-flex items-center gap-1 rounded-xl px-2 py-1 text-[11.5px] font-black border transition-all cursor-pointer ${
              activeView === 'leaderboard'
                ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 text-white border-yellow-200 shadow-[0_0_16px_rgba(245,158,11,0.65)] ring-2 ring-amber-300'
                : 'bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-400 hover:from-amber-400 hover:via-yellow-400 hover:to-orange-400 text-amber-950 border-amber-500/80 shadow-[0_0_12px_rgba(245,158,11,0.45)] ring-1 ring-yellow-200/80 hover:scale-[1.03]'
            }`}
          >
            <Trophy
              className={`w-3.5 h-3.5 shrink-0 stroke-[2.4] ${
                activeView === 'leaderboard' ? 'text-white' : 'text-amber-900'
              }`}
            />
            <span>Top</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 -right-2 inline-flex items-center gap-0.5 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 px-1 py-0.5 text-[7.5px] font-black leading-none tracking-tight text-white border border-white shadow-xs"
            >
              <span className="w-1 h-1 rounded-full bg-yellow-200 animate-pulse" />
              HOT
            </span>
          </button>

          {/* Giới thiệu (48s Promo Video) */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenPromoVideo();
            }}
            title="Xem video giới thiệu (48s)"
            aria-label="Xem video giới thiệu (48s)"
            className="shrink-0 w-7 h-7 inline-flex items-center justify-center rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 transition-colors cursor-pointer"
          >
            <PlayCircle className="w-3.5 h-3.5 shrink-0" />
          </button>

          {/* Âm thanh (Mute / Unmute synced via soundEngine.subscribe) */}
          <button
            type="button"
            onClick={() => soundEngine.toggleMute()}
            title="Bật / Tắt âm thanh"
            aria-label="Bật / Tắt âm thanh"
            aria-pressed={isMuted}
            className={`shrink-0 w-7 h-7 inline-flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              isMuted
                ? 'bg-slate-100 hover:bg-slate-200 text-slate-400 border-slate-200'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>

          {/* Readiness Bar (2xl+) */}
          <div
            title={`Độ sẵn sàng thi KTHP: ${readinessPct}%`}
            className="hidden 2xl:flex items-center gap-1.5 rounded-xl bg-emerald-50/95 border border-emerald-200 px-2 py-0.5"
          >
            <span className="text-[11px] font-extrabold text-emerald-800">A+</span>
            <div className="w-14 h-2 rounded-full bg-emerald-200/70 overflow-hidden">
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
            className="hidden sm:inline-flex items-center gap-0.5 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] px-1.5 py-0.5 text-[11px] font-extrabold text-[#EA580C]"
          >
            <Flame className="w-3.5 h-3.5 fill-[#FB923C] text-[#EA580C] shrink-0" />
            <span>{displayStreak}</span>
          </div>

          {/* XP */}
          <div
            title={`Chuỗi ${displayStreak} ngày • ${displayXp.toLocaleString('vi-VN')} XP`}
            className="inline-flex items-center gap-0.5 rounded-xl bg-[#FFEDD5]/85 border border-[#FDBA74] px-1.5 py-0.5 text-[11px] font-extrabold text-[#C2410C] whitespace-nowrap"
          >
            <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#FB923C] text-[#EA580C] shrink-0" />
            <span>{displayXp.toLocaleString('vi-VN')}</span>
            <span className="hidden sm:inline">XP</span>
          </div>

          {/* My Wordbook Badge */}
          <button
            type="button"
            onClick={() => onNavigateStage('vocab', 'vocab-wordbook')}
            title="Từ vựng của tôi"
            className="hidden sm:inline-flex items-center gap-0.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-1.5 py-0.5 text-[11px] font-extrabold text-indigo-700 transition-colors cursor-pointer"
          >
            <BookmarkCheck className="w-3.5 h-3.5 shrink-0" />
            <span>{savedWords.length}</span>
          </button>

          {/* Mistake Bank Badge */}
          <button
            type="button"
            onClick={() => onNavigateStage('mock', 'mock-mistakes')}
            title="Ngân hàng lỗi sai cần sửa"
            className={`hidden sm:inline-flex items-center gap-0.5 rounded-xl border px-1.5 py-0.5 text-[11px] font-extrabold transition-colors cursor-pointer ${
              unresolvedMistakes > 0
                ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{unresolvedMistakes}</span>
          </button>

          {/* Far-Right Auth Control: Compact "Đăng nhập" button or Circular Avatar + Dropdown */}
          {!user ? (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                openLoginModal();
              }}
              title="Đăng nhập Google để đồng bộ & đua top"
              className="whitespace-nowrap shrink-0 inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 text-[11.5px] font-extrabold shadow-2xs transition-colors cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Đăng nhập</span>
            </button>
          ) : (
            <div ref={menuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMenuOpen((o) => !o);
                }}
                aria-label="Mở menu tài khoản"
                title={userRank.isAdmin ? `${displayName} • ${userRank.emoji} ${userRank.name}` : displayName}
                className={`relative flex items-center justify-center w-8 h-8 rounded-full border-2 bg-emerald-50 shadow-2xs transition-colors cursor-pointer ${
                  userRank.isAdmin
                    ? 'border-amber-400 ring-2 ring-rose-500/45 hover:border-rose-500'
                    : 'border-emerald-400 hover:border-[#FB923C]'
                }`}
              >
                <span className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                  {avatarUrl && !avatarError ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[11px] font-extrabold text-emerald-700">
                      {getInitials(displayName)}
                    </span>
                  )}
                </span>
                {userRank.isAdmin && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 -right-1.5 text-[11px] leading-none drop-shadow-sm pointer-events-none"
                  >
                    👑
                  </span>
                )}
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl bg-white shadow-xl border border-emerald-200 p-3 z-50">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-full border border-emerald-200 bg-emerald-50 overflow-hidden shrink-0 flex items-center justify-center">
                      {avatarUrl && !avatarError ? (
                        <img
                          src={avatarUrl}
                          alt={displayName}
                          referrerPolicy="no-referrer"
                          onError={() => setAvatarError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-extrabold text-emerald-700">
                          {getInitials(displayName)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-extrabold text-slate-900 truncate">
                        {displayName}
                      </div>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${userRank.badgeBg} ${userRank.badgeText} ${userRank.badgeBorder}`}
                      >
                        <span>{userRank.emoji}</span>
                        <span>{userRank.name}</span>
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onNavigateLeaderboard();
                      }}
                      className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-amber-50 hover:text-amber-700 transition-colors cursor-pointer"
                    >
                      <Trophy className="w-3.5 h-3.5 text-amber-500" />
                      <span>Bảng xếp hạng</span>
                    </button>

                    {canOpenAdminAccess && onOpenAdminAccess && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setMenuOpen(false);
                          onOpenAdminAccess();
                        }}
                        className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-extrabold text-indigo-700 bg-gradient-to-r from-indigo-50 to-violet-50 hover:from-indigo-100 hover:to-violet-100 border border-indigo-200/80 transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                        <span>Quản lý truy cập</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        void signOut();
                      }}
                      className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
