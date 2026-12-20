import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Check,
  Crown,
  Flame,
  LogIn,
  Medal,
  RefreshCw,
  Share2,
  Sparkles,
  Swords,
  TrendingUp,
  Trophy,
  UserPlus,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../contexts/AuthContext';
import { isSupabaseConfigured, supabase, type UserProfile } from '../../lib/supabase';
import {
  RANK_TIERS,
  getNextRankProgress,
  getRankByXp,
} from '../../utils/rankUtils';
import { LeafyMascot } from '../mascot/LeafyMascot';

export interface LeaderboardStageProps {
  onBackToRoadmap: () => void;
  onNavigateDuel: () => void;
}

type LeaderboardTabId = 'weekly_xp' | 'total_xp' | 'streak' | 'best_duel_score';

interface LeaderboardTabConfig {
  id: LeaderboardTabId;
  label: string;
  shortLabel: string;
  column: LeaderboardTabId;
  unit: 'XP' | 'ngày' | 'điểm';
  subtitle: string;
  accentClass: string;
  activeBgClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LEADERBOARD_TABS: LeaderboardTabConfig[] = [
  {
    id: 'weekly_xp',
    label: 'Top Tuần',
    shortLabel: 'Tuần',
    column: 'weekly_xp',
    unit: 'XP',
    subtitle: 'XP tích lũy năng nổ nhất trong tuần qua',
    accentClass: 'text-[#00A884]',
    activeBgClass: 'bg-gradient-to-r from-[#00A884] to-[#10B981] text-white border-emerald-600 shadow-sm',
    icon: TrendingUp,
  },
  {
    id: 'total_xp',
    label: 'Top Tổng XP',
    shortLabel: 'Tổng XP',
    column: 'total_xp',
    unit: 'XP',
    subtitle: 'Tổng điểm kinh nghiệm tích lũy toàn khóa CTD2',
    accentClass: 'text-emerald-600',
    activeBgClass: 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-600 shadow-sm',
    icon: Award,
  },
  {
    id: 'streak',
    label: 'Top Chuỗi ngày',
    shortLabel: 'Chuỗi ngày',
    column: 'streak',
    unit: 'ngày',
    subtitle: 'Chuỗi ngày duy trì thói quen học liên tiếp bền bỉ nhất',
    accentClass: 'text-orange-500',
    activeBgClass: 'bg-gradient-to-r from-[#FB923C] to-orange-500 text-white border-orange-500 shadow-sm',
    icon: Flame,
  },
  {
    id: 'best_duel_score',
    label: 'Top Đấu trường',
    shortLabel: 'Đấu trường',
    column: 'best_duel_score',
    unit: 'điểm',
    subtitle: 'Kỷ lục điểm tốc độ + combo cao nhất trong 1 trận PvP',
    accentClass: 'text-amber-600',
    activeBgClass: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white border-amber-500 shadow-sm',
    icon: Swords,
  },
];

const AVATAR_GRADIENTS = [
  'from-emerald-500 to-teal-600',
  'from-orange-400 to-amber-500',
  'from-teal-500 to-cyan-600',
  'from-amber-500 to-orange-500',
  'from-emerald-600 to-green-600',
];

function getInitials(name: string | null | undefined): string {
  const cleaned = (name || '').trim();
  if (!cleaned) return 'UE';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

function pickAvatarGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

function formatMetric(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  return safe.toLocaleString('vi-VN');
}

function getMetricForTab(row: Pick<UserProfile, LeaderboardTabId>, tabId: LeaderboardTabId): number {
  const raw = row[tabId];
  return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : 0;
}

function normalizeProfileRow(raw: Partial<UserProfile> & { id: string }): UserProfile {
  return {
    id: String(raw.id),
    full_name: typeof raw.full_name === 'string' && raw.full_name.trim() ? raw.full_name.trim() : null,
    avatar_url: typeof raw.avatar_url === 'string' && raw.avatar_url.trim() ? raw.avatar_url.trim() : null,
    total_xp: Number.isFinite(Number(raw.total_xp)) ? Math.max(0, Math.round(Number(raw.total_xp))) : 0,
    weekly_xp: Number.isFinite(Number(raw.weekly_xp)) ? Math.max(0, Math.round(Number(raw.weekly_xp))) : 0,
    streak: Number.isFinite(Number(raw.streak)) ? Math.max(0, Math.round(Number(raw.streak))) : 0,
    best_duel_score: Number.isFinite(Number(raw.best_duel_score))
      ? Math.max(0, Math.round(Number(raw.best_duel_score)))
      : 0,
    updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : undefined,
  };
}

interface PlayerAvatarProps {
  avatarUrl: string | null | undefined;
  fullName: string | null | undefined;
  seedId: string;
  sizeClass?: string;
  textSizeClass?: string;
  ringClass?: string;
}

function PlayerAvatar({
  avatarUrl,
  fullName,
  seedId,
  sizeClass = 'w-10 h-10',
  textSizeClass = 'text-xs',
  ringClass = 'ring-2 ring-white',
}: PlayerAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  const showImage = Boolean(avatarUrl && !imgFailed);
  const gradient = pickAvatarGradient(seedId || fullName || 'ueh');

  if (showImage && avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={fullName || 'Học viên UEH'}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover shrink-0 ${ringClass} bg-emerald-50`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br ${gradient} text-white font-extrabold ${textSizeClass} inline-flex items-center justify-center shrink-0 select-none ${ringClass}`}
      aria-label={fullName || 'Học viên UEH'}
    >
      {getInitials(fullName)}
    </div>
  );
}

export function LeaderboardStage({ onBackToRoadmap, onNavigateDuel }: LeaderboardStageProps) {
  const { xp, streak } = useApp();
  const { user, profile, bestDuelScore, openLoginModal } = useAuth();

  const [activeTabId, setActiveTabId] = useState<LeaderboardTabId>('weekly_xp');
  const [rawRows, setRawRows] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(supabase));
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string | null>(null);
  const [outsideTop50Rank, setOutsideTop50Rank] = useState<number | null>(null);
  const [copiedInvite, setCopiedInvite] = useState<boolean>(false);

  const activeTab = useMemo(
    () => LEADERBOARD_TABS.find((t) => t.id === activeTabId) || LEADERBOARD_TABS[0],
    [activeTabId]
  );

  const fetchLeaderboard = useCallback(
    async (manual = false) => {
      if (!supabase || !isSupabaseConfigured) {
        setIsLoading(false);
        setIsRefreshing(false);
        setErrorMsg(null);
        setRawRows([]);
        return;
      }

      if (manual) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setErrorMsg(null);

      try {
        const activeColumn = activeTab.column;
        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url, total_xp, weekly_xp, streak, best_duel_score, updated_at')
          .order(activeColumn, { ascending: false })
          .limit(50);

        if (error) {
          setErrorMsg(error.message || 'Không thể tải dữ liệu Bảng xếp hạng lúc này.');
        } else {
          const rowsArray = Array.isArray(data) ? (data as Partial<UserProfile>[]) : [];
          const normalized = rowsArray
            .filter((item) => Boolean(item && item.id))
            .map((item) => normalizeProfileRow({ ...item, id: String(item.id) }));
          setRawRows(normalized);
          const now = new Date();
          setLastUpdatedTime(
            now.toLocaleTimeString('vi-VN', {
              hour: '2-digit',
              minute: '2-digit',
            })
          );
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Lỗi kết nối tới máy chủ bảng xếp hạng.';
        setErrorMsg(message);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [activeTab.column]
  );

  useEffect(() => {
    void fetchLeaderboard(false);
  }, [fetchLeaderboard]);

  // Merge signed-in user's live AuthContext profile so freshly earned XP/Duel score reflects immediately
  const rows = useMemo<UserProfile[]>(() => {
    if (!user || !profile) return rawRows;

    const mergedUserRow: UserProfile = {
      id: user.id,
      full_name:
        profile.full_name ||
        (typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : null) ||
        user.email?.split('@')[0] ||
        'Học viên UEH',
      avatar_url:
        profile.avatar_url ||
        (typeof user.user_metadata?.avatar_url === 'string' ? user.user_metadata.avatar_url : null),
      total_xp: Math.max(xp, profile.total_xp || 0),
      weekly_xp: Math.max(0, profile.weekly_xp || 0),
      streak: Math.max(streak, profile.streak || 0),
      best_duel_score: Math.max(bestDuelScore, profile.best_duel_score || 0),
      updated_at: profile.updated_at,
    };

    const existingIdx = rawRows.findIndex((r) => r.id === user.id);
    let list: UserProfile[];
    if (existingIdx >= 0) {
      const existing = rawRows[existingIdx];
      list = [...rawRows];
      list[existingIdx] = {
        ...existing,
        full_name: mergedUserRow.full_name || existing.full_name,
        avatar_url: mergedUserRow.avatar_url || existing.avatar_url,
        total_xp: Math.max(existing.total_xp, mergedUserRow.total_xp),
        weekly_xp: Math.max(existing.weekly_xp, mergedUserRow.weekly_xp),
        streak: Math.max(existing.streak, mergedUserRow.streak),
        best_duel_score: Math.max(existing.best_duel_score, mergedUserRow.best_duel_score),
      };
    } else if (supabase && !errorMsg) {
      // If user just signed in before server refresh completed and list has < 50 rows, include them seamlessly
      list = rawRows.length < 50 ? [...rawRows, mergedUserRow] : [...rawRows];
    } else {
      list = rawRows;
    }

    const col = activeTab.column;
    return [...list]
      .sort((a, b) => {
        const diff = getMetricForTab(b, col) - getMetricForTab(a, col);
        if (diff !== 0) return diff;
        return b.total_xp - a.total_xp;
      })
      .slice(0, 50);
  }, [rawRows, user, profile, xp, streak, bestDuelScore, activeTab.column, errorMsg]);

  const myRowIndex = useMemo(() => {
    if (!user) return -1;
    return rows.findIndex((r) => r.id === user.id);
  }, [rows, user]);

  // Effective stats for the current user (logged-in or local guest)
  const myEffectiveStats = useMemo(() => {
    const myRow = myRowIndex >= 0 ? rows[myRowIndex] : null;
    const totalXpVal = Math.max(xp, profile?.total_xp ?? 0, myRow?.total_xp ?? 0);
    const weeklyXpVal = Math.max(profile?.weekly_xp ?? 0, myRow?.weekly_xp ?? 0, user ? 0 : xp);
    const streakVal = Math.max(streak, profile?.streak ?? 0, myRow?.streak ?? 0);
    const duelVal = Math.max(bestDuelScore, profile?.best_duel_score ?? 0, myRow?.best_duel_score ?? 0);

    return {
      total_xp: totalXpVal,
      weekly_xp: weeklyXpVal,
      streak: streakVal,
      best_duel_score: duelVal,
    };
  }, [xp, streak, bestDuelScore, profile, rows, myRowIndex, user]);

  const myActiveScore = getMetricForTab(myEffectiveStats, activeTab.column);
  const myIdentity = useMemo(() => {
    if (!user) return null;
    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const fullName =
      profile?.full_name ||
      (typeof meta.full_name === 'string' && meta.full_name) ||
      (typeof meta.name === 'string' && meta.name) ||
      null;
    return {
      email: user.email ?? null,
      fullName,
    };
  }, [user, profile]);

  const myRankProgress = useMemo(
    () => getNextRankProgress(myEffectiveStats.total_xp, myIdentity),
    [myEffectiveStats.total_xp, myIdentity]
  );

  // If logged in and outside Top 50, compute exact rank position via lightweight count head query
  useEffect(() => {
    if (!supabase || !user || myRowIndex >= 0) {
      setOutsideTop50Rank(null);
      return;
    }

    const client = supabase;
    let cancelled = false;
    const col = activeTab.column;
    void (async () => {
      try {
        const { count } = await client
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .gt(col, myActiveScore);
        if (!cancelled && typeof count === 'number') {
          setOutsideTop50Rank(count + 1);
        }
      } catch {
        // Ignore count fallback error
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, myRowIndex, activeTab.column, myActiveScore]);

  const exactMyRank = myRowIndex >= 0 ? myRowIndex + 1 : outsideTop50Rank;

  const myDisplayName = useMemo(() => {
    if (!user) return 'Khách UEH (Chưa đăng nhập)';
    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    return (
      profile?.full_name ||
      (typeof meta.full_name === 'string' && meta.full_name) ||
      (typeof meta.name === 'string' && meta.name) ||
      user.email?.split('@')[0] ||
      'Chiến binh UEH'
    );
  }, [user, profile]);

  const myAvatarUrl = useMemo(() => {
    if (!user) return null;
    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    return (
      profile?.avatar_url ||
      (typeof meta.avatar_url === 'string' ? meta.avatar_url : null) ||
      (typeof meta.picture === 'string' ? meta.picture : null)
    );
  }, [user, profile]);

  const handleCopyInvite = useCallback(() => {
    if (typeof window === 'undefined') return;
    const shareUrl = window.location.origin;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(`Cùng đua Top XP & Đấu trường Tiếng Anh CTD2 UEH tại: ${shareUrl}`)
        .then(() => {
          setCopiedInvite(true);
          window.setTimeout(() => setCopiedInvite(false), 2200);
        })
        .catch(() => {
          // Ignore clipboard permission errors
        });
    }
  }, []);

  // Podium slots in visual desktop order: Left = #2 Silver, Center = #1 Gold, Right = #3 Bronze
  const podiumSlots = useMemo(
    () => [
      {
        rank: 2 as const,
        player: rows[1] ?? null,
        orderClass: 'order-2 sm:order-1',
        pedestalHeight: 'sm:min-h-[252px]',
        cardTheme: 'bg-gradient-to-b from-white via-slate-50/90 to-emerald-50/40 border-slate-200/90',
        medalBadgeBg: 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-800 ring-2 ring-white',
        ringClass: 'ring-4 ring-slate-200 shadow-sm',
        avatarSize: 'w-14 h-14 sm:w-16 sm:h-16',
        scorePillClass: 'bg-slate-100 text-slate-800 border-slate-200',
        label: 'Á quân #2',
      },
      {
        rank: 1 as const,
        player: rows[0] ?? null,
        orderClass: 'order-1 sm:order-2',
        pedestalHeight: 'sm:min-h-[292px] sm:-translate-y-2',
        cardTheme:
          'bg-gradient-to-b from-[#FFF7ED] via-amber-50/70 to-white border-amber-300 shadow-md ring-1 ring-amber-200/70',
        medalBadgeBg: 'bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 text-white ring-2 ring-white',
        ringClass: 'ring-4 ring-amber-300 shadow-md',
        avatarSize: 'w-16 h-16 sm:w-20 sm:h-20',
        scorePillClass: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-400 shadow-xs',
        label: 'Quán quân #1',
      },
      {
        rank: 3 as const,
        player: rows[2] ?? null,
        orderClass: 'order-3 sm:order-3',
        pedestalHeight: 'sm:min-h-[238px]',
        cardTheme: 'bg-gradient-to-b from-white via-orange-50/40 to-amber-50/30 border-orange-200/80',
        medalBadgeBg: 'bg-gradient-to-br from-orange-200 via-orange-300 to-amber-600 text-white ring-2 ring-white',
        ringClass: 'ring-4 ring-orange-200 shadow-sm',
        avatarSize: 'w-14 h-14 sm:w-15 sm:h-15',
        scorePillClass: 'bg-orange-50 text-orange-800 border-orange-200',
        label: 'Quý quân #3',
      },
    ],
    [rows]
  );

  return (
    <div className="max-w-[1440px] w-[96%] mx-auto py-4 pb-24 space-y-5">
      {/* Top Hero & Controls Card */}
      <section className="bg-white border border-emerald-100 rounded-2xl shadow-2xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToRoadmap}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs sm:text-sm font-bold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Lộ trình</span>
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-tight flex items-center gap-2">
                  <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500 shrink-0" />
                  <span>Bảng Xếp Hạng CTD2</span>
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-[#00A884]">
                  <Sparkles className="w-3 h-3" />
                  Top 50 UEH
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Đua Top XP, giữ lửa Chuỗi ngày &amp; săn kỷ lục Đấu trường tốc độ cùng cộng đồng sinh viên UEH
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {lastUpdatedTime && (
              <span className="text-[11px] font-medium text-slate-400 hidden md:inline">
                Cập nhật {lastUpdatedTime}
              </span>
            )}

            <button
              type="button"
              onClick={() => void fetchLeaderboard(true)}
              disabled={isLoading || isRefreshing || !supabase}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 disabled:opacity-50 transition cursor-pointer"
              title="Tải lại bảng xếp hạng mới nhất"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#00A884] ${isRefreshing || isLoading ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>

            <button
              type="button"
              onClick={handleCopyInvite}
              className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-[#FFF7ED] px-3 py-2 text-xs font-bold text-orange-700 hover:bg-orange-100/80 transition cursor-pointer"
            >
              {copiedInvite ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Đã chép link mời!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-[#FB923C]" />
                  <span className="hidden sm:inline">Mời bạn đua top</span>
                  <span className="sm:hidden">Mời bạn</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onNavigateDuel}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-orange-500 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Đấu trường PvP</span>
            </button>
          </div>
        </div>

        {/* 5 Rank Tiers Milestone Legend Strip */}
        <div className="rounded-xl bg-gradient-to-r from-[#F0FDF4] via-emerald-50/40 to-[#FFF7ED] border border-emerald-100/90 px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800 flex items-center gap-1.5">
              <Medal className="w-3.5 h-3.5 text-[#00A884]" />
              5 Bậc Danh Hiệu CTD2:
            </span>
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5">
              {RANK_TIERS.map((tier) => {
                const isMyTier = myRankProgress.current.id === tier.id;
                const rangeLabel =
                  tier.maxXp !== null
                    ? `${formatMetric(tier.minXp)} – ${formatMetric(tier.maxXp)} XP`
                    : `${formatMetric(tier.minXp)}+ XP`;
                return (
                  <div
                    key={tier.id}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                      tier.badgeBg
                    } ${tier.badgeText} ${tier.badgeBorder} ${
                      isMyTier ? 'ring-2 ring-[#00A884]/50 shadow-2xs' : 'opacity-90'
                    }`}
                  >
                    <span>{tier.emoji}</span>
                    <span>{tier.name}</span>
                    <span className="text-[10px] font-semibold opacity-75">({rangeLabel})</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4 Category Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
          {LEADERBOARD_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-leaderboard-tab={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                  isActive
                    ? tab.activeBgClass
                    : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-[#F0FDF4]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white border border-slate-200/80 ' + tab.accentClass
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold truncate">{tab.label}</div>
                    <div
                      className={`text-[10px] sm:text-[11px] truncate ${
                        isActive ? 'text-white/85' : 'text-slate-400'
                      }`}
                    >
                      Đơn vị: {tab.unit}
                    </div>
                  </div>
                </div>
                {isActive && (
                  <span className="hidden sm:inline-flex h-2 w-2 rounded-full bg-white shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Offline / Missing Supabase Configuration Notice */}
      {(!isSupabaseConfigured || !supabase) && (
        <section className="bg-[#FFF7ED] border border-orange-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LeafyMascot mood="think" size={54} className="shrink-0" />
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-orange-900">
                <WifiOff className="w-4 h-4 text-[#FB923C]" />
                <span>Chế độ Ngoại tuyến (Chưa kết nối Supabase Cloud)</span>
              </div>
              <p className="text-xs text-orange-800/90 leading-relaxed">
                Hãy cấu hình <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded border border-orange-200">VITE_SUPABASE_URL</code> và{' '}
                <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded border border-orange-200">VITE_SUPABASE_ANON_KEY</code> trong{' '}
                <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded border border-orange-200">.env.local</code> để đồng bộ bảng xếp hạng trực tuyến. Tiến trình học &amp; kỷ lục Đấu Bot AI của bạn vẫn được lưu an toàn trên thiết bị!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateDuel}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#00A884] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-emerald-700 transition cursor-pointer shrink-0"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>Luyện Đấu trường ngay</span>
          </button>
        </section>
      )}

      {/* Query Error Banner */}
      {errorMsg && supabase && (
        <section className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-rose-800 font-semibold">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Không thể đồng bộ Bảng xếp hạng: {errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => void fetchLeaderboard(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-rose-200 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Thử lại</span>
          </button>
        </section>
      )}

      {/* TOP 3 PODIUM (Bục Vinh Danh) — Graceful for 0, 1, 2, or 3+ players */}
      <section className="bg-white border border-emerald-100 rounded-2xl shadow-2xs p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-500" />
              <span>Bục Vinh Danh — {activeTab.label}</span>
            </h2>
            <p className="text-xs text-slate-500">{activeTab.subtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
            <span>Tổng số chiến binh ghi danh:</span>
            <strong className="font-extrabold text-[#00A884]">{rows.length}</strong>
          </span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 items-end pt-2">
            {[2, 1, 3].map((slot) => (
              <div
                key={slot}
                className={`rounded-2xl border border-slate-100 bg-slate-50/70 p-5 flex flex-col items-center space-y-3 animate-pulse ${
                  slot === 1 ? 'sm:min-h-[280px]' : 'sm:min-h-[240px]'
                }`}
              >
                <div className="w-16 h-16 rounded-full bg-slate-200" />
                <div className="h-4 w-28 rounded bg-slate-200" />
                <div className="h-5 w-24 rounded-full bg-slate-200" />
                <div className="h-7 w-20 rounded-xl bg-slate-200" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5 items-end pt-3">
            {podiumSlots.map((slot) => {
              const player = slot.player;
              const isMe = Boolean(user && player && player.id === user.id);
              const playerRankTier = player
                ? getRankByXp(player.total_xp, {
                    fullName: player.full_name,
                    email: isMe ? user?.email : undefined,
                  })
                : null;
              const isAdminPlayer = Boolean(playerRankTier?.isAdmin);
              const metricVal = player ? getMetricForTab(player, activeTab.column) : 0;

              return (
                <motion.div
                  key={slot.rank}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: slot.rank === 1 ? 0.03 : 0.09 }}
                  data-podium-rank={slot.rank}
                  className={`${slot.orderClass} ${slot.pedestalHeight} relative rounded-2xl border p-4 sm:p-5 flex flex-col items-center justify-between text-center transition-all ${
                    player
                      ? `${slot.cardTheme} ${
                          isAdminPlayer
                            ? 'ring-2 ring-amber-400/90 shadow-md shadow-rose-200/50'
                            : isMe
                            ? 'ring-2 ring-[#00A884]'
                            : ''
                        }`
                      : 'bg-slate-50/60 border-dashed border-slate-300/90'
                  }`}
                >
                  {/* Top Crown / Medal Pill */}
                  <div className="flex items-center justify-center gap-1.5 mb-2">
                    {slot.rank === 1 && (
                      <Crown
                        className={`w-5 h-5 ${
                          player ? 'text-amber-500 fill-amber-400 drop-shadow-2xs' : 'text-slate-300'
                        }`}
                      />
                    )}
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        player ? slot.medalBadgeBg : 'bg-slate-200/80 text-slate-500'
                      }`}
                    >
                      {slot.label}
                    </span>
                    {isMe && (
                      <span className="inline-flex items-center rounded-full bg-[#00A884] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        Bạn
                      </span>
                    )}
                  </div>

                  {player && playerRankTier ? (
                    <>
                      {/* Populated Podium Player */}
                      <div className="relative my-1.5">
                        <PlayerAvatar
                          avatarUrl={player.avatar_url}
                          fullName={player.full_name}
                          seedId={player.id}
                          sizeClass={slot.avatarSize}
                          textSizeClass={slot.rank === 1 ? 'text-lg' : 'text-base'}
                          ringClass={
                            isAdminPlayer
                              ? 'ring-4 ring-rose-400/80 shadow-md shadow-amber-300/40'
                              : slot.ringClass
                          }
                        />
                        <span
                          className={`absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full text-xs font-black inline-flex items-center justify-center shadow-xs ${slot.medalBadgeBg}`}
                        >
                          #{slot.rank}
                        </span>
                      </div>

                      <div className="space-y-1.5 mt-2 w-full">
                        <div className="text-sm sm:text-base font-extrabold text-slate-900 truncate px-1">
                          {player.full_name || 'Học viên UEH'}
                        </div>

                        <div className="flex justify-center">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${playerRankTier.badgeBg} ${playerRankTier.badgeText} ${playerRankTier.badgeBorder}`}
                          >
                            <span>{playerRankTier.emoji}</span>
                            <span>{playerRankTier.name}</span>
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 w-full pt-2.5 border-t border-slate-200/60 flex flex-col items-center">
                        <span
                          className={`inline-flex items-baseline gap-1 rounded-xl border px-3.5 py-1.5 font-extrabold ${slot.scorePillClass}`}
                        >
                          <span className="text-base sm:text-lg leading-none">{formatMetric(metricVal)}</span>
                          <span className="text-xs opacity-90">{activeTab.unit}</span>
                        </span>
                      </div>
                    </>
                  ) : (
                    /* Graceful Empty Podium Slot for 0, 1, or 2 players */
                    <div className="flex-1 flex flex-col items-center justify-center py-3 space-y-2.5">
                      <div className="w-14 h-14 rounded-full border-2 border-dashed border-emerald-300 bg-[#F0FDF4] text-[#00A884] flex items-center justify-center">
                        <UserPlus className="w-6 h-6 opacity-80" />
                      </div>
                      <div className="space-y-0.5 max-w-[230px]">
                        <p className="text-xs sm:text-sm font-extrabold text-slate-700">
                          Ghế trống vinh danh
                        </p>
                        <p className="text-[11px] text-slate-500 leading-snug">
                          Ghế trống vinh danh — Mời bạn bè cùng đua top!
                        </p>
                      </div>
                      {!user ? (
                        <button
                          type="button"
                          onClick={openLoginModal}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-[#00A884] hover:bg-emerald-100 transition cursor-pointer"
                        >
                          <LogIn className="w-3 h-3" />
                          <span>Ghi danh vị trí #{slot.rank}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleCopyInvite}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#FFF7ED] border border-orange-200 px-2.5 py-1 text-[11px] font-bold text-orange-700 hover:bg-orange-100 transition cursor-pointer"
                        >
                          <Share2 className="w-3 h-3" />
                          <span>{copiedInvite ? 'Đã sao chép link!' : 'Mời bạn chiếm top'}</span>
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* TOP 50 RANKING LIST */}
      <section className="bg-white border border-emerald-100 rounded-2xl shadow-2xs overflow-hidden">
        <div className="px-4 sm:px-6 py-3.5 border-b border-emerald-100 bg-gradient-to-r from-[#F0FDF4]/80 via-white to-[#FFF7ED]/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#00A884]" />
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
              Bảng Vàng Top 50 — {activeTab.label}
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Xếp theo {activeTab.label.toLowerCase()} cao nhất
          </span>
        </div>

        {isLoading ? (
          <div className="divide-y divide-slate-100 p-4 space-y-2.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between gap-3 py-2.5 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-200" />
                  <div className="w-10 h-10 rounded-full bg-slate-200" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-36 rounded bg-slate-200" />
                    <div className="h-3 w-24 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-6 w-20 rounded-lg bg-slate-200" />
              </div>
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="p-8 sm:p-10 flex flex-col items-center justify-center text-center space-y-3">
            <LeafyMascot mood="cheer" size={76} />
            <div className="space-y-1 max-w-md">
              <h4 className="text-base font-extrabold text-slate-900">
                Ngôi vị Quán quân #1 đang chờ bạn mở hàng!
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Chưa có chiến binh nào ghi danh trên bảng xếp hạng này. Đăng nhập Google hoặc vào Đấu trường PvP săn điểm ngay để độc chiếm Top 1!
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {!user && (
                <button
                  type="button"
                  onClick={openLoginModal}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#00A884] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-xs hover:bg-emerald-700 transition cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Đăng nhập Google ghi danh</span>
                </button>
              )}
              <button
                type="button"
                onClick={onNavigateDuel}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-orange-500 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-xs hover:brightness-105 transition cursor-pointer"
              >
                <Swords className="w-4 h-4" />
                <span>Vào Đấu trường săn điểm →</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {rows.map((row, idx) => {
              const rankNum = idx + 1;
              const isMe = Boolean(user && row.id === user.id);
              const tier = getRankByXp(row.total_xp, {
                fullName: row.full_name,
                email: isMe ? user?.email : undefined,
              });
              const isAdminRow = Boolean(tier.isAdmin);
              const metricVal = getMetricForTab(row, activeTab.column);

              const rankBadgeClass =
                rankNum === 1
                  ? 'bg-gradient-to-br from-amber-300 to-orange-500 text-white shadow-2xs'
                  : rankNum === 2
                  ? 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-800'
                  : rankNum === 3
                  ? 'bg-gradient-to-br from-orange-200 to-amber-600 text-white'
                  : isMe
                  ? 'bg-[#00A884] text-white'
                  : 'bg-slate-100 text-slate-600';

              return (
                <div
                  key={row.id}
                  data-leaderboard-row={rankNum}
                  className={`px-3.5 sm:px-6 py-3 flex items-center justify-between gap-3 transition-colors ${
                    isAdminRow
                      ? 'bg-gradient-to-r from-rose-50/70 via-amber-50/60 to-purple-50/60 ring-1 ring-inset ring-amber-300/90'
                      : isMe
                      ? 'bg-[#F0FDF4] ring-1 ring-inset ring-emerald-300'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  {/* Left: Rank # + Avatar + Name + Rank Badge */}
                  <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl text-xs font-black inline-flex items-center justify-center shrink-0 ${rankBadgeClass}`}
                    >
                      #{rankNum}
                    </div>

                    <PlayerAvatar
                      avatarUrl={row.avatar_url}
                      fullName={row.full_name}
                      seedId={row.id}
                      sizeClass="w-10 h-10"
                      textSizeClass="text-xs"
                      ringClass={
                        isAdminRow
                          ? 'ring-2 ring-rose-400 shadow-xs shadow-amber-300/50'
                          : isMe
                          ? 'ring-2 ring-[#00A884]'
                          : 'ring-2 ring-slate-100'
                      }
                    />

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate max-w-[155px] sm:max-w-[280px]">
                          {row.full_name || 'Học viên UEH'}
                        </span>
                        {isMe && (
                          <span className="inline-flex items-center rounded-full bg-[#00A884] px-2 py-0.5 text-[10px] font-extrabold text-white shrink-0">
                            Bạn
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] sm:text-[11px] font-bold shrink-0 ${tier.badgeBg} ${tier.badgeText} ${tier.badgeBorder}`}
                        >
                          <span>{tier.emoji}</span>
                          <span>{tier.name}</span>
                        </span>
                      </div>

                      <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-400 mt-0.5">
                        <span>Tổng: {formatMetric(row.total_xp)} XP</span>
                        <span>•</span>
                        <span>Chuỗi: {formatMetric(row.streak)} ngày</span>
                        {row.best_duel_score > 0 && (
                          <>
                            <span>•</span>
                            <span>PvP: {formatMetric(row.best_duel_score)} điểm</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Active Tab Metric Value */}
                  <div className="text-right shrink-0">
                    <div
                      className={`inline-flex items-baseline gap-1 rounded-xl px-3 py-1.5 border ${
                        isMe
                          ? 'bg-white border-emerald-300 text-[#00A884]'
                          : rankNum <= 3
                          ? 'bg-[#FFF7ED] border-orange-200 text-orange-800'
                          : 'bg-slate-50 border-slate-200/80 text-slate-800'
                      }`}
                    >
                      <span className="text-sm sm:text-base font-black">{formatMetric(metricVal)}</span>
                      <span className="text-[11px] font-bold opacity-80">{activeTab.unit}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* STICKY PINNED CURRENT USER BAR */}
      <div
        data-pinned-user-bar="true"
        className={`sticky bottom-3 z-20 rounded-2xl border-2 bg-white/95 backdrop-blur-md shadow-lg p-3.5 sm:p-4 ${
          myRankProgress.current.isAdmin
            ? 'border-amber-300 ring-1 ring-rose-300/60 shadow-amber-200/40'
            : 'border-emerald-300/90'
        }`}
      >
        {user ? (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Logged-in User Identity + Exact Rank + Progress to Next Rank */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <PlayerAvatar
                avatarUrl={myAvatarUrl}
                fullName={myDisplayName}
                seedId={user.id}
                sizeClass="w-11 h-11"
                textSizeClass="text-sm"
                ringClass={
                  myRankProgress.current.isAdmin
                    ? 'ring-2 ring-rose-500 shadow-sm shadow-amber-300/60'
                    : 'ring-2 ring-[#00A884]'
                }
              />

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="inline-flex items-center rounded-lg bg-[#00A884] px-2.5 py-0.5 text-xs font-black text-white">
                    {exactMyRank ? `Hạng #${exactMyRank}` : 'Đang xếp hạng'}
                  </span>
                  <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                    {myDisplayName}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${myRankProgress.current.badgeBg} ${myRankProgress.current.badgeText} ${myRankProgress.current.badgeBorder}`}
                  >
                    <span>{myRankProgress.current.emoji}</span>
                    <span>{myRankProgress.current.name}</span>
                  </span>
                </div>

                {/* Progress bar to next Rank (or Admin Privilege Status) */}
                {myRankProgress.current.isAdmin ? (
                  <div className="flex items-center gap-2 max-w-md">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-50 via-amber-50 to-purple-50 border border-amber-300 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-700 shadow-2xs shadow-amber-200/60">
                      👑 Admin • Đặc quyền quản trị
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 max-w-md">
                    <div className="flex-1 h-2 rounded-full bg-emerald-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#00A884] to-[#10B981] transition-all duration-500"
                        style={{ width: `${myRankProgress.progressPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                      {myRankProgress.next
                        ? `Còn ${formatMetric(myRankProgress.xpRemaining)} XP lên ${myRankProgress.next.emoji} ${myRankProgress.next.name}`
                        : 'Đạt bậc tối đa Huyền thoại CTD2!'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Current Tab Score + Duel Arena CTA */}
            <div className="flex items-center justify-between md:justify-end gap-2.5 sm:gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
              <div className="px-3 py-1.5 rounded-xl bg-[#F0FDF4] border border-emerald-200 text-right">
                <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                  {activeTab.label}
                </div>
                <div className="text-sm sm:text-base font-black text-[#00A884]">
                  {formatMetric(myActiveScore)} <span className="text-xs font-bold">{activeTab.unit}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onNavigateDuel}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-orange-500 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:brightness-105 transition cursor-pointer"
              >
                <Swords className="w-4 h-4 shrink-0" />
                <span>Vào Đấu trường săn điểm →</span>
              </button>
            </div>
          </div>
        ) : (
          /* Guest / Unauthenticated Pinned Bar */
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-full bg-[#FFF7ED] border border-orange-200 flex items-center justify-center shrink-0">
                <LeafyMascot mood="cheer" size={38} showAura={false} />
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                    Thành tích của bạn (trên thiết bị):
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${myRankProgress.current.badgeBg} ${myRankProgress.current.badgeText} ${myRankProgress.current.badgeBorder}`}
                  >
                    <span>{myRankProgress.current.emoji}</span>
                    <span>{myRankProgress.current.name}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#F0FDF4] border border-emerald-200 px-2 py-0.5 text-[#00A884]">
                    ⚡ {formatMetric(xp)} XP
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF7ED] border border-orange-200 px-2 py-0.5 text-orange-700">
                    🔥 Chuỗi {formatMetric(streak)} ngày
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2 py-0.5 text-amber-800">
                    ⚔️ Đấu trường: {formatMetric(bestDuelScore)} điểm
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={onNavigateDuel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-[#FFF7ED] px-3 py-2 text-xs font-extrabold text-orange-700 hover:bg-orange-100 transition cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5 text-[#FB923C]" />
                <span>Đấu thử PvP</span>
              </button>

              <button
                type="button"
                onClick={openLoginModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00A884] to-[#10B981] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:brightness-105 transition cursor-pointer"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>Đăng nhập Google để ghi danh lên Bảng xếp hạng</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
