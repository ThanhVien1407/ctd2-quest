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
} from '../types/app';

const STORAGE_KEY = 'ctd2_progress_v1';

interface PersistedState {
  xp: number;
  streak: number;
  lastActiveDate: string;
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
  hydrateProgress: (cloudXp: number, cloudStreak: number) => void;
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

function loadInitialState(): PersistedState {
  const today = getLocalDateString();
  const fallback: PersistedState = {
    xp: 0,
    streak: 1,
    lastActiveDate: today,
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
    if (!raw) return fallback;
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

    return {
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      streak,
      lastActiveDate: today,
      completedNodes: Array.isArray(parsed.completedNodes) ? parsed.completedNodes : [],
      openedChests: Array.isArray(parsed.openedChests) ? parsed.openedChests : [],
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

  const addXp = useCallback(
    (amount: number, reason?: string) => {
      if (!Number.isFinite(amount) || amount <= 0) return;
      const rounded = Math.round(amount);
      let rankedUp = false;
      setState((prev) => {
        const nextXp = prev.xp + rounded;
        if (getRankByXp(nextXp).id !== getRankByXp(prev.xp).id) {
          rankedUp = true;
        }
        return {
          ...prev,
          xp: nextXp,
          lastActiveDate: getLocalDateString(),
        };
      });
      setMascot('cheer', reason ? `+${rounded} XP • ${reason}` : `+${rounded} XP thưởng nóng!`);
      const isDuelReason = Boolean(reason && /đấu trường|duel/i.test(reason));
      if (rankedUp) {
        soundEngine.playGlory();
      } else if (!isDuelReason) {
        soundEngine.playCorrect(1);
      }
    },
    [setMascot]
  );

  const completeNode = useCallback(
    (nodeId: string, xpReward = 50) => {
      if (!nodeId) return;
      let newlyCompleted = false;
      setState((prev) => {
        if (prev.completedNodes.includes(nodeId)) {
          return prev;
        }
        newlyCompleted = true;
        return {
          ...prev,
          completedNodes: [...prev.completedNodes, nodeId],
          xp: prev.xp + Math.max(0, Math.round(xpReward)),
          lastActiveDate: getLocalDateString(),
        };
      });

      if (newlyCompleted) {
        soundEngine.playGlory();
        setMascot('celebrate', `Hoàn thành mốc học tập! +${Math.round(xpReward)} XP`);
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
      }
    },
    [setMascot]
  );

  const openChest = useCallback(
    (chestId: string, xpReward = 100) => {
      if (!chestId) return;
      let openedNow = false;
      setState((prev) => {
        if (prev.openedChests.includes(chestId)) return prev;
        openedNow = true;
        return {
          ...prev,
          openedChests: [...prev.openedChests, chestId],
          xp: prev.xp + Math.max(0, Math.round(xpReward)),
          lastActiveDate: getLocalDateString(),
        };
      });

      if (openedNow) {
        soundEngine.playGlory();
        setMascot('party', `Mở rương kho báu! +${Math.round(xpReward)} XP!`);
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
    (id: string) => {
      let resolvedNow = false;
      setState((prev) => {
        const idx = prev.mistakes.findIndex((m) => m.id === id);
        if (idx < 0 || prev.mistakes[idx].resolved) return prev;
        resolvedNow = true;
        const next = [...prev.mistakes];
        next[idx] = { ...next[idx], resolved: true };
        return {
          ...prev,
          mistakes: next,
          xp: prev.xp + 15,
        };
      });
      if (resolvedNow) {
        setMascot('celebrate', 'Đã sửa xong 1 lỗi sai! +15 XP');
      }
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

  const hydrateProgress = useCallback((cloudXp: number, cloudStreak: number) => {
    setState((prev) => {
      const nextXp = Number.isFinite(cloudXp) ? Math.max(prev.xp, Math.round(cloudXp)) : prev.xp;
      const nextStreak = Number.isFinite(cloudStreak)
        ? Math.max(prev.streak, Math.round(cloudStreak))
        : prev.streak;
      if (nextXp === prev.xp && nextStreak === prev.streak) return prev;
      return {
        ...prev,
        xp: nextXp,
        streak: nextStreak,
      };
    });
  }, []);

  const contextValue = useMemo<AppContextValue>(
    () => ({
      xp: state.xp,
      streak: state.streak,
      completedNodes: state.completedNodes,
      openedChests: state.openedChests,
      savedWords: state.savedWords,
      mistakes: state.mistakes,
      mockHistory: state.mockHistory,
      geminiApiKey: state.geminiApiKey,
      mascotMood,
      mascotMessage,
      addXp,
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
      addXp,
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
