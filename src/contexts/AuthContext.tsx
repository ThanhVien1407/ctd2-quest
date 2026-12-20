import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { useAiTutorBridge, useApp } from '../context/AppContext';
import { isSupabaseConfigured, supabase, type UserProfile } from '../lib/supabase';
import {
  clearAccessSession,
  useAccessTracker,
  type OnlineUserPresence,
} from '../hooks/useAccessTracker';

const BEST_DUEL_STORAGE_KEY = 'ctd2_best_duel_v1';
const USER_CLAIMED_XP_PREFIX = 'ctd2_claimed_xp_v1:';

function loadUserClaimedXpBackup(userId: string): string[] {
  if (typeof window === 'undefined' || !userId) return [];
  try {
    const raw = window.localStorage.getItem(`${USER_CLAIMED_XP_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string' && Boolean(id.trim()))
      : [];
  } catch {
    return [];
  }
}

function saveUserClaimedXpBackup(userId: string, ids: string[]): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    window.localStorage.setItem(`${USER_CLAIMED_XP_PREFIX}${userId}`, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}

function mergeUniqueIds(...lists: Array<string[] | null | undefined>): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const raw of list) {
      if (typeof raw !== 'string') continue;
      const trimmed = raw.trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        merged.push(trimmed);
      }
    }
  }
  return merged;
}

export interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  bestDuelScore: number;
  isLoginModalOpen: boolean;
  onlineUsers: OnlineUserPresence[];
  onlineUserIds: string[];
  presenceReady: boolean;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  syncProgressToCloud: (xp: number, streak: number, bestDuelScore?: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function loadLocalBestDuelScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(BEST_DUEL_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0;
  } catch {
    return 0;
  }
}

function saveLocalBestDuelScore(score: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BEST_DUEL_STORAGE_KEY, String(Math.max(0, Math.round(score))));
  } catch {
    // Ignore storage quota errors
  }
}

function extractUserIdentity(user: User): { fullName: string; avatarUrl: string | null } {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullNameRaw =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    (typeof user.email === 'string' && user.email.split('@')[0]) ||
    'Học viên UEH';
  const avatarRaw =
    (typeof meta.avatar_url === 'string' && meta.avatar_url.trim()) ||
    (typeof meta.picture === 'string' && meta.picture.trim()) ||
    null;
  return { fullName: fullNameRaw, avatarUrl: avatarRaw };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { xp, streak, claimedXpIds, setMascot } = useApp();
  const { hydrateProgress } = useAiTutorBridge();

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [bestDuelScore, setBestDuelScore] = useState<number>(() => loadLocalBestDuelScore());
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const { onlineUsers, onlineUserIds, presenceReady } = useAccessTracker(user);

  // Refs to keep latest local values and cloud sync watermark without double-counting weekly_xp
  const localXpRef = useRef(xp);
  localXpRef.current = xp;
  const localStreakRef = useRef(streak);
  localStreakRef.current = streak;
  const localClaimedXpIdsRef = useRef<string[]>(claimedXpIds);
  localClaimedXpIdsRef.current = claimedXpIds;
  const localBestDuelRef = useRef(bestDuelScore);
  localBestDuelRef.current = bestDuelScore;

  const activeUserRef = useRef<User | null>(null);
  const syncedUserIdRef = useRef<string | null>(null);
  const lastSyncedTotalXpRef = useRef<number>(0);
  const lastSyncedWeeklyXpRef = useRef<number>(0);
  const lastSyncedStreakRef = useRef<number>(1);
  const lastSyncedBestDuelRef = useRef<number>(0);
  const lastSyncedClaimedIdsRef = useRef<Set<string>>(new Set());
  const supportsClaimedXpColumnRef = useRef<boolean | null>(null);

  const openLoginModal = useCallback(() => {
    setIsLoginModalOpen(true);
  }, []);

  const closeLoginModal = useCallback(() => {
    setIsLoginModalOpen(false);
  }, []);

  const mergeAndHydrateOnSignIn = useCallback(
    async (signedInUser: User) => {
      if (!supabase) return;
      activeUserRef.current = signedInUser;

      const { fullName, avatarUrl } = extractUserIdentity(signedInUser);

      try {
        const { data: cloudRow, error: fetchErr } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url, total_xp, weekly_xp, streak, best_duel_score, updated_at')
          .eq('id', signedInUser.id)
          .maybeSingle();

        if (fetchErr) {
          console.warn('[AuthContext] profiles fetch error:', fetchErr.message);
        }

        const existing = cloudRow as UserProfile | null;
        const cloudTotalXp = existing?.total_xp ?? 0;
        const cloudWeeklyXp = existing?.weekly_xp ?? 0;
        const cloudStreak = existing?.streak ?? 1;
        const cloudBestDuel = existing?.best_duel_score ?? 0;

        const mergedTotalXp = Math.max(localXpRef.current, cloudTotalXp);
        const mergedStreak = Math.max(localStreakRef.current, cloudStreak);
        const mergedBestDuel = Math.max(localBestDuelRef.current, cloudBestDuel);

        // Optional best-effort read of claimed_xp_ids (does not break if column is not created yet)
        let cloudClaimedXpIds: string[] = [];
        try {
          const { data: claimedRow, error: claimedErr } = await supabase
            .from('profiles')
            .select('claimed_xp_ids')
            .eq('id', signedInUser.id)
            .maybeSingle();

          if (!claimedErr) {
            supportsClaimedXpColumnRef.current = true;
            const rawClaimed = (claimedRow as { claimed_xp_ids?: unknown } | null)?.claimed_xp_ids;
            if (Array.isArray(rawClaimed)) {
              cloudClaimedXpIds = rawClaimed.filter(
                (id): id is string => typeof id === 'string' && Boolean(id.trim())
              );
            }
          } else {
            supportsClaimedXpColumnRef.current = false;
          }
        } catch {
          supportsClaimedXpColumnRef.current = false;
        }

        const backupClaimedIds = loadUserClaimedXpBackup(signedInUser.id);
        const mergedClaimedIds = mergeUniqueIds(
          localClaimedXpIdsRef.current,
          backupClaimedIds,
          cloudClaimedXpIds
        );
        saveUserClaimedXpBackup(signedInUser.id, mergedClaimedIds);

        const xpDelta = Math.max(0, mergedTotalXp - cloudTotalXp);
        const mergedWeeklyXp = cloudWeeklyXp + xpDelta;

        // Hydrate local state upward if cloud has higher progress or additional claimed XP keys
        const hasNewClaimedForLocal = mergedClaimedIds.length > localClaimedXpIdsRef.current.length;
        if (
          mergedTotalXp > localXpRef.current ||
          mergedStreak > localStreakRef.current ||
          hasNewClaimedForLocal
        ) {
          hydrateProgress(mergedTotalXp, mergedStreak, mergedClaimedIds);
        }
        if (mergedBestDuel > localBestDuelRef.current) {
          localBestDuelRef.current = mergedBestDuel;
          setBestDuelScore(mergedBestDuel);
          saveLocalBestDuelScore(mergedBestDuel);
        }

        // Update sync watermarks BEFORE upsert so concurrent effects don't double-count weekly_xp
        syncedUserIdRef.current = signedInUser.id;
        lastSyncedTotalXpRef.current = mergedTotalXp;
        lastSyncedWeeklyXpRef.current = mergedWeeklyXp;
        lastSyncedStreakRef.current = mergedStreak;
        lastSyncedBestDuelRef.current = mergedBestDuel;
        lastSyncedClaimedIdsRef.current = new Set(cloudClaimedXpIds);

        const mergedProfile: UserProfile = {
          id: signedInUser.id,
          full_name: fullName || existing?.full_name || null,
          avatar_url: avatarUrl || existing?.avatar_url || null,
          total_xp: mergedTotalXp,
          weekly_xp: mergedWeeklyXp,
          streak: mergedStreak,
          best_duel_score: mergedBestDuel,
          updated_at: new Date().toISOString(),
        };

        setProfile({
          ...mergedProfile,
          claimed_xp_ids: mergedClaimedIds,
        });

        const { error: upsertErr } = await supabase
          .from('profiles')
          .upsert(mergedProfile, { onConflict: 'id' });

        if (upsertErr) {
          console.warn('[AuthContext] profiles upsert error:', upsertErr.message);
        } else if (
          supportsClaimedXpColumnRef.current === true &&
          mergedClaimedIds.some((id) => !lastSyncedClaimedIdsRef.current.has(id))
        ) {
          const { error: claimedUpsertErr } = await supabase
            .from('profiles')
            .update({ claimed_xp_ids: mergedClaimedIds })
            .eq('id', signedInUser.id);
          if (!claimedUpsertErr) {
            lastSyncedClaimedIdsRef.current = new Set(mergedClaimedIds);
          } else {
            supportsClaimedXpColumnRef.current = false;
          }
        }
      } catch (err) {
        console.warn('[AuthContext] cloud merge failed:', err);
      }
    },
    [hydrateProgress]
  );

  // Initialize Supabase session & listen to auth state changes
  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const sessionUser = data.session?.user ?? null;
        setUser(sessionUser);
        activeUserRef.current = sessionUser;
        if (sessionUser) {
          mergeAndHydrateOnSignIn(sessionUser).finally(() => {
            if (mounted) setLoading(false);
          });
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      activeUserRef.current = nextUser;

      if (nextUser) {
        setIsLoginModalOpen(false);
        if (syncedUserIdRef.current !== nextUser.id) {
          void mergeAndHydrateOnSignIn(nextUser);
        }
      } else {
        syncedUserIdRef.current = null;
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [mergeAndHydrateOnSignIn]);

  const syncProgressToCloud = useCallback(
    async (nextXp: number, nextStreak: number, duelScore?: number) => {
      const safeXp = Number.isFinite(nextXp) ? Math.max(0, Math.round(nextXp)) : localXpRef.current;
      const safeStreak = Number.isFinite(nextStreak)
        ? Math.max(1, Math.round(nextStreak))
        : localStreakRef.current;
      const candidateBestDuel =
        typeof duelScore === 'number' && Number.isFinite(duelScore)
          ? Math.max(localBestDuelRef.current, Math.round(duelScore))
          : localBestDuelRef.current;

      // Always persist personal best duel score locally (even for guests)
      if (candidateBestDuel > localBestDuelRef.current) {
        localBestDuelRef.current = candidateBestDuel;
        setBestDuelScore(candidateBestDuel);
        saveLocalBestDuelScore(candidateBestDuel);
      }

      const currentUser = activeUserRef.current;
      if (!supabase || !currentUser || syncedUserIdRef.current !== currentUser.id) {
        return;
      }

      const mergedClaimedIds = mergeUniqueIds(
        localClaimedXpIdsRef.current,
        Array.from(lastSyncedClaimedIdsRef.current)
      );
      saveUserClaimedXpBackup(currentUser.id, mergedClaimedIds);
      const hasNewClaimedKeys = mergedClaimedIds.some(
        (id) => !lastSyncedClaimedIdsRef.current.has(id)
      );

      const mergedTotalXp = Math.max(safeXp, lastSyncedTotalXpRef.current);
      const mergedStreak = Math.max(safeStreak, lastSyncedStreakRef.current);
      const mergedBestDuel = Math.max(candidateBestDuel, lastSyncedBestDuelRef.current);

      const coreChanged =
        mergedTotalXp !== lastSyncedTotalXpRef.current ||
        mergedStreak !== lastSyncedStreakRef.current ||
        mergedBestDuel !== lastSyncedBestDuelRef.current;

      // Nothing increased -> skip redundant core write (still sync claimed_xp_ids if supported)
      if (!coreChanged) {
        if (supportsClaimedXpColumnRef.current === true && hasNewClaimedKeys) {
          try {
            const { error: claimedErr } = await supabase
              .from('profiles')
              .update({ claimed_xp_ids: mergedClaimedIds })
              .eq('id', currentUser.id);
            if (!claimedErr) {
              lastSyncedClaimedIdsRef.current = new Set(mergedClaimedIds);
            } else {
              supportsClaimedXpColumnRef.current = false;
            }
          } catch {
            supportsClaimedXpColumnRef.current = false;
          }
        }
        return;
      }

      const xpDelta = Math.max(0, mergedTotalXp - lastSyncedTotalXpRef.current);
      const nextWeeklyXp = lastSyncedWeeklyXpRef.current + xpDelta;

      // Advance watermarks synchronously so subsequent ticks/effects cannot double-count xpDelta
      lastSyncedTotalXpRef.current = mergedTotalXp;
      lastSyncedWeeklyXpRef.current = nextWeeklyXp;
      lastSyncedStreakRef.current = mergedStreak;
      lastSyncedBestDuelRef.current = mergedBestDuel;

      const { fullName, avatarUrl } = extractUserIdentity(currentUser);
      const updatedProfile: UserProfile = {
        id: currentUser.id,
        full_name: fullName,
        avatar_url: avatarUrl,
        total_xp: mergedTotalXp,
        weekly_xp: nextWeeklyXp,
        streak: mergedStreak,
        best_duel_score: mergedBestDuel,
        updated_at: new Date().toISOString(),
      };

      setProfile({
        ...updatedProfile,
        claimed_xp_ids: mergedClaimedIds,
      });

      try {
        const { error } = await supabase
          .from('profiles')
          .upsert(updatedProfile, { onConflict: 'id' });
        if (error) {
          console.warn('[AuthContext] syncProgressToCloud upsert error:', error.message);
        } else if (supportsClaimedXpColumnRef.current === true && hasNewClaimedKeys) {
          const { error: claimedErr } = await supabase
            .from('profiles')
            .update({ claimed_xp_ids: mergedClaimedIds })
            .eq('id', currentUser.id);
          if (!claimedErr) {
            lastSyncedClaimedIdsRef.current = new Set(mergedClaimedIds);
          } else {
            supportsClaimedXpColumnRef.current = false;
          }
        }
      } catch (err) {
        console.warn('[AuthContext] syncProgressToCloud failed:', err);
      }
    },
    []
  );

  // Auto-sync whenever AppContext xp, streak, or claimedXpIds increases for a signed-in user
  useEffect(() => {
    if (!user || syncedUserIdRef.current !== user.id) return;
    const hasNewClaimed = claimedXpIds.some((id) => !lastSyncedClaimedIdsRef.current.has(id));
    if (
      xp > lastSyncedTotalXpRef.current ||
      streak > lastSyncedStreakRef.current ||
      hasNewClaimed
    ) {
      void syncProgressToCloud(xp, streak);
    }
  }, [user, xp, streak, claimedXpIds, syncProgressToCloud]);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) {
      setMascot(
        'encourage',
        'Chưa cấu hình Supabase (.env.local) — bạn vẫn có thể học & đấu Bot AI hoàn toàn bình thường!'
      );
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        setMascot('encourage', `Đăng nhập Google thất bại: ${error.message}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Lỗi kết nối Supabase Auth.';
      setMascot('encourage', msg);
    }
  }, [setMascot]);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const prevUserId = activeUserRef.current?.id;
    try {
      await supabase.auth.signOut();
      clearAccessSession(prevUserId);
      syncedUserIdRef.current = null;
      lastSyncedClaimedIdsRef.current = new Set();
      supportsClaimedXpColumnRef.current = null;
      activeUserRef.current = null;
      setUser(null);
      setProfile(null);
      setMascot('idle', 'Đã đăng xuất tài khoản. Tiến trình cục bộ của bạn vẫn được giữ an toàn!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Lỗi khi đăng xuất.';
      setMascot('encourage', msg);
    }
  }, [setMascot]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      bestDuelScore,
      isLoginModalOpen,
      onlineUsers,
      onlineUserIds,
      presenceReady,
      openLoginModal,
      closeLoginModal,
      signInWithGoogle,
      signOut,
      syncProgressToCloud,
    }),
    [
      user,
      profile,
      loading,
      bestDuelScore,
      isLoginModalOpen,
      onlineUsers,
      onlineUserIds,
      presenceReady,
      openLoginModal,
      closeLoginModal,
      signInWithGoogle,
      signOut,
      syncProgressToCloud,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
