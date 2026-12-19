import { useEffect, useMemo, useRef, useState } from 'react';
import type { RealtimeChannel, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export const ACCESS_PRESENCE_CHANNEL = 'ctd2-online-users';
const ACCESS_SESSION_PREFIX = 'ctd2_access_session_';
const HEARTBEAT_INTERVAL_MS = 60_000;
const VISIBILITY_HEARTBEAT_MIN_GAP_MS = 15_000;

export interface OnlineUserPresence {
  user_id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  online_at: string;
}

function getSessionKey(userId: string): string {
  return `${ACCESS_SESSION_PREFIX}${userId}`;
}

export function clearAccessSession(userId?: string | null): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    window.sessionStorage.removeItem(getSessionKey(userId));
  } catch {
    // Ignore storage errors
  }
}

function extractIdentity(user: User): {
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
} {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const email = (user.email ?? '').trim();
  const fullName =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    (email ? email.split('@')[0] : null);
  const avatarUrl =
    (typeof meta.avatar_url === 'string' && meta.avatar_url.trim()) ||
    (typeof meta.picture === 'string' && meta.picture.trim()) ||
    null;

  return { email, fullName, avatarUrl };
}

function extractPresenceList(channel: RealtimeChannel): OnlineUserPresence[] {
  const state = channel.presenceState<Record<string, unknown>>();
  const byUserId = new Map<string, OnlineUserPresence>();

  for (const [key, metas] of Object.entries(state)) {
    if (!Array.isArray(metas) || metas.length === 0) continue;
    const latest = metas[metas.length - 1] ?? {};
    const userId = typeof latest.user_id === 'string' && latest.user_id ? latest.user_id : key;
    if (!userId) continue;

    const entry: OnlineUserPresence = {
      user_id: userId,
      email: typeof latest.email === 'string' ? latest.email : '',
      full_name: typeof latest.full_name === 'string' ? latest.full_name : null,
      avatar_url: typeof latest.avatar_url === 'string' ? latest.avatar_url : null,
      online_at:
        typeof latest.online_at === 'string' ? latest.online_at : new Date().toISOString(),
    };

    const existing = byUserId.get(userId);
    if (!existing || new Date(entry.online_at).getTime() >= new Date(existing.online_at).getTime()) {
      byUserId.set(userId, entry);
    }
  }

  return Array.from(byUserId.values());
}

export function useAccessTracker(user: User | null): {
  onlineUsers: OnlineUserPresence[];
  onlineUserIds: string[];
  presenceReady: boolean;
} {
  const [onlineUsers, setOnlineUsers] = useState<OnlineUserPresence[]>([]);
  const [presenceReady, setPresenceReady] = useState(false);
  const loggingUserIdRef = useRef<string | null>(null);
  const lastHeartbeatRef = useRef<number>(0);

  useEffect(() => {
    if (!supabase || !user) {
      loggingUserIdRef.current = null;
      setOnlineUsers([]);
      setPresenceReady(false);
      return;
    }

    const client = supabase;
    const userId = user.id;
    const { email, fullName, avatarUrl } = extractIdentity(user);
    let active = true;

    const sendHeartbeat = async () => {
      const now = Date.now();
      lastHeartbeatRef.current = now;
      try {
        const { error } = await client
          .from('user_access_logs')
          .update({
            email,
            full_name: fullName,
            avatar_url: avatarUrl,
            last_seen_at: new Date(now).toISOString(),
          })
          .eq('user_id', userId);

        if (error) {
          console.warn('[AccessTracker] heartbeat error:', error.message);
        }
      } catch (err) {
        console.warn('[AccessTracker] heartbeat failed:', err);
      }
    };

    const recordAccess = async () => {
      if (loggingUserIdRef.current === userId) return;
      loggingUserIdRef.current = userId;

      const sessionKey = getSessionKey(userId);
      let isNewSession = true;
      try {
        isNewSession = window.sessionStorage.getItem(sessionKey) !== '1';
      } catch {
        isNewSession = false;
      }

      const nowIso = new Date().toISOString();
      lastHeartbeatRef.current = Date.now();

      try {
        if (isNewSession) {
          // Fetch current visit_count so a new session increments it accurately
          const { data: existing, error: fetchErr } = await client
            .from('user_access_logs')
            .select('visit_count')
            .eq('user_id', userId)
            .maybeSingle();

          if (fetchErr) {
            console.warn('[AccessTracker] fetch visit_count error:', fetchErr.message);
            return;
          }

          const currentCount =
            typeof existing?.visit_count === 'number' && Number.isFinite(existing.visit_count)
              ? existing.visit_count
              : 0;
          const nextVisitCount = Math.max(1, currentCount + 1);

          const { error: upsertErr } = await client.from('user_access_logs').upsert(
            {
              user_id: userId,
              email,
              full_name: fullName,
              avatar_url: avatarUrl,
              visit_count: nextVisitCount,
              last_seen_at: nowIso,
            },
            { onConflict: 'user_id' }
          );

          if (upsertErr) {
            console.warn('[AccessTracker] upsert access log error:', upsertErr.message);
            return;
          }

          try {
            window.sessionStorage.setItem(sessionKey, '1');
          } catch {
            // Ignore storage quota errors
          }
        } else {
          // Same tab session (e.g. F5 refresh): only refresh metadata + last_seen_at
          const { data: updatedRows, error: updateErr } = await client
            .from('user_access_logs')
            .update({
              email,
              full_name: fullName,
              avatar_url: avatarUrl,
              last_seen_at: nowIso,
            })
            .eq('user_id', userId)
            .select('user_id');

          if (updateErr) {
            console.warn('[AccessTracker] refresh last_seen_at error:', updateErr.message);
            return;
          }

          // Fallback if row didn't exist yet (e.g. table created after session started)
          if (!updatedRows || updatedRows.length === 0) {
            const { error: upsertErr } = await client.from('user_access_logs').upsert(
              {
                user_id: userId,
                email,
                full_name: fullName,
                avatar_url: avatarUrl,
                visit_count: 1,
                last_seen_at: nowIso,
              },
              { onConflict: 'user_id' }
            );
            if (upsertErr) {
              console.warn('[AccessTracker] fallback upsert error:', upsertErr.message);
            }
          }
        }
      } catch (err) {
        console.warn('[AccessTracker] recordAccess failed:', err);
      }
    };

    void recordAccess();

    // Heartbeat every 60s while user keeps the tab open
    const heartbeatTimer = window.setInterval(() => {
      if (!active) return;
      void sendHeartbeat();
    }, HEARTBEAT_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (!active || document.visibilityState !== 'visible') return;
      if (Date.now() - lastHeartbeatRef.current >= VISIBILITY_HEARTBEAT_MIN_GAP_MS) {
        void sendHeartbeat();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Join Supabase Realtime Presence channel to track live online users
    const channel = client.channel(ACCESS_PRESENCE_CHANNEL, {
      config: {
        presence: {
          key: userId,
        },
      },
    });

    const syncPresence = () => {
      if (!active) return;
      setOnlineUsers(extractPresenceList(channel));
    };

    channel
      .on('presence', { event: 'sync' }, syncPresence)
      .on('presence', { event: 'join' }, syncPresence)
      .on('presence', { event: 'leave' }, syncPresence)
      .subscribe(async (status) => {
        if (!active) return;
        if (status === 'SUBSCRIBED') {
          setPresenceReady(true);
          try {
            await channel.track({
              user_id: userId,
              email,
              full_name: fullName,
              avatar_url: avatarUrl,
              online_at: new Date().toISOString(),
            });
          } catch (err) {
            console.warn('[AccessTracker] presence track failed:', err);
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setPresenceReady(false);
        }
      });

    return () => {
      active = false;
      window.clearInterval(heartbeatTimer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      void channel.untrack();
      void client.removeChannel(channel);
    };
  }, [user]);

  const onlineUserIds = useMemo(() => onlineUsers.map((u) => u.user_id), [onlineUsers]);

  return { onlineUsers, onlineUserIds, presenceReady };
}
