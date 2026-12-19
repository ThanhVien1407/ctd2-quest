import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Flame,
  LogIn,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { LeafyMascot } from '../../mascot/LeafyMascot';
import { soundEngine } from '../../../utils/soundEngine';
import {
  DUEL_TOTAL_QUESTIONS,
  getComboMultiplier,
  type DuelAnswerRecord,
  type DuelMode,
  type DuelPlayerIdentity,
  type DuelPlayerLiveState,
} from './duelTypes';

export interface DuelResultViewProps {
  mode: DuelMode;
  roomCode?: string;
  me: DuelPlayerIdentity;
  opponent: DuelPlayerIdentity;
  myState: DuelPlayerLiveState;
  opponentState: DuelPlayerLiveState;
  answerHistory: DuelAnswerRecord[];
  xpEarned: number;
  previousBestScore: number;
  isLoggedIn: boolean;
  opponentDisconnected: boolean;
  myRematchRequested: boolean;
  peerRequestedRematch: boolean;
  onRematch: () => void;
  onBackToLobby: () => void;
  onNavigateLeaderboard: () => void;
  onOpenLoginModal: () => void;
}

function ResultAvatar({
  name,
  avatarUrl,
  accentClass,
}: {
  name: string;
  avatarUrl: string | null;
  accentClass: string;
}) {
  const [failed, setFailed] = useState(false);
  const initial = (name.trim()[0] || 'U').toUpperCase();

  if (avatarUrl && !failed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-14 h-14 rounded-full object-cover ring-4 ring-white shadow-md"
      />
    );
  }

  return (
    <div
      className={`w-14 h-14 rounded-full bg-gradient-to-br ${accentClass} text-white text-xl font-black flex items-center justify-center ring-4 ring-white shadow-md select-none`}
    >
      {initial}
    </div>
  );
}

export function DuelResultView({
  mode,
  roomCode,
  me,
  opponent,
  myState,
  opponentState,
  answerHistory,
  xpEarned,
  previousBestScore,
  isLoggedIn,
  opponentDisconnected,
  myRematchRequested,
  peerRequestedRematch,
  onRematch,
  onBackToLobby,
  onNavigateLeaderboard,
  onOpenLoginModal,
}: DuelResultViewProps) {
  const [showReview, setShowReview] = useState(false);

  const outcome: 'win' | 'loss' | 'draw' =
    myState.score > opponentState.score
      ? 'win'
      : myState.score < opponentState.score
      ? 'loss'
      : 'draw';

  const isNewPersonalBest = myState.score > 0 && myState.score > previousBestScore;
  const myAccuracyPct = Math.round((myState.correctCount / DUEL_TOTAL_QUESTIONS) * 100);
  const oppAccuracyPct = Math.round((opponentState.correctCount / DUEL_TOTAL_QUESTIONS) * 100);
  const myMaxMult = getComboMultiplier(myState.maxCombo);
  const oppMaxMult = getComboMultiplier(opponentState.maxCombo);

  useEffect(() => {
    let gloryTimer: number | null = null;
    if (outcome === 'win') {
      soundEngine.playVictory();
      if (isNewPersonalBest) {
        gloryTimer = window.setTimeout(() => {
          soundEngine.playGlory();
        }, 780);
      }
      try {
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#00A884', '#10B981', '#FB923C', '#F59E0B', '#34D399'],
        });
      } catch {
        // Ignore confetti errors in headless environments
      }
    } else if (outcome === 'loss') {
      soundEngine.playDefeat();
    } else {
      soundEngine.playCorrect(2);
    }

    return () => {
      if (gloryTimer !== null) {
        window.clearTimeout(gloryTimer);
      }
    };
  }, [outcome, isNewPersonalBest]);

  const bannerTheme =
    outcome === 'win'
      ? {
          gradient: 'from-[#00A884] via-[#10B981] to-teal-600',
          badge: 'VICTORY • CHIẾN THẮNG ÁP ĐẢO!',
          title: 'CHIẾN THẮNG RỰC RỠ!',
          subtitle: 'Phản xạ từ vựng CTD2 cực đỉnh! Foxy tự hào về bạn!',
          mascotMood: 'party' as const,
        }
      : outcome === 'draw'
      ? {
          gradient: 'from-amber-500 via-orange-500 to-amber-600',
          badge: 'DRAW • NGANG TÀI NGANG SỨC!',
          title: 'HÒA KỊCH TÍNH!',
          subtitle: 'Trận rượt đuổi sát nút từng điểm số! Tái đấu phân thắng bại ngay!',
          mascotMood: 'cheer' as const,
        }
      : {
          gradient: 'from-slate-700 via-slate-800 to-slate-900',
          badge: 'DEFEAT • ĐỪNG BỎ CUỘC!',
          title: 'CHƯA MAY MẮN RỒI!',
          subtitle: 'Giữ nhịp Combo 3–5 câu liên tiếp ở ván sau là lật ngược thế cờ ngay!',
          mascotMood: 'encourage' as const,
        };

  return (
    <div className="max-w-[980px] w-[96%] mx-auto py-5 pb-20 space-y-5">
      {/* HERO VICTORY / DEFEAT / DRAW BANNER */}
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28 }}
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${bannerTheme.gradient} text-white p-6 md:p-7 shadow-lg`}
      >
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="text-center md:text-left space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase bg-white/20 backdrop-blur-xs border border-white/30">
                {bannerTheme.badge}
              </span>

              {isNewPersonalBest && (
                <motion.span
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 16 }}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-amber-300 text-amber-950 shadow-sm"
                >
                  <Crown className="w-3.5 h-3.5 fill-amber-700 text-amber-800" />
                  <span>Kỷ lục mới!</span>
                </motion.span>
              )}

              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-emerald-950/35 border border-white/25 text-emerald-100">
                <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                <span>+{xpEarned} XP thưởng</span>
              </span>
            </div>

            <h1 className="text-2xl md:text-4xl font-black tracking-tight">
              {bannerTheme.title}
            </h1>
            <p className="text-xs md:text-sm text-white/90 font-medium max-w-xl">
              {bannerTheme.subtitle}
            </p>
          </div>

          <div className="shrink-0 bg-white/15 backdrop-blur-xs rounded-2xl p-2.5 border border-white/20">
            <LeafyMascot mood={bannerTheme.mascotMood} size={84} />
          </div>
        </div>
      </motion.div>

      {/* HEAD-TO-HEAD COMPARISON CARD */}
      <div className="bg-white border-2 border-emerald-200/90 rounded-3xl p-5 md:p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
          {/* YOUR STATS */}
          <div
            className={`md:col-span-5 rounded-2xl p-4 border-2 ${
              outcome === 'win'
                ? 'bg-emerald-50/70 border-emerald-400'
                : 'bg-emerald-50/30 border-emerald-200'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <ResultAvatar
                name={me.name}
                avatarUrl={me.avatarUrl}
                accentClass="from-[#00A884] to-[#10B981]"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold text-slate-800 truncate">
                    {me.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                    Bạn
                  </span>
                </div>
                <div className="text-2xl md:text-3xl font-black text-[#00A884] tabular-nums mt-0.5">
                  {myState.score.toLocaleString('vi-VN')}{' '}
                  <span className="text-xs font-bold text-slate-500">pts</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <div className="bg-white rounded-xl p-2.5 border border-emerald-100">
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                  <Target className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Độ chính xác</span>
                </div>
                <div className="text-sm font-black text-slate-800 mt-0.5">
                  {myState.correctCount}/{DUEL_TOTAL_QUESTIONS} ({myAccuracyPct}%)
                </div>
              </div>

              <div className="bg-white rounded-xl p-2.5 border border-emerald-100">
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                  <Flame className="w-3.5 h-3.5 text-orange-500" />
                  <span>Max Combo</span>
                </div>
                <div className="text-sm font-black text-slate-800 mt-0.5">
                  Chuỗi {myState.maxCombo} (x{myMaxMult.toFixed(1)})
                </div>
              </div>
            </div>
          </div>

          {/* VS CENTER */}
          <div className="md:col-span-1 flex flex-col items-center justify-center">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 text-white font-black text-sm flex items-center justify-center shadow-sm">
              VS
            </div>
            {mode === 'pvp' && roomCode && (
              <span className="mt-1 text-[10px] font-mono font-bold text-slate-400">
                #{roomCode}
              </span>
            )}
          </div>

          {/* OPPONENT STATS */}
          <div
            className={`md:col-span-5 rounded-2xl p-4 border-2 ${
              outcome === 'loss'
                ? 'bg-orange-50/70 border-orange-400'
                : 'bg-orange-50/30 border-orange-200'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <ResultAvatar
                name={opponent.name}
                avatarUrl={opponent.avatarUrl}
                accentClass="from-[#FB923C] to-[#F43F5E]"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold text-slate-800 truncate">
                    {opponent.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-orange-100 text-orange-800">
                    {opponent.isBot ? 'Bot AI' : 'Đối thủ'}
                  </span>
                </div>
                <div className="text-2xl md:text-3xl font-black text-[#F43F5E] tabular-nums mt-0.5">
                  {opponentState.score.toLocaleString('vi-VN')}{' '}
                  <span className="text-xs font-bold text-slate-500">pts</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <div className="bg-white rounded-xl p-2.5 border border-orange-100">
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                  <Target className="w-3.5 h-3.5 text-orange-500" />
                  <span>Độ chính xác</span>
                </div>
                <div className="text-sm font-black text-slate-800 mt-0.5">
                  {opponentState.correctCount}/{DUEL_TOTAL_QUESTIONS} ({oppAccuracyPct}%)
                </div>
              </div>

              <div className="bg-white rounded-xl p-2.5 border border-orange-100">
                <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500">
                  <Flame className="w-3.5 h-3.5 text-rose-500" />
                  <span>Max Combo</span>
                </div>
                <div className="text-sm font-black text-slate-800 mt-0.5">
                  Chuỗi {opponentState.maxCombo} (x{oppMaxMult.toFixed(1)})
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cloud Sync / Guest Sign-in Prompt */}
        {!isLoggedIn ? (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-50/90 border border-emerald-200 rounded-2xl px-4 py-3">
            <div className="text-xs text-emerald-900 font-medium">
              <strong className="font-extrabold">Đã lưu kỷ lục cục bộ!</strong> Đăng nhập Google để
              đồng bộ <strong>+{xpEarned} XP</strong> & điểm kỷ lục{' '}
              <strong>{Math.max(previousBestScore, myState.score).toLocaleString('vi-VN')} pts</strong>{' '}
              lên Bảng xếp hạng UEH.
            </div>
            <button
              type="button"
              onClick={onOpenLoginModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold text-white bg-[#00A884] hover:bg-[#059669] transition-colors cursor-pointer shrink-0"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Đăng nhập Google</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50/70 border border-emerald-200/70 rounded-xl py-2 px-3">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              Đã tự động đồng bộ +{xpEarned} XP & kỷ lục Đấu trường lên Bảng xếp hạng Cloud!
            </span>
          </div>
        )}

        {/* Peer Rematch Notice in 1v1 */}
        {mode === 'pvp' && peerRequestedRematch && !opponentDisconnected && (
          <div className="bg-orange-50 border-2 border-orange-300 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 animate-pulse">
            <span className="text-xs font-extrabold text-orange-900">
              🔥 {opponent.name} vừa gửi lời mời Tái đấu trong phòng #{roomCode}!
            </span>
            <button
              type="button"
              onClick={onRematch}
              className="px-3.5 py-1.5 rounded-xl text-xs font-black text-white bg-gradient-to-r from-orange-500 to-rose-500 cursor-pointer"
            >
              Chấp nhận & Chiến!
            </button>
          </div>
        )}

        {/* ACTION BUTTONS */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
          {mode === 'pvp' && opponentDisconnected ? (
            <button
              type="button"
              onClick={onBackToLobby}
              className="flex-1 py-3.5 px-5 rounded-xl font-extrabold text-sm text-white bg-gradient-to-r from-[#00A884] to-[#10B981] hover:from-[#059669] hover:to-[#00A884] shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Đối thủ đã rời phòng • Về sảnh đấu trận mới</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onRematch();
              }}
              disabled={mode === 'pvp' && myRematchRequested && !peerRequestedRematch}
              className={`flex-1 py-3.5 px-5 rounded-xl font-extrabold text-sm text-white shadow-md flex items-center justify-center gap-2 transition-all ${
                mode === 'pvp' && myRematchRequested && !peerRequestedRematch
                  ? 'bg-emerald-400 cursor-wait'
                  : 'bg-gradient-to-r from-[#00A884] to-[#10B981] hover:from-[#059669] hover:to-[#00A884] cursor-pointer'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {mode === 'pvp'
                  ? peerRequestedRematch
                    ? 'Chấp nhận Tái đấu ngay!'
                    : myRematchRequested
                    ? 'Đang chờ đối thủ đồng ý Tái đấu...'
                    : 'Tái đấu'
                  : 'Tái đấu'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigateLeaderboard();
            }}
            className="flex-1 py-3.5 px-5 rounded-xl font-extrabold text-sm text-orange-950 bg-gradient-to-r from-amber-200 to-orange-200 hover:from-amber-300 hover:to-orange-300 border border-orange-300 shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-orange-700" />
            <span>Xem Bảng xếp hạng</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackToLobby();
            }}
            className="py-3.5 px-4 rounded-xl font-bold text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Đổi chế độ</span>
          </button>
        </div>
      </div>

      {/* COLLAPSIBLE 10-QUESTION QUICK REVIEW */}
      {answerHistory.length > 0 && (
        <div className="bg-white border border-emerald-200/80 rounded-2xl overflow-hidden shadow-2xs">
          <button
            type="button"
            onClick={() => setShowReview((prev) => !prev)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-left hover:bg-emerald-50/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-extrabold text-slate-800">
                Xem lại 10 câu hỏi vừa đấu
              </span>
              <span className="text-xs font-bold text-slate-500">
                ({myState.correctCount} đúng • {DUEL_TOTAL_QUESTIONS - myState.correctCount} cần ôn)
              </span>
            </div>
            {showReview ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {showReview && (
            <div className="px-5 pb-5 pt-1 divide-y divide-slate-100 space-y-2.5">
              {answerHistory.map((rec, idx) => {
                const correctOpt = rec.question.options[rec.question.correctIndex];
                const chosenOpt =
                  rec.selectedIndex !== null ? rec.question.options[rec.selectedIndex] : null;
                return (
                  <div key={`${rec.question.id}-${idx}`} className="pt-2.5 text-xs space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-slate-800 flex items-start gap-1.5">
                        {rec.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        )}
                        <span>
                          Câu {idx + 1}: {rec.question.prompt}
                        </span>
                      </div>
                      <span
                        className={`font-black shrink-0 ${
                          rec.isCorrect ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {rec.isCorrect ? `+${rec.pointsEarned} đ` : '0 đ'}
                      </span>
                    </div>

                    <div className="pl-5.5 text-slate-600 flex flex-wrap gap-x-4 gap-y-0.5">
                      <span>
                        Đáp án đúng:{' '}
                        <strong className="text-emerald-700">{correctOpt}</strong>
                      </span>
                      {!rec.isCorrect && (
                        <span>
                          Bạn chọn:{' '}
                          <strong className="text-rose-600">
                            {chosenOpt ?? 'Hết giờ (10s)'}
                          </strong>
                        </span>
                      )}
                    </div>

                    <p className="pl-5.5 text-[11px] text-slate-500">
                      {rec.question.explanationVi}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
