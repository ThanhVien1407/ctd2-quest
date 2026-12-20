import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { getRankByXp } from '../utils/rankUtils';
import { soundEngine } from '../utils/soundEngine';
import type {
  AppContextValue,
  MascotMood,
  MistakeItem,
  MockExamAttempt,
  SavedWord,
  XpAwardOptions,
  XpClaimItem,
} from '../types/app';

const STORAGE_KEY = 'ctd2_progress_v1';

interface PersistedState {
  xp: number;
  streak: number;
  lastActiveDate: string;
  claimedXpIds: string[];
  completedNodes: string[];
  openedChests: string[];
  savedWords: SavedWord[];
  mistakes: MistakeItem[];
  mockHistory: MockExamAttempt[];
  geminiApiKey: string;
}

export interface AiTutorRequest {
  id: number;
  prompt: string;
  contextText?: string;
}

interface AiTutorBridgeValue {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  pendingRequest: AiTutorRequest | null;
  clearPendingRequest: () => void;
  mascotEventSeq: number;
  hydrateProgress: (
    cloudXp: number,
    cloudStreak: number,
    cloudClaimedXpIds?: string[]
  ) => void;
}

const DEFAULT_MASCOT_MESSAGES: Record<MascotMood, string> = {
  idle: 'Sẵn sàng chinh phục A+ Tiếng Anh CTD2 cùng Cáo nhỏ Foxy!',
  cheer: 'Làm tốt lắm! Tiếp tục giữ nhịp nhé!',
  think: 'Bôi đen từ bất kỳ để dịch nhanh & nghe IPA nhé!',
  celebrate: 'Xuất sắc! Bạn vừa chinh phục thêm một mốc mới!',
  encourage: 'Đừng lo, sai ở đâu mình ôn lại ở đó là nhớ lâu nhất!',
  party: 'Mở rương thành công! Thưởng nóng XP cho bạn!',
};

function getLocalDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateString(d);
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function makeMistakeXpKey(
  mistake: Pick<MistakeItem, 'stage' | 'unit' | 'questionType' | 'prompt'>
): string {
  const raw = `${mistake.stage}:${mistake.unit ?? 0}:${mistake.questionType}:${mistake.prompt}`
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `mistake:${mistake.stage}:${(hash >>> 0).toString(36)}`;
}

function sanitizeClaimedIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const trimmed = item.trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        out.push(trimmed);
      }
    }
  }
  return out;
}

function collectLegacyClaimedXpIds(
  completedNodes: string[],
  openedChests: string[]
): string[] {
  const keys = new Set<string>();
  for (const nodeId of completedNodes) {
    if (typeof nodeId === 'string' && nodeId.trim()) {
      keys.add(`node:${nodeId.trim()}`);
    }
  }
  for (const chestId of openedChests) {
    if (typeof chestId === 'string' && chestId.trim()) {
      keys.add(`chest:${chestId.trim()}`);
    }
  }

  if (typeof window === 'undefined') return Array.from(keys);

  const safeJson = (storageKey: string): unknown => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  for (const theoryKey of ['ctd2_theory_rewarded_v1', 'ctd2_theory_done_v1']) {
    const units = safeJson(theoryKey);
    if (Array.isArray(units)) {
      for (const u of units) {
        if (typeof u === 'number' && u >= 1 && u <= 6) {
          keys.add(`theory:unit:${u}`);
        }
      }
    }
  }

  const vocabMastery = safeJson('ctd2_vocab_mastery_v1');
  if (vocabMastery && typeof vocabMastery === 'object') {
    for (const [id, status] of Object.entries(vocabMastery as Record<string, unknown>)) {
      if (status === 'mastered' && id.trim()) {
        keys.add(`vocab:flashcard:${id.trim()}`);
      }
    }
  }

  const paraphrase = safeJson('ctd2_paraphrase_drills_v1');
  if (paraphrase && typeof paraphrase === 'object') {
    const checkedIds = (paraphrase as { checkedIds?: unknown }).checkedIds;
    if (Array.isArray(checkedIds)) {
      for (const id of checkedIds) {
        if (typeof id === 'string' && id.trim()) {
          keys.add(`writing:paraphrase:${id.trim()}`);
        }
      }
    }
  }

  const writingQuizzes = safeJson('ctd2_writing_quizzes_v1');
  if (writingQuizzes && typeof writingQuizzes === 'object') {
    for (const [qId, att] of Object.entries(writingQuizzes as Record<string, unknown>)) {
      if (
        att &&
        typeof att === 'object' &&
        (att as { graded?: unknown }).graded === true &&
        (att as { isCorrect?: unknown }).isCorrect === true &&
        qId.trim()
      ) {
        keys.add(`writing:quiz:${qId.trim()}`);
      }
    }
  }

  return Array.from(keys);
}

function loadInitialState(): PersistedState {
  const today = getLocalDateString();
  const fallback: PersistedState = {
    xp: 0,
    streak: 1,
    lastActiveDate: today,
    claimedXpIds: [],
    completedNodes: [],
    openedChests: [],
    savedWords: [],
    mistakes: [],
    mockHistory: [],
    geminiApiKey: '',
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...fallback,
        claimedXpIds: collectLegacyClaimedXpIds([], []),
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;

    const lastDate = typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : '';
    let streak = typeof parsed.streak === 'number' && parsed.streak > 0 ? parsed.streak : 1;

    if (lastDate === today) {
      streak = Math.max(1, streak);
    } else if (lastDate === getYesterdayString()) {
      streak = streak + 1;
    } else {
      streak = 1;
    }

    const completedNodes = Array.isArray(parsed.completedNodes) ? parsed.completedNodes : [];
    const openedChests = Array.isArray(parsed.openedChests) ? parsed.openedChests : [];
    const storedClaimed = sanitizeClaimedIds(parsed.claimedXpIds);
    const legacyClaimed = collectLegacyClaimedXpIds(completedNodes, openedChests);
    const claimedXpIds = Array.from(new Set([...storedClaimed, ...legacyClaimed]));

    return {
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      streak,
      lastActiveDate: today,
      claimedXpIds,
      completedNodes,
      openedChests,
      savedWords: Array.isArray(parsed.savedWords) ? parsed.savedWords : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
      geminiApiKey: typeof parsed.geminiApiKey === 'string' ? parsed.geminiApiKey : '',
    };
  } catch {
    return fallback;
  }
}

const AppContext = createContext<AppContextValue | undefined>(undefined);
const AiTutorBridgeContext = createContext<AiTutorBridgeValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [mascotMessage, setMascotMessage] = useState<string>(DEFAULT_MASCOT_MESSAGES.idle);
  const [mascotEventSeq, setMascotEventSeq] = useState(0);
  const [isTutorOpen, setIsTutorOpen] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<AiTutorRequest | null>(null);
  const moodTimerRef = useRef<number | null>(null);

  // Synchronous refs guard against React StrictMode double-invocations & rapid clicks
  const xpRef = useRef<number>(state.xp);
  xpRef.current = state.xp;
  const claimedXpSetRef = useRef<Set<string>>(new Set(state.claimedXpIds));
  const completedNodesRef = useRef<Set<string>>(new Set(state.completedNodes));
  const openedChestsRef = useRef<Set<string>>(new Set(state.openedChests));
  const mistakesRef = useRef<MistakeItem[]>(state.mistakes);
  mistakesRef.current = state.mistakes;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setMascot = useCallback((mood: MascotMood, message?: string) => {
    setMascotMood(mood);
    setMascotMessage(message?.trim() || DEFAULT_MASCOT_MESSAGES[mood]);
    setMascotEventSeq((n) => n + 1);
    if (moodTimerRef.current) {
      window.clearTimeout(moodTimerRef.current);
    }
    if (mood !== 'idle') {
      moodTimerRef.current = window.setTimeout(() => {
        setMascotMood('idle');
      }, 3000);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (moodTimerRef.current) {
        window.clearTimeout(moodTimerRef.current);
      }
    };
  }, []);

  const hasClaimedXp = useCallback((xpKey: string): boolean => {
    const cleanKey = xpKey.trim();
    if (!cleanKey) return false;
    return claimedXpSetRef.current.has(cleanKey);
  }, []);

  const claimXpItems = useCallback(
    (items: XpClaimItem[], reason?: string, options?: XpAwardOptions): number => {
      const newlyClaimedKeys: string[] = [];
      const seenInBatch = new Set<string>();
      let earnedTotal = 0;

      for (const item of items) {
        const cleanKey = item.xpKey?.trim();
        if (!cleanKey || seenInBatch.has(cleanKey)) continue;
        if (!Number.isFinite(item.amount) || item.amount <= 0) continue;
        seenInBatch.add(cleanKey);
        if (claimedXpSetRef.current.has(cleanKey)) continue;
        claimedXpSetRef.current.add(cleanKey);
        newlyClaimedKeys.push(cleanKey);
        earnedTotal += Math.round(item.amount);
      }

      if (newlyClaimedKeys.length === 0 || earnedTotal <= 0) {
        if (!options?.silent && !options?.silentDuplicate && items.length > 0) {
          setMascot('cheer', reason ? `Ôn lại • +0 XP • ${reason}` : 'Ôn lại • +0 XP');
        }
        return 0;
      }

      const prevXp = xpRef.current;
      const nextXp = prevXp + earnedTotal;
      const rankedUp = getRankByXp(nextXp).id !== getRankByXp(prevXp).id;
      xpRef.current = nextXp;

      setState((prev) => {
        const mergedKeys = Array.from(new Set([...prev.claimedXpIds, ...newlyClaimedKeys]));
        return {
          ...prev,
          xp: prev.xp + earnedTotal,
          claimedXpIds: mergedKeys,
          lastActiveDate: getLocalDateString(),
        };
      });

      if (!options?.silent) {
        setMascot(
          'cheer',
          reason ? `+${earnedTotal} XP • ${reason}` : `+${earnedTotal} XP thưởng nóng!`
        );
      }
      if (rankedUp) {
        soundEngine.playGlory();
      } else {
        soundEngine.playCorrect(1);
      }
      return earnedTotal;
    },
    [setMascot]
  );

  const addXp = useCallback(
    (amount: number, reason?: string, xpKey?: string, options?: XpAwardOptions): boolean => {
      if (!Number.isFinite(amount) || amount <= 0) return false;
      const rounded = Math.round(amount);
      const cleanKey = xpKey?.trim();

      if (cleanKey) {
        if (claimedXpSetRef.current.has(cleanKey)) {
          if (!options?.silent && !options?.silentDuplicate) {
            setMascot('cheer', reason ? `Ôn lại • +0 XP • ${reason}` : 'Ôn lại • +0 XP');
          }
          return false;
        }
        claimedXpSetRef.current.add(cleanKey);
      }

      const prevXp = xpRef.current;
      const nextXp = prevXp + rounded;
      const rankedUp = getRankByXp(nextXp).id !== getRankByXp(prevXp).id;
      xpRef.current = nextXp;

      setState((prev) => {
        if (cleanKey && prev.claimedXpIds.includes(cleanKey)) {
          return prev;
        }
        return {
          ...prev,
          xp: prev.xp + rounded,
          claimedXpIds: cleanKey ? [...prev.claimedXpIds, cleanKey] : prev.claimedXpIds,
          lastActiveDate: getLocalDateString(),
        };
      });

      if (!options?.silent) {
        setMascot('cheer', reason ? `+${rounded} XP • ${reason}` : `+${rounded} XP thưởng nóng!`);
      }
      const isDuelReason = Boolean(reason && /đấu trường|duel/i.test(reason));
      if (rankedUp) {
        soundEngine.playGlory();
      } else if (!isDuelReason) {
        soundEngine.playCorrect(1);
      }
      return true;
    },
    [setMascot]
  );

  const completeNode = useCallback(
    (nodeId: string, xpReward = 50) => {
      if (!nodeId) return;
      const cleanNodeId = nodeId.trim();
      if (!cleanNodeId || completedNodesRef.current.has(cleanNodeId)) return;

      completedNodesRef.current.add(cleanNodeId);
      const xpKey = `node:${cleanNodeId}`;
      const canAwardXp = xpReward > 0 && !claimedXpSetRef.current.has(xpKey);
      const roundedReward = canAwardXp ? Math.max(0, Math.round(xpReward)) : 0;
      if (canAwardXp) {
        claimedXpSetRef.current.add(xpKey);
        xpRef.current += roundedReward;
      }

      setState((prev) => {
        if (prev.completedNodes.includes(cleanNodeId)) {
          return prev;
        }
        const nextClaimed =
          roundedReward > 0 && !prev.claimedXpIds.includes(xpKey)
            ? [...prev.claimedXpIds, xpKey]
            : prev.claimedXpIds;
        return {
          ...prev,
          completedNodes: [...prev.completedNodes, cleanNodeId],
          claimedXpIds: nextClaimed,
          xp: prev.xp + roundedReward,
          lastActiveDate: getLocalDateString(),
        };
      });

      soundEngine.playGlory();
      setMascot(
        'celebrate',
        roundedReward > 0
          ? `Hoàn thành mốc học tập! +${roundedReward} XP`
          : 'Hoàn thành mốc học tập! Ôn lại • +0 XP'
      );
      try {
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.7 },
          colors: ['#10B981', '#FB923C', '#F59E0B', '#22C55E'],
        });
      } catch {
        // Ignore confetti errors
      }
    },
    [setMascot]
  );

  const openChest = useCallback(
    (chestId: string, xpReward = 100) => {
      if (!chestId) return;
      const cleanChestId = chestId.trim();
      if (!cleanChestId || openedChestsRef.current.has(cleanChestId)) return;

      openedChestsRef.current.add(cleanChestId);
      const xpKey = `chest:${cleanChestId}`;
      const canAwardXp = xpReward > 0 && !claimedXpSetRef.current.has(xpKey);
      const roundedReward = canAwardXp ? Math.max(0, Math.round(xpReward)) : 0;
      if (canAwardXp) {
        claimedXpSetRef.current.add(xpKey);
        xpRef.current += roundedReward;
      }

      setState((prev) => {
        if (prev.openedChests.includes(cleanChestId)) return prev;
        const nextClaimed =
          roundedReward > 0 && !prev.claimedXpIds.includes(xpKey)
            ? [...prev.claimedXpIds, xpKey]
            : prev.claimedXpIds;
        return {
          ...prev,
          openedChests: [...prev.openedChests, cleanChestId],
          claimedXpIds: nextClaimed,
          xp: prev.xp + roundedReward,
          lastActiveDate: getLocalDateString(),
        };
      });

      soundEngine.playGlory();
      setMascot(
        'party',
        roundedReward > 0
          ? `Mở rương kho báu! +${roundedReward} XP!`
          : 'Đã mở rương kho báu • +0 XP'
      );
      try {
        confetti({
          particleCount: 95,
          spread: 85,
          origin: { y: 0.6 },
          colors: ['#FB923C', '#10B981', '#F59E0B', '#F43F5E', '#0EA5E9'],
        });
      } catch {
        // Ignore confetti errors
      }
    },
    [setMascot]
  );

  const saveWord = useCallback(
    (wordInput: Omit<SavedWord, 'id' | 'addedAt'>) => {
      const cleanWord = wordInput.word.trim();
      if (!cleanWord) return;
      setState((prev) => {
        const lower = cleanWord.toLowerCase();
        const existingIdx = prev.savedWords.findIndex((w) => w.word.trim().toLowerCase() === lower);
        if (existingIdx >= 0) {
          const updated = [...prev.savedWords];
          updated[existingIdx] = {
            ...updated[existingIdx],
            ...wordInput,
            word: cleanWord,
          };
          return { ...prev, savedWords: updated };
        }
        const nextWord: SavedWord = {
          ...wordInput,
          word: cleanWord,
          id: makeId('word'),
          addedAt: Date.now(),
        };
        return {
          ...prev,
          savedWords: [nextWord, ...prev.savedWords],
        };
      });
      setMascot('cheer', `Đã lưu "${cleanWord}" vào Từ vựng của tôi!`);
    },
    [setMascot]
  );

  const removeSavedWord = useCallback((wordOrId: string) => {
    const target = wordOrId.trim().toLowerCase();
    setState((prev) => ({
      ...prev,
      savedWords: prev.savedWords.filter(
        (w) => w.id !== wordOrId && w.word.trim().toLowerCase() !== target
      ),
    }));
  }, []);

  const recordMistake = useCallback((mistakeInput: Omit<MistakeItem, 'id' | 'timestamp'>) => {
    soundEngine.playWrong();
    setState((prev) => {
      const existingIdx = prev.mistakes.findIndex(
        (m) =>
          !m.resolved &&
          m.stage === mistakeInput.stage &&
          m.prompt.trim() === mistakeInput.prompt.trim()
      );
      if (existingIdx >= 0) {
        const updated = [...prev.mistakes];
        updated[existingIdx] = {
          ...updated[existingIdx],
          ...mistakeInput,
          timestamp: Date.now(),
          resolved: false,
        };
        return { ...prev, mistakes: updated };
      }
      const nextItem: MistakeItem = {
        ...mistakeInput,
        id: makeId('mistake'),
        timestamp: Date.now(),
        resolved: mistakeInput.resolved ?? false,
      };
      return {
        ...prev,
        mistakes: [nextItem, ...prev.mistakes],
      };
    });
  }, []);

  const resolveMistake = useCallback(
    (id: string): boolean => {
      const target = mistakesRef.current.find((m) => m.id === id);
      if (!target || target.resolved) return false;

      const xpKey = makeMistakeXpKey(target);
      const awardXp = !claimedXpSetRef.current.has(xpKey);
      if (awardXp) {
        claimedXpSetRef.current.add(xpKey);
        xpRef.current += 15;
      }

      setState((prev) => {
        const idx = prev.mistakes.findIndex((m) => m.id === id);
        if (idx < 0 || prev.mistakes[idx].resolved) return prev;
        const next = [...prev.mistakes];
        next[idx] = { ...next[idx], resolved: true };
        const nextClaimed =
          awardXp && !prev.claimedXpIds.includes(xpKey)
            ? [...prev.claimedXpIds, xpKey]
            : prev.claimedXpIds;
        return {
          ...prev,
          mistakes: next,
          claimedXpIds: nextClaimed,
          xp: awardXp ? prev.xp + 15 : prev.xp,
          lastActiveDate: getLocalDateString(),
        };
      });

      if (awardXp) {
        setMascot('celebrate', 'Đã sửa xong 1 lỗi sai! +15 XP');
      } else {
        setMascot('cheer', 'Đã sửa xong lỗi sai • Ôn lại • +0 XP');
      }
      return awardXp;
    },
    [setMascot]
  );

  const recordMockAttempt = useCallback(
    (attemptInput: Omit<MockExamAttempt, 'id' | 'date'>) => {
      const nextAttempt: MockExamAttempt = {
        ...attemptInput,
        id: makeId('mock'),
        date: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        mockHistory: [nextAttempt, ...prev.mockHistory],
        lastActiveDate: getLocalDateString(),
      }));
      setMascot(
        attemptInput.totalScore100 >= 80 ? 'party' : 'cheer',
        `Đã lưu kết quả thi thử: ${attemptInput.totalScore100}/100 điểm!`
      );
    },
    [setMascot]
  );

  const setGeminiApiKey = useCallback((key: string) => {
    setState((prev) => ({
      ...prev,
      geminiApiKey: key.trim(),
    }));
  }, []);

  const openAiTutorWithPrompt = useCallback((prompt: string, contextText?: string) => {
    setIsTutorOpen(true);
    setPendingRequest({
      id: Date.now(),
      prompt,
      contextText,
    });
  }, []);

  const clearPendingRequest = useCallback(() => {
    setPendingRequest(null);
  }, []);

  const hydrateProgress = useCallback(
    (cloudXp: number, cloudStreak: number, cloudClaimedXpIds?: string[]) => {
      const sanitizedCloudIds = sanitizeClaimedIds(cloudClaimedXpIds);
      const addedKeys: string[] = [];
      for (const k of sanitizedCloudIds) {
        if (!claimedXpSetRef.current.has(k)) {
          claimedXpSetRef.current.add(k);
          addedKeys.push(k);
        }
      }

      setState((prev) => {
        const nextXp = Number.isFinite(cloudXp) ? Math.max(prev.xp, Math.round(cloudXp)) : prev.xp;
        const nextStreak = Number.isFinite(cloudStreak)
          ? Math.max(prev.streak, Math.round(cloudStreak))
          : prev.streak;
        const hasNewIds =
          addedKeys.length > 0 && addedKeys.some((k) => !prev.claimedXpIds.includes(k));
        if (nextXp === prev.xp && nextStreak === prev.streak && !hasNewIds) return prev;
        xpRef.current = nextXp;
        return {
          ...prev,
          xp: nextXp,
          streak: nextStreak,
          claimedXpIds: hasNewIds
            ? Array.from(new Set([...prev.claimedXpIds, ...sanitizedCloudIds]))
            : prev.claimedXpIds,
        };
      });
    },
    []
  );

  const contextValue = useMemo<AppContextValue>(
    () => ({
      xp: state.xp,
      streak: state.streak,
      claimedXpIds: state.claimedXpIds,
      completedNodes: state.completedNodes,
      openedChests: state.openedChests,
      savedWords: state.savedWords,
      mistakes: state.mistakes,
      mockHistory: state.mockHistory,
      geminiApiKey: state.geminiApiKey,
      mascotMood,
      mascotMessage,
      hasClaimedXp,
      addXp,
      claimXpItems,
      completeNode,
      openChest,
      saveWord,
      removeSavedWord,
      recordMistake,
      resolveMistake,
      recordMockAttempt,
      setGeminiApiKey,
      setMascot,
      openAiTutorWithPrompt,
    }),
    [
      state,
      mascotMood,
      mascotMessage,
      hasClaimedXp,
      addXp,
      claimXpItems,
      completeNode,
      openChest,
      saveWord,
      removeSavedWord,
      recordMistake,
      resolveMistake,
      recordMockAttempt,
      setGeminiApiKey,
      setMascot,
      openAiTutorWithPrompt,
    ]
  );

  const bridgeValue = useMemo<AiTutorBridgeValue>(
    () => ({
      isOpen: isTutorOpen,
      setIsOpen: setIsTutorOpen,
      pendingRequest,
      clearPendingRequest,
      mascotEventSeq,
      hydrateProgress,
    }),
    [isTutorOpen, pendingRequest, clearPendingRequest, mascotEventSeq, hydrateProgress]
  );

  return (
    <AppContext.Provider value={contextValue}>
      <AiTutorBridgeContext.Provider value={bridgeValue}>{children}</AiTutorBridgeContext.Provider>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}

export function useAiTutorBridge(): AiTutorBridgeValue {
  const ctx = useContext(AiTutorBridgeContext);
  if (!ctx) {
    throw new Error('useAiTutorBridge must be used within an AppProvider');
  }
  return ctx;
}
