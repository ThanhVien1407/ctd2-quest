export type DuelQuestionCategory = 'en-to-vi' | 'vi-to-en' | 'synonym' | 'context-cloze';

export interface DuelQuestion {
  id: string;
  unit: number;
  isCoreExamUnit: boolean;
  category: DuelQuestionCategory;
  categoryLabel: string;
  prompt: string;
  subPrompt?: string;
  options: [string, string, string, string];
  correctIndex: number; // 0..3
  explanationVi: string;
  targetWord: string;
}

export type BotTierId = 'easy' | 'medium' | 'hard';

export interface BotTierConfig {
  id: BotTierId;
  label: string;
  botName: string;
  tagline: string;
  accuracy: number; // 0..1
  minDelayMs: number;
  maxDelayMs: number;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  badgeBg: string;
  emoji: string;
}

export const BOT_TIERS: Record<BotTierId, BotTierConfig> = {
  easy: {
    id: 'easy',
    label: 'Dễ',
    botName: 'Cáo Tập Sự',
    tagline: 'Chính xác ~62% • Phản xạ 4.5s–8.5s • Khởi động nhẹ nhàng',
    accuracy: 0.62,
    minDelayMs: 4500,
    maxDelayMs: 8500,
    accentBg: 'bg-emerald-50/80',
    accentBorder: 'border-emerald-300',
    accentText: 'text-emerald-800',
    badgeBg: 'bg-emerald-100 text-emerald-800',
    emoji: '🦊',
  },
  medium: {
    id: 'medium',
    label: 'Trung bình',
    botName: 'Chiến Binh CTD2',
    tagline: 'Chính xác ~78% • Phản xạ 2.8s–6.2s • Đối thủ ngang tài LMS',
    accuracy: 0.78,
    minDelayMs: 2800,
    maxDelayMs: 6200,
    accentBg: 'bg-amber-50/80',
    accentBorder: 'border-amber-300',
    accentText: 'text-amber-900',
    badgeBg: 'bg-amber-100 text-amber-800',
    emoji: '⚔️',
  },
  hard: {
    id: 'hard',
    label: 'Học bá UEH',
    botName: 'Học Bá A+',
    tagline: 'Chính xác ~91% • Phản xạ 1.5s–4.2s • Giữ chuỗi Combo cực gắt!',
    accuracy: 0.91,
    minDelayMs: 1500,
    maxDelayMs: 4200,
    accentBg: 'bg-orange-50/90',
    accentBorder: 'border-orange-300',
    accentText: 'text-orange-900',
    badgeBg: 'bg-orange-100 text-orange-800',
    emoji: '🔥',
  },
};

export interface DuelPlayerIdentity {
  id: string;
  name: string;
  avatarUrl: string | null;
  isBot?: boolean;
  botTier?: BotTierId;
  subtitle?: string;
}

export type QuestionDotResult = 'pending' | 'correct' | 'wrong';

export interface DuelPlayerLiveState {
  score: number;
  combo: number;
  maxCombo: number;
  correctCount: number;
  answeredUpTo: number; // highest question index answered (-1 initially)
  dots: QuestionDotResult[];
  lastPointsEarned: number;
}

export interface DuelAnswerRecord {
  question: DuelQuestion;
  selectedIndex: number | null; // null = timeout
  isCorrect: boolean;
  remainingSeconds: number;
  pointsEarned: number;
  multiplier: number;
  streakAfter: number;
}

export type DuelPhase = 'lobby' | 'countdown' | 'battle' | 'result';
export type DuelMode = 'bot' | 'pvp';
export type DuelRoomRole = 'host' | 'guest';

export interface RoomSyncPayload {
  roomCode: string;
  host: DuelPlayerIdentity;
  guest: DuelPlayerIdentity;
  seed: number;
}

export interface MatchStartPayload {
  roomCode: string;
  host: DuelPlayerIdentity;
  guest: DuelPlayerIdentity;
  seed: number;
  matchId: string;
}

export interface PlayerProgressPayload {
  playerId: string;
  questionIndex: number;
  score: number;
  combo: number;
  maxCombo: number;
  correctCount: number;
  isCorrect: boolean;
  pointsEarned: number;
}

export interface RematchRequestPayload {
  playerId: string;
  playerName: string;
}

export const DUEL_TOTAL_QUESTIONS = 10;
export const DUEL_SECONDS_PER_QUESTION = 10;

/**
 * Exact PencilTest consecutive correct streak multiplier:
 * - Streak 1: x1.0
 * - Streak 2: x1.2
 * - Streak 3–4: x1.5
 * - Streak 5+: x2.0
 */
export function getComboMultiplier(streak: number): number {
  if (streak >= 5) return 2.0;
  if (streak >= 3) return 1.5;
  if (streak === 2) return 1.2;
  return 1.0;
}

/**
 * Exact Speed + Combo scoring formula:
 * - remainingSeconds clamped to 0..10 (1 decimal precision)
 * - base = 100 + Math.round(remainingSeconds * 10)  (100..200)
 * - final = Math.round((100 + remainingSeconds * 10) * multiplier)
 */
export function calculateDuelPoints(
  rawRemainingSeconds: number,
  newStreak: number
): {
  clampedSeconds: number;
  basePoints: number;
  multiplier: number;
  totalPoints: number;
} {
  const clampedSeconds = Math.max(
    0,
    Math.min(DUEL_SECONDS_PER_QUESTION, Math.round(rawRemainingSeconds * 10) / 10)
  );
  const basePoints = 100 + Math.round(clampedSeconds * 10);
  const multiplier = getComboMultiplier(newStreak);
  const totalPoints = Math.round((100 + clampedSeconds * 10) * multiplier);
  return {
    clampedSeconds,
    basePoints,
    multiplier,
    totalPoints,
  };
}

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excludes ambiguous 0, O, 1, I

export function generateRoomCode(length = 4): string {
  let code = '';
  for (let i = 0; i < length; i += 1) {
    const idx = Math.floor(Math.random() * ROOM_CODE_ALPHABET.length);
    code += ROOM_CODE_ALPHABET[idx];
  }
  return code;
}

export function sanitizeRoomCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
}

export function generateDuelSeed(): number {
  return Math.floor(100000 + Math.random() * 899999999);
}

export function createInitialLiveState(totalQuestions = DUEL_TOTAL_QUESTIONS): DuelPlayerLiveState {
  return {
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctCount: 0,
    answeredUpTo: -1,
    dots: Array.from({ length: totalQuestions }, () => 'pending'),
    lastPointsEarned: 0,
  };
}
