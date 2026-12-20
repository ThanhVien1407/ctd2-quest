export interface RankTier {
  id: 'rookie' | 'intern' | 'specialist' | 'scholar' | 'legend' | 'admin';
  name: string; // Tân binh | Thực tập sinh | Chuyên viên | Học bá UEH | Huyền thoại CTD2 | Admin
  minXp: number;
  maxXp: number | null;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  accentHex: string;
  emoji: string;
  isAdmin?: boolean;
}

export interface RankIdentity {
  email?: string | null;
  fullName?: string | null;
}

export const ADMIN_RANK_TIER: RankTier = {
  id: 'admin',
  name: 'Admin',
  minXp: 0,
  maxXp: null,
  badgeBg: 'bg-gradient-to-r from-rose-600 via-amber-500 to-purple-600 shadow-sm shadow-amber-400/40',
  badgeText: 'text-white',
  badgeBorder: 'border-amber-300',
  accentHex: '#E11D48',
  emoji: '👑',
  isAdmin: true,
};

export const RANK_TIERS: RankTier[] = [
  {
    id: 'rookie',
    name: 'Tân binh',
    minXp: 0,
    maxXp: 999,
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-700',
    badgeBorder: 'border-slate-300',
    accentHex: '#64748B',
    emoji: '🌱',
  },
  {
    id: 'intern',
    name: 'Thực tập sinh',
    minXp: 1000,
    maxXp: 2499,
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    badgeBorder: 'border-emerald-300',
    accentHex: '#10B981',
    emoji: '🌿',
  },
  {
    id: 'specialist',
    name: 'Chuyên viên',
    minXp: 2500,
    maxXp: 4999,
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-800',
    badgeBorder: 'border-teal-300',
    accentHex: '#00A884',
    emoji: '⚡',
  },
  {
    id: 'scholar',
    name: 'Học bá UEH',
    minXp: 5000,
    maxXp: 9999,
    badgeBg: 'bg-orange-50',
    badgeText: 'text-orange-700',
    badgeBorder: 'border-orange-300',
    accentHex: '#FB923C',
    emoji: '🎓',
  },
  {
    id: 'legend',
    name: 'Huyền thoại CTD2',
    minXp: 10000,
    maxXp: null,
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-800',
    badgeBorder: 'border-amber-400',
    accentHex: '#F59E0B',
    emoji: '👑',
  },
];

const ADMIN_EMAILS = new Set(['vothanhvien1207@gmail.com']);
const ADMIN_FULL_NAMES = new Set(['viễn thanh', 'võ thanh viễn', 'vien thanh', 'vo thanh vien']);

function normalizeVietnameseName(name: string): { lower: string; stripped: string } {
  const lower = name.trim().toLowerCase().replace(/\s+/g, ' ');
  const stripped = lower
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
  return { lower, stripped };
}

export function isAdminIdentity(identity?: RankIdentity | null): boolean {
  if (!identity) return false;

  const normalizedEmail = identity.email?.trim().toLowerCase();
  if (normalizedEmail && ADMIN_EMAILS.has(normalizedEmail)) {
    return true;
  }

  if (typeof identity.fullName === 'string' && identity.fullName.trim()) {
    const { lower, stripped } = normalizeVietnameseName(identity.fullName);
    if (ADMIN_FULL_NAMES.has(lower) || ADMIN_FULL_NAMES.has(stripped)) {
      return true;
    }
  }

  return false;
}

export function getRankByXp(totalXp: number, identity?: RankIdentity | null): RankTier {
  if (isAdminIdentity(identity)) {
    return ADMIN_RANK_TIER;
  }

  const safeXp = Number.isFinite(totalXp) ? Math.max(0, Math.floor(totalXp)) : 0;
  for (let i = RANK_TIERS.length - 1; i >= 0; i -= 1) {
    if (safeXp >= RANK_TIERS[i].minXp) {
      return RANK_TIERS[i];
    }
  }
  return RANK_TIERS[0];
}

export function getNextRankProgress(
  totalXp: number,
  identity?: RankIdentity | null
): {
  current: RankTier;
  next: RankTier | null;
  progressPct: number;
  xpRemaining: number;
} {
  if (isAdminIdentity(identity)) {
    return {
      current: ADMIN_RANK_TIER,
      next: null,
      progressPct: 100,
      xpRemaining: 0,
    };
  }

  const safeXp = Number.isFinite(totalXp) ? Math.max(0, Math.floor(totalXp)) : 0;
  const current = getRankByXp(safeXp);
  const currentIdx = RANK_TIERS.findIndex((t) => t.id === current.id);
  const next = currentIdx >= 0 && currentIdx < RANK_TIERS.length - 1 ? RANK_TIERS[currentIdx + 1] : null;

  if (!next) {
    return {
      current,
      next: null,
      progressPct: 100,
      xpRemaining: 0,
    };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const gainedInTier = Math.max(0, safeXp - current.minXp);
  const progressPct = Math.min(100, Math.max(0, Math.round((gainedInTier / span) * 100)));
  const xpRemaining = Math.max(0, next.minXp - safeXp);

  return {
    current,
    next,
    progressPct,
    xpRemaining,
  };
}
