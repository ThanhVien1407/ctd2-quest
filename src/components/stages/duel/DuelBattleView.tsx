import React, { useEffect, useLayoutEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Flame,
  LogOut,
  Radio,
  Swords,
  Timer,
  Volume2,
  VolumeX,
  WifiOff,
  XCircle,
  Zap,
} from 'lucide-react';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import { soundEngine } from '../../../utils/soundEngine';
import {
  DUEL_SECONDS_PER_QUESTION,
  DUEL_TOTAL_QUESTIONS,
  getComboMultiplier,
  type DuelMode,
  type DuelPhase,
  type DuelPlayerIdentity,
  type DuelPlayerLiveState,
  type DuelQuestion,
} from './duelTypes';

export interface FloatingScoreFeedback {
  key: number;
  isCorrect: boolean;
  isTimeout?: boolean;
  points: number;
  multiplier: number;
  streak: number;
}

export interface DuelBattleViewProps {
  phase: Extract<DuelPhase, 'countdown' | 'battle'>;
  countdownStep: '3' | '2' | '1' | 'CHIẾN!';
  mode: DuelMode;
  roomCode?: string;
  me: DuelPlayerIdentity;
  opponent: DuelPlayerIdentity;
  myState: DuelPlayerLiveState;
  opponentState: DuelPlayerLiveState;
  opponentDisconnected: boolean;
  question: DuelQuestion;
  questionIndex: number;
  remainingSeconds: number;
  selectedOptionIndex: number | null;
  hasAnsweredCurrent: boolean;
  isTimedOutCurrent: boolean;
  floatingFeedback: FloatingScoreFeedback | null;
  onSelectOption: (optionIdx: number) => void;
  onAbortMatch: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function MiniAvatar({
  name,
  avatarUrl,
  isBot,
  accentClass,
}: {
  name: string;
  avatarUrl: string | null;
  isBot?: boolean;
  accentClass: string;
}) {
  const [failed, setFailed] = useState(false);
  const initial = (name.trim()[0] || (isBot ? 'B' : 'U')).toUpperCase();

  if (avatarUrl && !failed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-8 h-8 md:w-9 md:h-9 rounded-full object-cover ring-2 ring-white shadow-xs shrink-0"
      />
    );
  }

  return (
    <div
      className={`w-8 h-8 md:w-9 md:h-9 rounded-full bg-gradient-to-br ${accentClass} text-white text-xs font-black flex items-center justify-center ring-2 ring-white shadow-xs shrink-0 select-none`}
    >
      {initial}
    </div>
  );
}

export function DuelBattleView({
  phase,
  countdownStep,
  mode,
  roomCode,
  me,
  opponent,
  myState,
  opponentState,
  opponentDisconnected,
  question,
  questionIndex,
  remainingSeconds,
  selectedOptionIndex,
  hasAnsweredCurrent,
  isTimedOutCurrent,
  floatingFeedback,
  onSelectOption,
  onAbortMatch,
}: DuelBattleViewProps) {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [availHeight, setAvailHeight] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());

  useEffect(() => {
    setIsMuted(soundEngine.isMuted());
    return soundEngine.subscribe(setIsMuted);
  }, []);

  const handleToggleSound = () => {
    const nextMuted = soundEngine.toggleMute();
    if (!nextMuted) {
      soundEngine.playClick();
    }
  };

  // Reset arrow focus whenever question changes
  useEffect(() => {
    setFocusedIndex(null);
  }, [question.id, questionIndex]);

  // Fit active battle cleanly inside 100vh without vertical scrolling
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    const computeHeight = () => {
      const headerEl = document.querySelector('header');
      const headerH = headerEl ? Math.ceil(headerEl.getBoundingClientRect().height) : 56;
      setAvailHeight(Math.max(460, window.innerHeight - headerH - 8));
    };
    computeHeight();
    window.addEventListener('resize', computeHeight);
    return () => window.removeEventListener('resize', computeHeight);
  }, []);

  useStudyShortcuts({
    enabled: phase === 'battle' && !hasAnsweredCurrent && !isTimedOutCurrent,
    onSelectOption: (idx) => {
      if (idx >= 0 && idx < 4) {
        onSelectOption(idx);
      }
    },
    onEnter: () => {
      if (focusedIndex !== null && focusedIndex >= 0 && focusedIndex < 4) {
        onSelectOption(focusedIndex);
      }
    },
    optionNavigation: {
      count: 4,
      layout: 'grid-2x2',
      focusedIndex,
      onFocusChange: setFocusedIndex,
      locked: hasAnsweredCurrent || isTimedOutCurrent,
    },
  });

  // Dynamic race bar scale (baseline 2200 pts or highest leader + buffer so bars visibly surge!)
  const raceCeiling = Math.max(2200, myState.score * 1.12, opponentState.score * 1.12);
  const myPct = Math.min(100, Math.max(4, (myState.score / raceCeiling) * 100));
  const oppPct = Math.min(100, Math.max(4, (opponentState.score / raceCeiling) * 100));

  const myMult = getComboMultiplier(myState.combo);
  const oppMult = getComboMultiplier(opponentState.combo);

  const timerPct = Math.max(0, Math.min(100, (remainingSeconds / DUEL_SECONDS_PER_QUESTION) * 100));
  const timerColorClass =
    remainingSeconds <= 3
      ? 'from-rose-500 to-red-600'
      : remainingSeconds <= 5.5
      ? 'from-amber-400 to-orange-500'
      : 'from-[#00A884] to-[#10B981]';
  const timerTextClass =
    remainingSeconds <= 3
      ? 'text-rose-600 animate-pulse'
      : remainingSeconds <= 5.5
      ? 'text-amber-600'
      : 'text-emerald-700';

  const isRevealing = hasAnsweredCurrent || isTimedOutCurrent;
  const shouldShake =
    isRevealing &&
    (isTimedOutCurrent ||
      (selectedOptionIndex !== null && selectedOptionIndex !== question.correctIndex));
  const isCorrectPick =
    hasAnsweredCurrent && selectedOptionIndex === question.correctIndex;

  const opponentAnsweredThisQ = opponentState.answeredUpTo >= questionIndex;

  return (
    <div
      style={availHeight ? { height: `${availHeight}px` } : undefined}
      className="relative max-w-[1220px] w-[96%] mx-auto py-2 md:py-3 flex flex-col justify-between overflow-hidden select-none"
    >
      {/* FULL-ENERGY 3 - 2 - 1 - CHIẾN! VS INTRO OVERLAY */}
      <AnimatePresence>
        {phase === 'countdown' && (
          <motion.div
            key="vs-countdown-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-4 text-white"
          >
            <div className="max-w-2xl w-full flex flex-col items-center text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-extrabold tracking-wider uppercase text-emerald-300">
                <Swords className="w-3.5 h-3.5" />
                <span>
                  {mode === 'pvp' ? `Phòng 1v1 • ${roomCode}` : 'Đấu Trường Tốc Độ CTD2'}
                </span>
              </div>

              {/* You vs Opponent Banner */}
              <div className="w-full grid grid-cols-11 items-center gap-3">
                <motion.div
                  initial={{ x: -40, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="col-span-5 bg-gradient-to-br from-emerald-600/40 to-teal-900/50 border border-emerald-400/50 rounded-2xl p-4 flex flex-col items-center"
                >
                  <MiniAvatar
                    name={me.name}
                    avatarUrl={me.avatarUrl}
                    accentClass="from-[#00A884] to-[#10B981]"
                  />
                  <div className="mt-2 font-extrabold text-sm md:text-base truncate max-w-full text-emerald-100">
                    {me.name}
                  </div>
                  <span className="text-[11px] text-emerald-300 font-bold">Bạn</span>
                </motion.div>

                <div className="col-span-1 flex justify-center">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-rose-600 font-black text-sm flex items-center justify-center shadow-lg">
                    VS
                  </div>
                </div>

                <motion.div
                  initial={{ x: 40, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="col-span-5 bg-gradient-to-br from-orange-600/40 to-rose-900/50 border border-orange-400/50 rounded-2xl p-4 flex flex-col items-center"
                >
                  <MiniAvatar
                    name={opponent.name}
                    avatarUrl={opponent.avatarUrl}
                    isBot={opponent.isBot}
                    accentClass="from-[#FB923C] to-[#F43F5E]"
                  />
                  <div className="mt-2 font-extrabold text-sm md:text-base truncate max-w-full text-orange-100">
                    {opponent.name}
                  </div>
                  <span className="text-[11px] text-orange-300 font-bold">
                    {opponent.subtitle || (opponent.isBot ? 'Đối thủ AI' : 'Đối thủ 1v1')}
                  </span>
                </motion.div>
              </div>

              {/* Animated Countdown Step */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={countdownStep}
                  initial={{ scale: 0.45, opacity: 0, rotate: -6 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 1.35, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  className={`font-black tracking-tight drop-shadow-xl ${
                    countdownStep === 'CHIẾN!'
                      ? 'text-5xl md:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-amber-300 to-orange-400'
                      : 'text-6xl md:text-8xl text-white'
                  }`}
                >
                  {countdownStep}
                </motion.div>
              </AnimatePresence>

              <p className="text-xs text-slate-300 font-semibold">
                Mẹo: Đặt tay lên phím <span className="text-emerald-300 font-bold">1 – 2 – 3 – 4</span>{' '}
                (hoặc <span className="text-orange-300 font-bold">A – B – C – D</span>) để phản xạ nhanh nhất!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP SECTION: Status Strip + Parallel Live Score Race Bars + 10s Progress Bar */}
      <div className="space-y-2 shrink-0">
        {/* Compact Status Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-700 text-white shadow-2xs">
              <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>
                Câu {questionIndex + 1}/{DUEL_TOTAL_QUESTIONS}
              </span>
            </span>

            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white border border-emerald-200 text-slate-600">
              {mode === 'pvp' ? (
                <>
                  <Radio className="w-3 h-3 text-orange-500 animate-pulse" />
                  <span>Phòng {roomCode}</span>
                </>
              ) : (
                <span>Đấu Bot • {opponent.subtitle || opponent.name}</span>
              )}
            </span>

            {opponentDisconnected && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                <WifiOff className="w-3 h-3" />
                <span>Đối thủ mất kết nối • Bạn cứ hoàn thành trận nhé!</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleSound}
              data-duel-sound-toggle="true"
              aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              title={isMuted ? 'Bật âm thanh & nhạc nền' : 'Tắt âm thanh & nhạc nền'}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors cursor-pointer ${
                isMuted
                  ? 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200/80'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onAbortMatch();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Thoát</span>
            </button>
          </div>
        </div>

        {/* Parallel Live Score Race Bars Card */}
        <div className="bg-white/95 border border-emerald-200/90 rounded-2xl px-3.5 py-2.5 shadow-xs space-y-2">
          {/* YOUR BAR (Emerald-Teal) */}
          <div className="flex items-center gap-2.5">
            <MiniAvatar
              name={me.name}
              avatarUrl={me.avatarUrl}
              accentClass="from-[#00A884] to-[#10B981]"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-xs font-extrabold text-slate-800 truncate">
                    {me.name} (Bạn)
                  </span>
                  {myState.combo >= 2 && (
                    <motion.span
                      key={`my-combo-${myState.combo}`}
                      initial={{ scale: 0.75 }}
                      animate={{ scale: 1 }}
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0"
                    >
                      <Flame className="w-3 h-3 text-emerald-600 fill-emerald-500" />
                      <span>x{myMult.toFixed(1)}</span>
                    </motion.span>
                  )}
                </div>

                {/* Progress dots (desktop) + Live Score */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="hidden md:flex items-center gap-1">
                    {myState.dots.map((d, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          d === 'correct'
                            ? 'bg-emerald-500'
                            : d === 'wrong'
                            ? 'bg-rose-400'
                            : idx === questionIndex
                            ? 'bg-emerald-300 animate-pulse'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-black text-sm text-[#00A884] tabular-nums">
                    {myState.score.toLocaleString('vi-VN')} đ
                  </span>
                </div>
              </div>

              <div className="h-2.5 w-full bg-emerald-50 rounded-full overflow-hidden border border-emerald-100">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#00A884] to-[#10B981]"
                  animate={{ width: `${myPct}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                />
              </div>
            </div>
          </div>

          {/* OPPONENT BAR (Warm Orange / Rose) */}
          <div className="flex items-center gap-2.5">
            <MiniAvatar
              name={opponent.name}
              avatarUrl={opponent.avatarUrl}
              isBot={opponent.isBot}
              accentClass="from-[#FB923C] to-[#F43F5E]"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-xs font-extrabold text-slate-700 truncate">
                    {opponent.name}
                  </span>
                  {opponentState.combo >= 2 && (
                    <motion.span
                      key={`opp-combo-${opponentState.combo}`}
                      initial={{ scale: 0.75 }}
                      animate={{ scale: 1 }}
                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-black bg-orange-100 text-orange-800 border border-orange-300 shrink-0"
                    >
                      <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
                      <span>x{oppMult.toFixed(1)}</span>
                    </motion.span>
                  )}
                  {opponentAnsweredThisQ && (
                    <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.2 rounded-full border border-orange-200 shrink-0">
                      Đã chốt!
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="hidden md:flex items-center gap-1">
                    {opponentState.dots.map((d, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-2 rounded-full transition-colors ${
                          d === 'correct'
                            ? 'bg-orange-500'
                            : d === 'wrong'
                            ? 'bg-slate-400'
                            : idx === questionIndex
                            ? 'bg-orange-200 animate-pulse'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-black text-sm text-[#F43F5E] tabular-nums">
                    {opponentState.score.toLocaleString('vi-VN')} đ
                  </span>
                </div>
              </div>

              <div className="h-2.5 w-full bg-orange-50 rounded-full overflow-hidden border border-orange-100">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#FB923C] to-[#F43F5E]"
                  animate={{ width: `${oppPct}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 26 }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 10-Second Smooth Progress Bar Timer */}
        <div className="flex items-center gap-2.5 bg-white/90 border border-slate-200/80 rounded-xl px-3 py-1.5">
          <Timer className={`w-4 h-4 shrink-0 ${timerTextClass}`} />
          <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${timerColorClass} transition-[width] duration-75 ease-linear`}
              style={{ width: `${timerPct}%` }}
            />
          </div>
          <span className={`text-xs font-black tabular-nums w-10 text-right ${timerTextClass}`}>
            {remainingSeconds.toFixed(1)}s
          </span>
        </div>
      </div>

      {/* CENTER QUESTION & 4-OPTION ARENA */}
      <div className="relative flex-1 min-h-0 flex flex-col justify-center py-2">
        {/* Juicy Floating Score Burst Popup */}
        <AnimatePresence>
          {floatingFeedback && (
            <motion.div
              key={floatingFeedback.key}
              initial={{ opacity: 0, y: 12, scale: 0.85 }}
              animate={{ opacity: 1, y: -10, scale: 1 }}
              exit={{ opacity: 0, y: -26, scale: 0.95 }}
              transition={{ duration: 0.42, ease: 'easeOut' }}
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-30"
            >
              {floatingFeedback.isCorrect ? (
                <div className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#00A884] to-[#10B981] text-white font-black text-xs md:text-sm shadow-lg shadow-emerald-500/30 border-2 border-white flex items-center gap-1.5 whitespace-nowrap">
                  <CheckCircle2 className="w-4 h-4 text-emerald-100" />
                  <span>
                    +{floatingFeedback.points} pts
                    {floatingFeedback.multiplier > 1
                      ? ` (Combo x${floatingFeedback.multiplier.toFixed(1)}!)`
                      : ' • Chuẩn xác!'}
                  </span>
                </div>
              ) : (
                <div className="px-4 py-1.5 rounded-full bg-rose-600 text-white font-black text-xs md:text-sm shadow-lg shadow-rose-500/30 border-2 border-white flex items-center gap-1.5 whitespace-nowrap">
                  <XCircle className="w-4 h-4 text-rose-100" />
                  <span>
                    {floatingFeedback.isTimeout
                      ? 'Hết giờ! +0 pts (Reset Combo)'
                      : 'Chưa chính xác! +0 pts'}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Question Card with Shake on Wrong / Emerald Glow on Correct */}
        <motion.div
          key={question.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{
            opacity: 1,
            y: 0,
            x: shouldShake ? [0, -10, 10, -7, 7, -4, 4, 0] : 0,
          }}
          transition={{ duration: shouldShake ? 0.38 : 0.18 }}
          className={`bg-white rounded-2xl p-4 md:p-5 border-2 transition-shadow flex flex-col justify-between gap-3 md:gap-4 ${
            isCorrectPick
              ? 'border-emerald-400 shadow-lg shadow-emerald-500/15 ring-4 ring-emerald-200/50'
              : shouldShake
              ? 'border-rose-400 shadow-md shadow-rose-500/10 ring-4 ring-rose-100'
              : 'border-emerald-200/90 shadow-sm'
          }`}
        >
          {/* Question Metadata & Prompt */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {question.categoryLabel}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    question.isCoreExamUnit
                      ? 'bg-orange-50 text-orange-700 border border-orange-200'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Unit {question.unit}
                  {question.isCoreExamUnit ? ' ★ KTHP' : ''}
                </span>
              </div>

              {hasAnsweredCurrent && !opponentAnsweredThisQ && !opponentDisconnected && (
                <span className="text-[11px] font-bold text-emerald-700 animate-pulse">
                  Đang chờ đối thủ chốt đáp án...
                </span>
              )}
            </div>

            <h2 className="text-base sm:text-lg md:text-xl font-extrabold text-slate-800 leading-snug">
              {question.prompt}
            </h2>

            {question.subPrompt && (
              <p className="text-xs font-medium text-slate-500">{question.subPrompt}</p>
            )}
          </div>

          {/* 4 Speed Options Grid (2x2 on sm+, compact stack on xs) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:gap-3">
            {question.options.map((optText, idx) => {
              const isSelected = selectedOptionIndex === idx;
              const isCorrectOption = idx === question.correctIndex;
              const isFocused = focusedIndex === idx && !isRevealing;

              let btnStyle =
                'bg-slate-50/90 hover:bg-emerald-50/70 border-slate-200 hover:border-emerald-400 text-slate-800';
              let badgeStyle = 'bg-white border-slate-300 text-slate-700';

              if (isRevealing) {
                if (isCorrectOption) {
                  btnStyle =
                    'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-300/60';
                  badgeStyle = 'bg-emerald-600 border-emerald-600 text-white';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                  badgeStyle = 'bg-rose-600 border-rose-600 text-white';
                } else {
                  btnStyle = 'bg-slate-50/50 border-slate-200/60 text-slate-400 opacity-75';
                  badgeStyle = 'bg-slate-100 border-slate-200 text-slate-400';
                }
              } else if (isFocused) {
                btnStyle =
                  'bg-emerald-50/80 border-emerald-500 text-slate-900 ring-2 ring-emerald-300/60';
                badgeStyle = 'bg-emerald-600 border-emerald-600 text-white';
              }

              return (
                <motion.button
                  key={`${question.id}-opt-${idx}`}
                  type="button"
                  disabled={isRevealing}
                  whileTap={!isRevealing ? { scale: 0.985 } : undefined}
                  onClick={() => onSelectOption(idx)}
                  className={`group relative text-left rounded-xl px-3.5 py-2.5 md:py-3.5 border-2 transition-all flex items-center gap-3 ${
                    isRevealing ? 'cursor-default' : 'cursor-pointer'
                  } ${btnStyle}`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg border font-black text-xs flex flex-col items-center justify-center leading-none shrink-0 transition-colors ${badgeStyle}`}
                  >
                    <span>{OPTION_LETTERS[idx]}</span>
                    <span className="text-[9px] opacity-75 font-bold">{idx + 1}</span>
                  </div>

                  <span className="text-xs sm:text-sm md:text-[15px] font-bold leading-snug flex-1">
                    {optText}
                  </span>

                  {isRevealing && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {isRevealing && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* BOTTOM SHORTCUT BAR */}
      <ShortcutHintBar
        className="shrink-0 pt-1"
        items={[
          'Phím 1–4 hoặc A–D: Chọn đáp án tức thì',
          'Mũi tên ↑↓←→ + Enter: Di chuyển & chốt',
          'Combo 5+ nhân đôi điểm x2.0!',
        ]}
      />
    </div>
  );
}
