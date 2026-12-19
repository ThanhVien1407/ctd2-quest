import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Clock,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  isAccessAdmin,
  isSupabaseConfigured,
  supabase,
  type UserAccessLog,
} from '../../lib/supabase';

export interface AdminAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AccessFilter = 'all' | 'online';

interface MergedAccessRow {
  user_id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  visit_count: number;
  last_seen_at: string;
  isOnline: boolean;
}

const AVATAR_GRADIENTS = [
  'from-indigo-500 to-violet-600',
  'from-emerald-500 to-teal-600',
  'from-sky-500 to-blue-600',
  'from-fuchsia-500 to-purple-600',
  'from-amber-500 to-orange-500',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

function pickGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

function formatRelativeTime(iso: string, nowMs: number): string {
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return 'Không rõ';
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));

  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay} ngày trước`;
  const diffMonth = Math.floor(diffDay / 30);
  if (diffMonth < 12) return `${diffMonth} tháng trước`;
  return `${Math.floor(diffMonth / 12)} năm trước`;
}

function formatExactTime(iso: string): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return '--';
  const timeStr = date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const dateStr = date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  return `${timeStr} • ${dateStr}`;
}

function normalizeSearchText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

function UserAvatar({
  name,
  avatarUrl,
  seed,
  isOnline,
}: {
  name: string;
  avatarUrl: string | null;
  seed: string;
  isOnline: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  return (
    <div className="relative shrink-0">
      <div
        className={`w-10 h-10 rounded-full overflow-hidden flex items-center justify-center border-2 shadow-2xs ${
          isOnline ? 'border-emerald-400' : 'border-slate-200'
        } ${!avatarUrl || imgError ? `bg-gradient-to-br ${pickGradient(seed)} text-white` : 'bg-slate-100'}`}
      >
        {avatarUrl && !imgError ? (
          <img
            src={avatarUrl}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-xs font-extrabold">{getInitials(name)}</span>
        )}
      </div>
      {isOnline && (
        <span
          title="Đang Online"
          className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center"
        >
          <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
        </span>
      )}
    </div>
  );
}

export function AdminAccessModal({ isOpen, onClose }: AdminAccessModalProps) {
  const { user, onlineUsers, onlineUserIds, presenceReady } = useAuth();
  const isAdmin = isAccessAdmin(user?.email);

  const [logs, setLogs] = useState<UserAccessLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<AccessFilter>('all');
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const onlineIdSet = useMemo(() => new Set(onlineUserIds), [onlineUserIds]);

  const fetchLogs = useCallback(async () => {
    if (!isAdmin) return;
    if (!supabase || !isSupabaseConfigured) {
      setErrorMsg('Chưa cấu hình kết nối Supabase (.env.local).');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase
        .from('user_access_logs')
        .select('user_id, email, full_name, avatar_url, visit_count, last_seen_at')
        .order('last_seen_at', { ascending: false })
        .limit(500);

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      setLogs((data ?? []) as UserAccessLog[]);
      const now = Date.now();
      setNowMs(now);
      setLastRefreshedAt(new Date(now).toISOString());
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tải dữ liệu truy cập.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isOpen || !isAdmin) return;
    void fetchLogs();
  }, [isOpen, isAdmin, fetchLogs]);

  // Keep relative timestamps fresh while modal is open
  useEffect(() => {
    if (!isOpen || !isAdmin) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, [isOpen, isAdmin]);

  // Escape key closes modal
  useEffect(() => {
    if (!isOpen || !isAdmin) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, isAdmin, onClose]);

  const mergedRows = useMemo<MergedAccessRow[]>(() => {
    const map = new Map<string, MergedAccessRow>();

    for (const row of logs) {
      const displayName =
        row.full_name?.trim() || row.email?.split('@')[0] || 'Học viên UEH';
      map.set(row.user_id, {
        user_id: row.user_id,
        email: row.email || '',
        full_name: displayName,
        avatar_url: row.avatar_url || null,
        visit_count: Number.isFinite(row.visit_count) ? Math.max(0, row.visit_count) : 0,
        last_seen_at: row.last_seen_at,
        isOnline: onlineIdSet.has(row.user_id),
      });
    }

    // Include any currently online Presence user not yet present in fetched logs
    for (const p of onlineUsers) {
      const existing = map.get(p.user_id);
      if (existing) {
        existing.isOnline = true;
        if (!existing.avatar_url && p.avatar_url) existing.avatar_url = p.avatar_url;
        if (!existing.email && p.email) existing.email = p.email;
      } else {
        const displayName =
          p.full_name?.trim() || p.email?.split('@')[0] || 'Học viên UEH';
        map.set(p.user_id, {
          user_id: p.user_id,
          email: p.email || '',
          full_name: displayName,
          avatar_url: p.avatar_url || null,
          visit_count: 1,
          last_seen_at: p.online_at,
          isOnline: true,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
      const aTs = new Date(a.last_seen_at).getTime() || 0;
      const bTs = new Date(b.last_seen_at).getTime() || 0;
      return bTs - aTs;
    });
  }, [logs, onlineUsers, onlineIdSet]);

  const filteredRows = useMemo(() => {
    const q = normalizeSearchText(searchQuery);
    return mergedRows.filter((row) => {
      if (filter === 'online' && !row.isOnline) return false;
      if (!q) return true;
      return (
        normalizeSearchText(row.full_name).includes(q) ||
        normalizeSearchText(row.email).includes(q)
      );
    });
  }, [mergedRows, filter, searchQuery]);

  const totalOnline = useMemo(
    () => mergedRows.filter((r) => r.isOnline).length,
    [mergedRows]
  );

  const totalVisits = useMemo(
    () => mergedRows.reduce((sum, r) => sum + (Number.isFinite(r.visit_count) ? r.visit_count : 0), 0),
    [mergedRows]
  );

  // Defense-in-depth: strictly render nothing for non-admin accounts
  if (!isAdmin) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          data-ignore-shortcuts="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[120] bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print:hidden"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-indigo-200 overflow-hidden"
          >
            {/* Header */}
            <div className="relative bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 px-5 sm:px-6 py-4 text-white shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-xs flex items-center justify-center shrink-0 shadow-sm">
                    <ShieldCheck className="w-6 h-6 text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                        Quản lý truy cập
                      </h2>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/20 border border-white/25 px-2 py-0.5 text-[10px] font-bold">
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            presenceReady ? 'bg-emerald-300 animate-pulse' : 'bg-amber-300'
                          }`}
                        />
                        {presenceReady ? 'Realtime Live' : 'Đang kết nối...'}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-indigo-100 mt-0.5 truncate">
                      Chỉ dành riêng cho Quản trị viên ({user?.email})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void fetchLogs()}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-60 border border-white/25 px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">Làm mới</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Đóng bảng quản lý truy cập"
                    className="rounded-xl bg-white/15 hover:bg-white/25 p-1.5 text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Stat Cards */}
            <div className="px-5 sm:px-6 pt-4 pb-3 bg-slate-50/70 border-b border-slate-100 shrink-0">
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
                <div className="rounded-2xl bg-white border border-emerald-200 p-3 sm:p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold text-emerald-700">
                      Đang Online
                    </span>
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                    </span>
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-xl sm:text-2xl font-black text-emerald-600 tabular-nums">
                      {totalOnline}
                    </span>
                    <span className="hidden sm:inline text-[11px] font-semibold text-slate-400">
                      người dùng
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-indigo-200 p-3 sm:p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold text-indigo-700">
                      Tổng thành viên
                    </span>
                    <Users className="w-4 h-4 text-indigo-500 shrink-0" />
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-xl sm:text-2xl font-black text-indigo-700 tabular-nums">
                      {mergedRows.length}
                    </span>
                    <span className="hidden sm:inline text-[11px] font-semibold text-slate-400">
                      tài khoản
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-white border border-violet-200 p-3 sm:p-3.5 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold text-violet-700">
                      Tổng lượt truy cập
                    </span>
                    <Activity className="w-4 h-4 text-violet-500 shrink-0" />
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-xl sm:text-2xl font-black text-violet-700 tabular-nums">
                      {totalVisits.toLocaleString('vi-VN')}
                    </span>
                    <span className="hidden sm:inline text-[11px] font-semibold text-slate-400">
                      lượt
                    </span>
                  </div>
                </div>
              </div>

              {/* Search & Filter */}
              <div className="mt-3 flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm theo họ tên hoặc email..."
                    className="w-full rounded-xl bg-white border border-slate-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 pl-9 pr-8 py-2 text-xs sm:text-sm font-medium text-slate-800 placeholder:text-slate-400 outline-none transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Xóa từ khóa tìm kiếm"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="inline-flex rounded-xl bg-slate-200/70 p-1 shrink-0 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                      filter === 'all'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Tất cả ({mergedRows.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter('online')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                      filter === 'online'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-emerald-700'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        filter === 'online' ? 'bg-emerald-200 animate-pulse' : 'bg-emerald-500'
                      }`}
                    />
                    Đang Online ({totalOnline})
                  </button>
                </div>
              </div>
            </div>

            {/* Error Banner (if table missing or RLS blocked) */}
            {errorMsg && (
              <div className="mx-5 sm:mx-6 mt-3 rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-900 shrink-0">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="font-bold">Chưa đọc được bảng `user_access_logs`</div>
                  <div className="text-amber-800 mt-0.5 break-words">{errorMsg}</div>
                  <div className="text-[11px] text-amber-700 mt-1">
                    Danh sách người đang Online bên dưới vẫn đang cập nhật trực tiếp từ Supabase Realtime Presence.
                  </div>
                </div>
              </div>
            )}

            {/* User List */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-3">
              {loading && mergedRows.length === 0 ? (
                <div className="py-14 flex flex-col items-center justify-center gap-2 text-slate-500">
                  <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
                  <span className="text-xs font-semibold">Đang tải danh sách truy cập...</span>
                </div>
              ) : filteredRows.length === 0 ? (
                <div className="py-14 flex flex-col items-center justify-center gap-1.5 text-slate-400">
                  <Users className="w-8 h-8 text-slate-300" />
                  <div className="text-sm font-bold text-slate-600">
                    {filter === 'online'
                      ? 'Hiện không có thành viên nào khớp bộ lọc Online'
                      : 'Không tìm thấy thành viên phù hợp'}
                  </div>
                  <div className="text-xs text-slate-400">
                    Thử đổi bộ lọc hoặc xóa từ khóa tìm kiếm.
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {/* Column header on desktop */}
                  <div className="hidden md:grid grid-cols-[minmax(0,1.7fr)_minmax(0,1.5fr)_110px_190px] gap-3 px-3 pb-1 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                    <span>Thành viên</span>
                    <span>Email</span>
                    <span className="text-center">Lượt vào</span>
                    <span className="text-right">Truy cập gần nhất</span>
                  </div>

                  {filteredRows.map((row) => {
                    const rowIsAdmin = isAccessAdmin(row.email);
                    return (
                      <div
                        key={row.user_id}
                        className={`rounded-2xl border p-3 transition-colors ${
                          row.isOnline
                            ? 'bg-emerald-50/45 border-emerald-200 hover:bg-emerald-50/80'
                            : 'bg-white border-slate-200/80 hover:bg-slate-50'
                        } md:grid md:grid-cols-[minmax(0,1.7fr)_minmax(0,1.5fr)_110px_190px] md:items-center md:gap-3 flex flex-col gap-2`}
                      >
                        {/* Avatar + Name */}
                        <div className="flex items-center gap-3 min-w-0">
                          <UserAvatar
                            name={row.full_name}
                            avatarUrl={row.avatar_url}
                            seed={row.user_id}
                            isOnline={row.isOnline}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className="text-sm font-extrabold text-slate-900 truncate max-w-[190px]"
                                title={row.full_name}
                              >
                                {row.full_name}
                              </span>
                              {rowIsAdmin && (
                                <span className="inline-flex items-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-1.5 py-0.5 text-[9px] font-black text-white leading-none">
                                  ADMIN
                                </span>
                              )}
                              {row.isOnline && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold leading-none">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Online
                                </span>
                              )}
                            </div>
                            {/* Email on mobile */}
                            <div
                              className="md:hidden text-xs text-slate-500 truncate mt-0.5"
                              title={row.email}
                            >
                              {row.email || '—'}
                            </div>
                          </div>
                        </div>

                        {/* Email on desktop */}
                        <div
                          className="hidden md:block text-xs font-medium text-slate-600 truncate"
                          title={row.email}
                        >
                          {row.email || '—'}
                        </div>

                        {/* Visit count + Last seen (grouped nicely on mobile) */}
                        <div className="flex items-center justify-between md:contents gap-2 pt-1.5 md:pt-0 border-t border-slate-100 md:border-t-0">
                          <div className="md:text-center">
                            <span className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs font-extrabold text-indigo-700 tabular-nums">
                              <Eye className="w-3 h-3 text-indigo-500" />
                              {row.visit_count.toLocaleString('vi-VN')}
                              <span className="md:hidden font-semibold text-indigo-500">lần</span>
                            </span>
                          </div>

                          <div className="text-right">
                            <div
                              className={`text-xs font-bold ${
                                row.isOnline ? 'text-emerald-700' : 'text-slate-700'
                              }`}
                            >
                              {row.isOnline ? 'Đang hoạt động' : formatRelativeTime(row.last_seen_at, nowMs)}
                            </div>
                            <div className="inline-flex items-center justify-end gap-1 text-[10.5px] font-medium text-slate-400 mt-0.5">
                              <Clock className="w-3 h-3" />
                              <span>{formatExactTime(row.last_seen_at)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500 shrink-0">
              <span>
                Hiển thị <strong className="text-slate-700">{filteredRows.length}</strong> /{' '}
                {mergedRows.length} thành viên
              </span>
              <span>
                {lastRefreshedAt
                  ? `Cập nhật lúc ${formatExactTime(lastRefreshedAt)}`
                  : 'Chưa đồng bộ'}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
