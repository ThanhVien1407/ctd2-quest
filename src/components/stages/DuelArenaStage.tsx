import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { motion } from 'framer-motion';
import { Bot, Crown, Loader2, Lock, LogIn, Swords, Trophy, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../contexts/AuthContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { soundEngine } from '../../utils/soundEngine';
import { LeafyMascot } from '../mascot/LeafyMascot';
import { DuelBattleView, type FloatingScoreFeedback } from './duel/DuelBattleView';
import { DuelLobbyView, type ActiveRoomLobbyState } from './duel/DuelLobbyView';
import { buildDuelDeck } from './duel/duelQuestionBank';
import { DuelResultView } from './duel/DuelResultView';
import {
  BOT_TIERS,
  calculateDuelPoints,
  createInitialLiveState,
  DUEL_SECONDS_PER_QUESTION,
  DUEL_TOTAL_QUESTIONS,
  generateDuelSeed,
  generateRoomCode,
  sanitizeRoomCode,
  type BotTierId,
  type DuelAnswerRecord,
  type DuelMode,
  type DuelPhase,
  type DuelPlayerIdentity,
  type DuelPlayerLiveState,
  type DuelQuestion,
  type MatchStartPayload,
  type PlayerProgressPayload,
  type RematchRequestPayload,
  type RoomSyncPayload,
} from './duel/duelTypes';

export interface DuelArenaStageProps {
  onBackToRoadmap: () => void;
  onNavigateLeaderboard: () => void;
}

const GUEST_NICKNAME_KEY = 'ctd2_duel_nickname_v1';
const GUEST_CLIENT_ID_KEY = 'ctd2_duel_client_id_v1';

function loadGuestNickname(): string {
  if (typeof window === 'undefined') return 'Khách UEH';
  try {
    const saved = window.localStorage.getItem(GUEST_NICKNAME_KEY);
    return saved && saved.trim() ? saved.trim().slice(0, 22) : 'Khách UEH';
  } catch {
    return 'Khách UEH';
  }
}

function getOrCreateClientId(): string {
  if (typeof window === 'undefined') return `guest-${Date.now()}`;
  try {
    const existing = window.sessionStorage.getItem(GUEST_CLIENT_ID_KEY);
    if (existing) return existing;
    const created = `guest-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    window.sessionStorage.setItem(GUEST_CLIENT_ID_KEY, created);
    return created;
  } catch {
    return `guest-${Date.now().toString(36)}`;
  }
}

export function DuelArenaStage({
  onBackToRoadmap,
  onNavigateLeaderboard,
}: DuelArenaStageProps) {
  const { xp, streak, addXp, setMascot } = useApp();
  const { user, profile, loading, bestDuelScore, openLoginModal, signInWithGoogle, syncProgressToCloud } =
    useAuth();
  void signInWithGoogle;

  // Keep latest user, xp & streak in refs for defensive guards and exact once-per-match sync
  const userRef = useRef(user);
  userRef.current = user;
  const xpRef = useRef(xp);
  xpRef.current = xp;
  const streakRef = useRef(streak);
  streakRef.current = streak;
  const bestDuelRef = useRef(bestDuelScore);
  bestDuelRef.current = bestDuelScore;

  const [guestClientId] = useState<string>(() => getOrCreateClientId());
  const [guestNickname, setGuestNickname] = useState<string>(() => loadGuestNickname());
  const [selectedBotTier, setSelectedBotTier] = useState<BotTierId>('medium');

  const handleChangeGuestNickname = useCallback((nextName: string) => {
    setGuestNickname(nextName);
    try {
      window.localStorage.setItem(
        GUEST_NICKNAME_KEY,
        nextName.trim() ? nextName.trim().slice(0, 22) : 'Khách UEH'
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  const playerIdentity = useMemo<DuelPlayerIdentity>(() => {
    if (user) {
      const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
      const displayName =
        profile?.full_name ||
        (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
        (typeof meta.name === 'string' && meta.name.trim()) ||
        (typeof user.email === 'string' && user.email.split('@')[0]) ||
        'Học viên UEH';
      const avatar =
        profile?.avatar_url ||
        (typeof meta.avatar_url === 'string' && meta.avatar_url.trim()) ||
        (typeof meta.picture === 'string' && meta.picture.trim()) ||
        null;
      return {
        id: user.id,
        name: displayName,
        avatarUrl: avatar,
      };
    }
    return {
      id: guestClientId,
      name: guestNickname.trim() || 'Khách UEH',
      avatarUrl: null,
    };
  }, [user, profile, guestClientId, guestNickname]);

  const playerIdentityRef = useRef(playerIdentity);
  playerIdentityRef.current = playerIdentity;

  // Match State Machine
  const [phase, setPhase] = useState<DuelPhase>('lobby');
  const phaseRef = useRef<DuelPhase>('lobby');
  phaseRef.current = phase;

  const [mode, setMode] = useState<DuelMode>('bot');
  const modeRef = useRef<DuelMode>('bot');
  modeRef.current = mode;

  const [countdownStep, setCountdownStep] = useState<'3' | '2' | '1' | 'CHIẾN!'>('3');
  const [activeMatchId, setActiveMatchId] = useState<string>('');
  const activeMatchIdRef = useRef<string>('');
  activeMatchIdRef.current = activeMatchId;
  const [deck, setDeck] = useState<DuelQuestion[]>(() => buildDuelDeck(10101, DUEL_TOTAL_QUESTIONS));
  const [opponent, setOpponent] = useState<DuelPlayerIdentity>(() => ({
    id: 'bot-medium',
    name: BOT_TIERS.medium.botName,
    avatarUrl: null,
    isBot: true,
    botTier: 'medium',
    subtitle: `Cấp độ ${BOT_TIERS.medium.label}`,
  }));

  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const questionIndexRef = useRef<number>(0);
  questionIndexRef.current = questionIndex;

  const [remainingSeconds, setRemainingSeconds] = useState<number>(DUEL_SECONDS_PER_QUESTION);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [hasAnsweredCurrent, setHasAnsweredCurrent] = useState<boolean>(false);
  const [isTimedOutCurrent, setIsTimedOutCurrent] = useState<boolean>(false);
  const [floatingFeedback, setFloatingFeedback] = useState<FloatingScoreFeedback | null>(null);

  const [myState, setMyState] = useState<DuelPlayerLiveState>(() => createInitialLiveState());
  const myStateRef = useRef<DuelPlayerLiveState>(myState);
  myStateRef.current = myState;

  const [opponentState, setOpponentState] = useState<DuelPlayerLiveState>(() =>
    createInitialLiveState()
  );
  const opponentStateRef = useRef<DuelPlayerLiveState>(opponentState);
  opponentStateRef.current = opponentState;

  const [answerHistory, setAnswerHistory] = useState<DuelAnswerRecord[]>([]);
  const [previousBestScore, setPreviousBestScore] = useState<number>(0);
  const [lastMatchXpEarned, setLastMatchXpEarned] = useState<number>(20);
  const rewardedMatchIdRef = useRef<string | null>(null);

  // Realtime 1v1 Room State
  const [roomState, setRoomState] = useState<ActiveRoomLobbyState | null>(null);
  const roomStateRef = useRef<ActiveRoomLobbyState | null>(null);
  roomStateRef.current = roomState;

  const [opponentDisconnected, setOpponentDisconnected] = useState<boolean>(false);
  const opponentDisconnectedRef = useRef<boolean>(false);
  opponentDisconnectedRef.current = opponentDisconnected;

  const [myRematchRequested, setMyRematchRequested] = useState<boolean>(false);
  const myRematchRequestedRef = useRef<boolean>(false);
  myRematchRequestedRef.current = myRematchRequested;

  const [peerRequestedRematch, setPeerRequestedRematch] = useState<boolean>(false);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const sharedSeedRef = useRef<number>(generateDuelSeed());
  const oppProgressBufferRef = useRef<Map<number, PlayerProgressPayload>>(new Map());

  // Timing & Coordination Refs
  const questionStartTimeRef = useRef<number>(0);
  const myAnsweredAtRef = useRef<number | null>(null);
  const myResolvedQRef = useRef<number>(-1);
  const advancingQRef = useRef<number>(-1);
  const advanceTimerRef = useRef<number | null>(null);
  const botTimerRef = useRef<number | null>(null);
  const countdownTimersRef = useRef<number[]>([]);
  const joinRetryTimerRef = useRef<number | null>(null);

  const clearAllTimers = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
    if (joinRetryTimerRef.current !== null) {
      window.clearTimeout(joinRetryTimerRef.current);
      joinRetryTimerRef.current = null;
    }
    countdownTimersRef.current.forEach((id) => window.clearTimeout(id));
    countdownTimersRef.current = [];
  }, []);

  const cleanupChannel = useCallback((notifyLeave = true) => {
    if (joinRetryTimerRef.current !== null) {
      window.clearTimeout(joinRetryTimerRef.current);
      joinRetryTimerRef.current = null;
    }
    const ch = channelRef.current;
    if (!ch || !supabase) {
      channelRef.current = null;
      return;
    }
    if (notifyLeave) {
      try {
        void ch.send({
          type: 'broadcast',
          event: 'player_leave',
          payload: { playerId: playerIdentityRef.current.id },
        });
      } catch {
        // Ignore send errors during teardown
      }
    }
    void supabase.removeChannel(ch);
    channelRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      cleanupChannel(true);
      soundEngine.stopDuelBGM();
    };
  }, [clearAllTimers, cleanupChannel]);

  // If user signs out while inside DuelArenaStage, immediately tear down BGM/channel/match state
  useEffect(() => {
    if (loading || user) return;
    clearAllTimers();
    soundEngine.stopDuelBGM();
    cleanupChannel(true);
    setRoomState(null);
    roomStateRef.current = null;
    if (phaseRef.current !== 'lobby') {
      setPhase('lobby');
      phaseRef.current = 'lobby';
    }
  }, [user, loading, clearAllTimers, cleanupChannel]);

  // Launch a synchronized match (used by both Bot Mode and 1v1 Mode!)
  const launchMatch = useCallback(
    (params: {
      matchMode: DuelMode;
      seed: number;
      matchId: string;
      opponentIdentity: DuelPlayerIdentity;
    }) => {
      clearAllTimers();
      oppProgressBufferRef.current.clear();

      const builtDeck = buildDuelDeck(params.seed, DUEL_TOTAL_QUESTIONS);
      const freshMyState = createInitialLiveState(DUEL_TOTAL_QUESTIONS);
      const freshOppState = createInitialLiveState(DUEL_TOTAL_QUESTIONS);

      setMode(params.matchMode);
      modeRef.current = params.matchMode;
      setActiveMatchId(params.matchId);
      activeMatchIdRef.current = params.matchId;
      setDeck(builtDeck);
      setOpponent(params.opponentIdentity);
      setMyState(freshMyState);
      myStateRef.current = freshMyState;
      setOpponentState(freshOppState);
      opponentStateRef.current = freshOppState;
      setAnswerHistory([]);
      setPreviousBestScore(bestDuelRef.current);
      setOpponentDisconnected(false);
      opponentDisconnectedRef.current = false;
      setMyRematchRequested(false);
      myRematchRequestedRef.current = false;
      setPeerRequestedRematch(false);

      setQuestionIndex(0);
      questionIndexRef.current = 0;
      myResolvedQRef.current = -1;
      advancingQRef.current = -1;
      myAnsweredAtRef.current = null;
      setSelectedOptionIndex(null);
      setHasAnsweredCurrent(false);
      setIsTimedOutCurrent(false);
      setFloatingFeedback(null);
      setRemainingSeconds(DUEL_SECONDS_PER_QUESTION);

      // 3 - 2 - 1 - CHIẾN! Intro Countdown + start ambient Duel BGM
      soundEngine.startDuelBGM();
      setCountdownStep('3');
      setPhase('countdown');
      phaseRef.current = 'countdown';

      const t1 = window.setTimeout(() => {
        soundEngine.playClick();
        setCountdownStep('2');
      }, 750);
      const t2 = window.setTimeout(() => {
        soundEngine.playClick();
        setCountdownStep('1');
      }, 1500);
      const t3 = window.setTimeout(() => {
        soundEngine.playWhoosh();
        setCountdownStep('CHIẾN!');
      }, 2250);
      const t4 = window.setTimeout(() => {
        questionStartTimeRef.current = performance.now();
        setPhase('battle');
        phaseRef.current = 'battle';
      }, 2900);

      countdownTimersRef.current = [t1, t2, t3, t4];
    },
    [clearAllTimers]
  );

  // Finish match & award XP + Cloud Sync EXACTLY ONCE
  const finishMatch = useCallback(
    (matchIdToFinish: string) => {
      clearAllTimers();
      soundEngine.stopDuelBGM();
      setPhase('result');
      phaseRef.current = 'result';

      if (rewardedMatchIdRef.current === matchIdToFinish) {
        return;
      }
      rewardedMatchIdRef.current = matchIdToFinish;

      const finalMyScore = myStateRef.current.score;
      const finalOppScore = opponentStateRef.current.score;
      const isWin = finalMyScore > finalOppScore;
      const isDraw = finalMyScore === finalOppScore;
      const xpReward = isWin ? 50 : 20;

      setLastMatchXpEarned(xpReward);

      const nextTotalXp = xpRef.current + xpReward;
      addXp(
        xpReward,
        isWin
          ? 'Chiến thắng Đấu trường Tốc độ CTD2!'
          : 'Hoàn thành trận Đấu trường Tốc độ CTD2!'
      );
      void syncProgressToCloud(nextTotalXp, streakRef.current, finalMyScore);

      if (isWin) {
        setMascot('party', `Thắng Đấu trường (${finalMyScore} pts)! Thưởng nóng +${xpReward} XP!`);
      } else if (isDraw) {
        setMascot('cheer', `Hòa kịch tính (${finalMyScore} pts)! Nhận +${xpReward} XP!`);
      } else {
        setMascot('encourage', `Hoàn thành trận đấu! Nhận +${xpReward} XP — Phục thù ngay nhé!`);
      }
    },
    [addXp, clearAllTimers, setMascot, syncProgressToCloud]
  );

  // Schedule smooth transition to next question once BOTH players have resolved qIdx
  const checkAndScheduleAdvance = useCallback(
    (qIdx: number, forceAfterTimeout = false) => {
      if (phaseRef.current !== 'battle') return;
      if (advancingQRef.current === qIdx) return;

      const myDone = myResolvedQRef.current >= qIdx;
      const oppDone =
        opponentStateRef.current.answeredUpTo >= qIdx ||
        opponentDisconnectedRef.current ||
        forceAfterTimeout;

      if (!myDone || !oppDone) return;

      advancingQRef.current = qIdx;

      // Guarantee at least ~880ms reveal after the user's answer so burst/highlight is crisp
      const elapsedSinceMyPick =
        myAnsweredAtRef.current !== null ? performance.now() - myAnsweredAtRef.current : 0;
      const revealDelayMs = forceAfterTimeout
        ? 950
        : Math.max(420, 900 - Math.max(0, elapsedSinceMyPick));

      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }

      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        if (phaseRef.current !== 'battle') return;

        const nextIdx = qIdx + 1;
        if (nextIdx >= DUEL_TOTAL_QUESTIONS) {
          finishMatch(activeMatchIdRef.current);
          return;
        }

        // Reset per-question UI state and apply any buffered 1v1 progress for nextIdx
        setSelectedOptionIndex(null);
        setHasAnsweredCurrent(false);
        setIsTimedOutCurrent(false);
        setFloatingFeedback(null);
        myAnsweredAtRef.current = null;
        setRemainingSeconds(DUEL_SECONDS_PER_QUESTION);
        questionStartTimeRef.current = performance.now();
        setQuestionIndex(nextIdx);
        questionIndexRef.current = nextIdx;

        const buffered = oppProgressBufferRef.current.get(nextIdx);
        if (buffered) {
          setOpponentState((prev) => {
            const nextDots = [...prev.dots];
            if (nextIdx < nextDots.length) {
              nextDots[nextIdx] = buffered.isCorrect ? 'correct' : 'wrong';
            }
            const updated: DuelPlayerLiveState = {
              score: buffered.score,
              combo: buffered.combo,
              maxCombo: Math.max(prev.maxCombo, buffered.maxCombo),
              correctCount: buffered.correctCount,
              answeredUpTo: Math.max(prev.answeredUpTo, nextIdx),
              dots: nextDots,
              lastPointsEarned: buffered.pointsEarned,
            };
            opponentStateRef.current = updated;
            return updated;
          });
        }
      }, revealDelayMs);
    },
    [finishMatch]
  );

  // Broadcast my progress in 1v1 Mode
  const broadcastMyProgress = useCallback(
    (payload: PlayerProgressPayload) => {
      if (modeRef.current !== 'pvp' || !channelRef.current) return;
      try {
        void channelRef.current.send({
          type: 'broadcast',
          event: 'player_progress',
          payload,
        });
      } catch {
        // Ignore transient realtime errors
      }
    },
    []
  );

  // Player selects an answer (or times out when optionIdx === null)
  const resolveMyQuestion = useCallback(
    (optionIdx: number | null) => {
      if (phaseRef.current !== 'battle') return;
      const qIdx = questionIndexRef.current;
      if (myResolvedQRef.current >= qIdx) return;

      const currentQuestion = deck[qIdx];
      if (!currentQuestion) return;

      myResolvedQRef.current = qIdx;
      myAnsweredAtRef.current = performance.now();

      const elapsedSec = (performance.now() - questionStartTimeRef.current) / 1000;
      const rawRem = optionIdx === null ? 0 : Math.max(0, DUEL_SECONDS_PER_QUESTION - elapsedSec);
      const isCorrect = optionIdx !== null && optionIdx === currentQuestion.correctIndex;

      const prevMy = myStateRef.current;
      const nextStreak = isCorrect ? prevMy.combo + 1 : 0;
      const calc = isCorrect
        ? calculateDuelPoints(rawRem, nextStreak)
        : { clampedSeconds: 0, basePoints: 0, multiplier: 1.0, totalPoints: 0 };

      const nextDots = [...prevMy.dots];
      nextDots[qIdx] = isCorrect ? 'correct' : 'wrong';

      const updatedMyState: DuelPlayerLiveState = {
        score: prevMy.score + calc.totalPoints,
        combo: nextStreak,
        maxCombo: Math.max(prevMy.maxCombo, nextStreak),
        correctCount: prevMy.correctCount + (isCorrect ? 1 : 0),
        answeredUpTo: qIdx,
        dots: nextDots,
        lastPointsEarned: calc.totalPoints,
      };

      myStateRef.current = updatedMyState;
      setMyState(updatedMyState);

      if (isCorrect) {
        soundEngine.playCorrect(nextStreak);
      } else {
        soundEngine.playWrong();
      }

      if (optionIdx === null) {
        setIsTimedOutCurrent(true);
        setSelectedOptionIndex(null);
      } else {
        setHasAnsweredCurrent(true);
        setSelectedOptionIndex(optionIdx);
      }

      setFloatingFeedback({
        key: Date.now(),
        isCorrect,
        isTimeout: optionIdx === null,
        points: calc.totalPoints,
        multiplier: calc.multiplier,
        streak: nextStreak,
      });

      setAnswerHistory((prev) => [
        ...prev,
        {
          question: currentQuestion,
          selectedIndex: optionIdx,
          isCorrect,
          remainingSeconds: calc.clampedSeconds,
          pointsEarned: calc.totalPoints,
          multiplier: calc.multiplier,
          streakAfter: nextStreak,
        },
      ]);

      broadcastMyProgress({
        playerId: playerIdentityRef.current.id,
        questionIndex: qIdx,
        score: updatedMyState.score,
        combo: updatedMyState.combo,
        maxCombo: updatedMyState.maxCombo,
        correctCount: updatedMyState.correctCount,
        isCorrect,
        pointsEarned: calc.totalPoints,
      });

      checkAndScheduleAdvance(qIdx, optionIdx === null);
    },
    [broadcastMyProgress, checkAndScheduleAdvance, deck]
  );

  // Smooth 10-second rAF timer for each active battle question
  useEffect(() => {
    if (phase !== 'battle') return;

    let rafId = 0;
    questionStartTimeRef.current = performance.now();

    const tick = () => {
      if (phaseRef.current !== 'battle') return;
      const elapsed = (performance.now() - questionStartTimeRef.current) / 1000;
      const rem = Math.max(0, DUEL_SECONDS_PER_QUESTION - elapsed);
      setRemainingSeconds(rem);

      const qIdx = questionIndexRef.current;
      if (rem <= 0) {
        if (myResolvedQRef.current < qIdx) {
          resolveMyQuestion(null);
        } else {
          // Player already answered earlier and 10s expired waiting for remote peer -> advance!
          checkAndScheduleAdvance(qIdx, true);
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, questionIndex, resolveMyQuestion, checkAndScheduleAdvance]);

  // AI Bot Asynchronous Real-Time Answering Curve
  useEffect(() => {
    if (phase !== 'battle' || mode !== 'bot') return;

    const tierId = opponent.botTier ?? selectedBotTier;
    const tier = BOT_TIERS[tierId];
    const qIdx = questionIndex;

    // Natural reaction time jitter inside the tier's [minDelayMs, maxDelayMs] window
    const jitter = 0.5 * (Math.random() + Math.random()); // triangular-like realistic reaction distribution
    const delayMs = Math.round(tier.minDelayMs + jitter * (tier.maxDelayMs - tier.minDelayMs));

    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
    }

    botTimerRef.current = window.setTimeout(() => {
      botTimerRef.current = null;
      if (phaseRef.current !== 'battle' || questionIndexRef.current !== qIdx) return;

      const isBotCorrect = Math.random() < tier.accuracy;
      const botRemainingSec = Math.max(0, DUEL_SECONDS_PER_QUESTION - delayMs / 1000);

      const prevBot = opponentStateRef.current;
      const nextBotStreak = isBotCorrect ? prevBot.combo + 1 : 0;
      const botCalc = isBotCorrect
        ? calculateDuelPoints(botRemainingSec, nextBotStreak)
        : { totalPoints: 0 };

      const nextDots = [...prevBot.dots];
      nextDots[qIdx] = isBotCorrect ? 'correct' : 'wrong';

      const updatedBot: DuelPlayerLiveState = {
        score: prevBot.score + botCalc.totalPoints,
        combo: nextBotStreak,
        maxCombo: Math.max(prevBot.maxCombo, nextBotStreak),
        correctCount: prevBot.correctCount + (isBotCorrect ? 1 : 0),
        answeredUpTo: qIdx,
        dots: nextDots,
        lastPointsEarned: botCalc.totalPoints,
      };

      opponentStateRef.current = updatedBot;
      setOpponentState(updatedBot);

      checkAndScheduleAdvance(qIdx, false);
    }, delayMs);

    return () => {
      if (botTimerRef.current !== null) {
        window.clearTimeout(botTimerRef.current);
        botTimerRef.current = null;
      }
    };
  }, [phase, mode, questionIndex, opponent.botTier, selectedBotTier, checkAndScheduleAdvance]);

  // Start AI Bot Match
  const handleStartBotMatch = useCallback(
    (tierId: BotTierId) => {
      if (!userRef.current) {
        openLoginModal();
        return;
      }
      cleanupChannel(true);
      setRoomState(null);
      setSelectedBotTier(tierId);

      const tier = BOT_TIERS[tierId];
      const seed = generateDuelSeed();
      const matchId = `bot-${tierId}-${Date.now()}`;

      launchMatch({
        matchMode: 'bot',
        seed,
        matchId,
        opponentIdentity: {
          id: `bot-${tierId}`,
          name: `${tier.emoji} ${tier.botName}`,
          avatarUrl: null,
          isBot: true,
          botTier: tierId,
          subtitle: `Cấp độ ${tier.label}`,
        },
      });
    },
    [cleanupChannel, launchMatch, openLoginModal]
  );

  // Subscribe to a 1v1 Supabase Realtime Broadcast Room (ZERO extra DB tables!)
  const connectToPvpRoom = useCallback(
    (rawCode: string, role: 'host' | 'guest') => {
      if (!supabase) return;
      const roomCode = sanitizeRoomCode(rawCode);
      if (roomCode.length !== 4) return;

      cleanupChannel(true);

      const initialSeed = generateDuelSeed();
      sharedSeedRef.current = initialSeed;

      const initialRoom: ActiveRoomLobbyState = {
        roomCode,
        role,
        status: 'connecting',
        host: role === 'host' ? playerIdentityRef.current : null,
        guest: role === 'guest' ? playerIdentityRef.current : null,
      };
      setRoomState(initialRoom);
      roomStateRef.current = initialRoom;

      const channel = supabase.channel(`duel-room-${roomCode.toUpperCase()}`, {
        config: {
          broadcast: { self: false },
        },
      });

      channelRef.current = channel;

      // Host receives guest join -> stores guest & broadcasts room_sync
      channel.on('broadcast', { event: 'player_join' }, ({ payload }) => {
        const guest = (payload as { guest?: DuelPlayerIdentity })?.guest;
        if (!guest || role !== 'host') return;

        const currentRoom = roomStateRef.current;
        if (!currentRoom) return;

        // Lock to the first guest unless they are re-announcing with same ID
        if (currentRoom.guest && currentRoom.guest.id !== guest.id && phaseRef.current !== 'lobby') {
          return;
        }

        const nextSeed = sharedSeedRef.current || generateDuelSeed();
        sharedSeedRef.current = nextSeed;
        const hostIdentity = playerIdentityRef.current;

        const updatedRoom: ActiveRoomLobbyState = {
          ...currentRoom,
          status: 'ready',
          host: hostIdentity,
          guest,
          errorMessage: undefined,
        };
        setRoomState(updatedRoom);
        roomStateRef.current = updatedRoom;

        const syncPayload: RoomSyncPayload = {
          roomCode,
          host: hostIdentity,
          guest,
          seed: nextSeed,
        };
        void channel.send({
          type: 'broadcast',
          event: 'room_sync',
          payload: syncPayload,
        });
      });

      // Guest receives room_sync from Host
      channel.on('broadcast', { event: 'room_sync' }, ({ payload }) => {
        const sync = payload as RoomSyncPayload;
        if (!sync || role !== 'guest') return;
        if (joinRetryTimerRef.current !== null) {
          window.clearTimeout(joinRetryTimerRef.current);
          joinRetryTimerRef.current = null;
        }
        sharedSeedRef.current = sync.seed;
        const updatedRoom: ActiveRoomLobbyState = {
          roomCode,
          role: 'guest',
          status: 'ready',
          host: sync.host,
          guest: sync.guest,
          errorMessage: undefined,
        };
        setRoomState(updatedRoom);
        roomStateRef.current = updatedRoom;
      });

      // Synchronized Match Start on Guest (Host triggers locally when sending match_start)
      channel.on('broadcast', { event: 'match_start' }, ({ payload }) => {
        const start = payload as MatchStartPayload;
        if (!start) return;
        sharedSeedRef.current = start.seed;

        const oppIdentity =
          role === 'host'
            ? { ...start.guest, subtitle: `Phòng #${roomCode}` }
            : { ...start.host, subtitle: `Phòng #${roomCode}` };

        launchMatch({
          matchMode: 'pvp',
          seed: start.seed,
          matchId: start.matchId,
          opponentIdentity: oppIdentity,
        });
      });

      // Live Question Progress from Opponent
      channel.on('broadcast', { event: 'player_progress' }, ({ payload }) => {
        const prog = payload as PlayerProgressPayload;
        if (!prog || prog.playerId === playerIdentityRef.current.id) return;

        oppProgressBufferRef.current.set(prog.questionIndex, prog);

        setOpponentState((prev) => {
          const nextDots = [...prev.dots];
          if (prog.questionIndex >= 0 && prog.questionIndex < nextDots.length) {
            nextDots[prog.questionIndex] = prog.isCorrect ? 'correct' : 'wrong';
          }
          const updated: DuelPlayerLiveState = {
            score: prog.score,
            combo: prog.combo,
            maxCombo: Math.max(prev.maxCombo, prog.maxCombo),
            correctCount: prog.correctCount,
            answeredUpTo: Math.max(prev.answeredUpTo, prog.questionIndex),
            dots: nextDots,
            lastPointsEarned: prog.pointsEarned,
          };
          opponentStateRef.current = updated;
          return updated;
        });

        if (phaseRef.current === 'battle' && prog.questionIndex >= questionIndexRef.current) {
          checkAndScheduleAdvance(questionIndexRef.current, false);
        }
      });

      // Synchronized Rematch Request in same room
      channel.on('broadcast', { event: 'rematch_request' }, ({ payload }) => {
        const req = payload as RematchRequestPayload;
        if (!req || req.playerId === playerIdentityRef.current.id) return;

        setPeerRequestedRematch(true);

        // If Host already requested rematch too, auto-fire match_start immediately!
        if (role === 'host' && myRematchRequestedRef.current && roomStateRef.current?.guest) {
          const freshSeed = generateDuelSeed();
          const freshMatchId = `pvp-${roomCode}-${Date.now()}`;
          const hostId = playerIdentityRef.current;
          const guestId = roomStateRef.current.guest;

          const startPayload: MatchStartPayload = {
            roomCode,
            host: hostId,
            guest: guestId,
            seed: freshSeed,
            matchId: freshMatchId,
          };
          void channel.send({
            type: 'broadcast',
            event: 'match_start',
            payload: startPayload,
          });
          launchMatch({
            matchMode: 'pvp',
            seed: freshSeed,
            matchId: freshMatchId,
            opponentIdentity: { ...guestId, subtitle: `Phòng #${roomCode}` },
          });
        }
      });

      // Graceful Peer Disconnect Handling
      channel.on('broadcast', { event: 'player_leave' }, () => {
        setOpponentDisconnected(true);
        opponentDisconnectedRef.current = true;

        if (phaseRef.current === 'lobby') {
          if (role === 'host') {
            setRoomState((prev) =>
              prev
                ? {
                    ...prev,
                    status: 'waiting_guest',
                    guest: null,
                    errorMessage: 'Đối thủ vừa rời phòng. Đang chờ người chơi mới...',
                  }
                : null
            );
          } else {
            setRoomState((prev) =>
              prev
                ? {
                    ...prev,
                    status: 'error',
                    host: null,
                    errorMessage: 'Chủ phòng đã đóng phòng đấu.',
                  }
                : null
            );
          }
        } else if (phaseRef.current === 'battle') {
          checkAndScheduleAdvance(questionIndexRef.current, false);
        }
      });

      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          if (role === 'host') {
            setRoomState((prev) =>
              prev ? { ...prev, status: 'waiting_guest', host: playerIdentityRef.current } : null
            );
          } else {
            setRoomState((prev) =>
              prev ? { ...prev, status: 'waiting_host_sync' } : null
            );
            const sendJoin = () => {
              void channel.send({
                type: 'broadcast',
                event: 'player_join',
                payload: { guest: playerIdentityRef.current },
              });
            };
            sendJoin();
            // Gentle retry after 1.6s if room_sync hasn't arrived yet
            joinRetryTimerRef.current = window.setTimeout(() => {
              if (!roomStateRef.current?.host && channelRef.current === channel) {
                sendJoin();
              }
            }, 1600);
          }
        }
      });
    },
    [checkAndScheduleAdvance, cleanupChannel, launchMatch]
  );

  const handleCreateRoom = useCallback(() => {
    if (!userRef.current) {
      openLoginModal();
      return;
    }
    const newCode = generateRoomCode(4);
    connectToPvpRoom(newCode, 'host');
  }, [connectToPvpRoom, openLoginModal]);

  const handleJoinRoom = useCallback(
    (code: string) => {
      if (!userRef.current) {
        openLoginModal();
        return;
      }
      connectToPvpRoom(code, 'guest');
    },
    [connectToPvpRoom, openLoginModal]
  );

  const handleLeaveRoom = useCallback(() => {
    clearAllTimers();
    soundEngine.stopDuelBGM();
    cleanupChannel(true);
    setRoomState(null);
    roomStateRef.current = null;
    setPhase('lobby');
    phaseRef.current = 'lobby';
  }, [clearAllTimers, cleanupChannel]);

  const handleHostStartMatch = useCallback(() => {
    const currentRoom = roomStateRef.current;
    const ch = channelRef.current;
    if (!currentRoom || currentRoom.role !== 'host' || !currentRoom.guest || !ch) return;

    const seed = sharedSeedRef.current || generateDuelSeed();
    const matchId = `pvp-${currentRoom.roomCode}-${Date.now()}`;
    const hostIdentity = playerIdentityRef.current;
    const guestIdentity = currentRoom.guest;

    const startPayload: MatchStartPayload = {
      roomCode: currentRoom.roomCode,
      host: hostIdentity,
      guest: guestIdentity,
      seed,
      matchId,
    };

    void ch.send({
      type: 'broadcast',
      event: 'match_start',
      payload: startPayload,
    });

    launchMatch({
      matchMode: 'pvp',
      seed,
      matchId,
      opponentIdentity: { ...guestIdentity, subtitle: `Phòng #${currentRoom.roomCode}` },
    });
  }, [launchMatch]);

  const handleRematch = useCallback(() => {
    if (mode === 'bot') {
      handleStartBotMatch(opponent.botTier ?? selectedBotTier);
      return;
    }

    // 1v1 Friend Mode Rematch in same room
    const currentRoom = roomStateRef.current;
    const ch = channelRef.current;
    if (!currentRoom || !ch || opponentDisconnectedRef.current) {
      handleLeaveRoom();
      return;
    }

    if (currentRoom.role === 'host' && peerRequestedRematch && currentRoom.guest) {
      const freshSeed = generateDuelSeed();
      const freshMatchId = `pvp-${currentRoom.roomCode}-${Date.now()}`;
      const hostIdentity = playerIdentityRef.current;
      const guestIdentity = currentRoom.guest;

      const startPayload: MatchStartPayload = {
        roomCode: currentRoom.roomCode,
        host: hostIdentity,
        guest: guestIdentity,
        seed: freshSeed,
        matchId: freshMatchId,
      };
      void ch.send({
        type: 'broadcast',
        event: 'match_start',
        payload: startPayload,
      });
      launchMatch({
        matchMode: 'pvp',
        seed: freshSeed,
        matchId: freshMatchId,
        opponentIdentity: { ...guestIdentity, subtitle: `Phòng #${currentRoom.roomCode}` },
      });
      return;
    }

    setMyRematchRequested(true);
    myRematchRequestedRef.current = true;
    const reqPayload: RematchRequestPayload = {
      playerId: playerIdentityRef.current.id,
      playerName: playerIdentityRef.current.name,
    };
    void ch.send({
      type: 'broadcast',
      event: 'rematch_request',
      payload: reqPayload,
    });
  }, [
    mode,
    opponent.botTier,
    selectedBotTier,
    handleStartBotMatch,
    handleLeaveRoom,
    peerRequestedRematch,
    launchMatch,
  ]);

  const handleAbortMatch = useCallback(() => {
    clearAllTimers();
    soundEngine.stopDuelBGM();
    if (modeRef.current === 'pvp') {
      cleanupChannel(true);
      setRoomState(null);
      roomStateRef.current = null;
    }
    setPhase('lobby');
    phaseRef.current = 'lobby';
  }, [clearAllTimers, cleanupChannel]);

  // Loading state while checking auth session (prevents lock card flash for signed-in users)
  if (loading && !user) {
    return (
      <div className="max-w-[960px] w-[96%] mx-auto py-16 flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-[#00A884] flex items-center justify-center shadow-xs mb-3">
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
        <p className="text-sm font-bold text-slate-600">
          Đang kiểm tra tài khoản vào Đấu trường PvP...
        </p>
      </div>
    );
  }

  // Mandatory Google Login Gate for unauthenticated users
  if (!user) {
    return (
      <div className="max-w-[780px] w-[94%] mx-auto py-8 md:py-12 pb-20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.24 }}
          className="w-full relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#F0FDF4] to-[#FFF7ED] border-2 border-emerald-200/90 shadow-xl shadow-emerald-900/5 p-6 sm:p-8 md:p-10 text-center"
        >
          {/* Decorative soft glow accents */}
          <div className="pointer-events-none absolute -top-20 -left-20 w-52 h-52 rounded-full bg-emerald-200/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 w-56 h-56 rounded-full bg-orange-200/35 blur-3xl" />

          <div className="relative z-10 flex flex-col items-center">
            {/* Animated Foxy Mascot + Lock/Swords Badge */}
            <div className="relative inline-flex items-center justify-center mb-4">
              <div className="p-2.5 rounded-3xl bg-white/90 border border-emerald-200 shadow-sm">
                <LeafyMascot mood="cheer" size={92} />
              </div>
              <div className="absolute -bottom-2 -right-2 flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#00A884] to-[#10B981] text-white text-[11px] font-black shadow-md ring-2 ring-white">
                <Lock className="w-3 h-3" />
                <Swords className="w-3 h-3" />
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-orange-100/90 text-orange-800 border border-orange-200 mb-3">
              <Swords className="w-3.5 h-3.5 text-orange-600" />
              <span>CTD2 Quest • PencilTest Arena</span>
            </span>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-800 tracking-tight">
              Đấu trường PvP CTD2 — Yêu cầu đăng nhập
            </h1>

            <p className="mt-2.5 text-sm sm:text-base font-semibold text-slate-600 max-w-xl leading-relaxed">
              Đăng nhập Google để bước vào Đấu trường PvP &amp; ghi danh lên Bảng xếp hạng UEH!
            </p>

            {/* 3-Pill Feature Highlight Strip */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white/95 text-emerald-800 border border-emerald-200 shadow-2xs">
                <Bot className="w-3.5 h-3.5 text-[#00A884]" />
                <span>Đấu Bot AI 3 cấp độ</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white/95 text-orange-800 border border-orange-200 shadow-2xs">
                <Users className="w-3.5 h-3.5 text-orange-500" />
                <span>1v1 Bạn bè mã phòng 4 ký tự</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white/95 text-amber-800 border border-amber-200 shadow-2xs">
                <Crown className="w-3.5 h-3.5 text-amber-500" />
                <span>Lưu kỷ lục &amp; đua Top UEH</span>
              </span>
            </div>

            {/* Primary Google Login CTA */}
            <div className="mt-7 w-full max-w-sm">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  openLoginModal();
                }}
                className="w-full py-3.5 px-6 rounded-2xl font-extrabold text-sm sm:text-base text-white bg-gradient-to-r from-[#00A884] to-[#10B981] hover:from-[#059669] hover:to-[#00A884] shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2.5 transition-all active:scale-[0.99] cursor-pointer"
              >
                <LogIn className="w-5 h-5" />
                <span>Đăng nhập bằng Google ngay</span>
              </button>
            </div>

            {/* Quick Navigation Links */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onBackToRoadmap();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-white/90 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
              >
                <span>← Quay lại Lộ trình</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigateLeaderboard();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors cursor-pointer"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-600" />
                <span>Xem Bảng xếp hạng</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (phase === 'countdown' || phase === 'battle') {
    const activeQuestion = deck[questionIndex] ?? deck[0];
    return (
      <DuelBattleView
        phase={phase}
        countdownStep={countdownStep}
        mode={mode}
        roomCode={roomState?.roomCode}
        me={playerIdentity}
        opponent={opponent}
        myState={myState}
        opponentState={opponentState}
        opponentDisconnected={opponentDisconnected}
        question={activeQuestion}
        questionIndex={questionIndex}
        remainingSeconds={remainingSeconds}
        selectedOptionIndex={selectedOptionIndex}
        hasAnsweredCurrent={hasAnsweredCurrent}
        isTimedOutCurrent={isTimedOutCurrent}
        floatingFeedback={floatingFeedback}
        onSelectOption={(idx) => resolveMyQuestion(idx)}
        onAbortMatch={handleAbortMatch}
      />
    );
  }

  if (phase === 'result') {
    return (
      <DuelResultView
        mode={mode}
        roomCode={roomState?.roomCode}
        me={playerIdentity}
        opponent={opponent}
        myState={myState}
        opponentState={opponentState}
        answerHistory={answerHistory}
        xpEarned={lastMatchXpEarned}
        previousBestScore={previousBestScore}
        isLoggedIn={Boolean(user)}
        opponentDisconnected={opponentDisconnected}
        myRematchRequested={myRematchRequested}
        peerRequestedRematch={peerRequestedRematch}
        onRematch={handleRematch}
        onBackToLobby={handleAbortMatch}
        onNavigateLeaderboard={onNavigateLeaderboard}
        onOpenLoginModal={openLoginModal}
      />
    );
  }

  return (
    <DuelLobbyView
      isLoggedIn={Boolean(user)}
      playerIdentity={playerIdentity}
      guestNickname={guestNickname}
      onChangeGuestNickname={handleChangeGuestNickname}
      totalXp={xp}
      bestDuelScore={bestDuelScore}
      isSupabaseConfigured={isSupabaseConfigured}
      selectedBotTier={selectedBotTier}
      onSelectBotTier={setSelectedBotTier}
      onStartBotMatch={handleStartBotMatch}
      roomState={roomState}
      onCreateRoom={handleCreateRoom}
      onJoinRoom={handleJoinRoom}
      onLeaveRoom={handleLeaveRoom}
      onHostStartMatch={handleHostStartMatch}
      onOpenLoginModal={openLoginModal}
      onBackToRoadmap={onBackToRoadmap}
      onNavigateLeaderboard={onNavigateLeaderboard}
    />
  );
}

export default DuelArenaStage;
