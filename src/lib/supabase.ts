import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface UserProfile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  total_xp: number;
  weekly_xp: number;
  streak: number;
  best_duel_score: number;
  claimed_xp_ids?: string[] | null;
  updated_at?: string;
}

export interface UserAccessLog {
  user_id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  visit_count: number;
  last_seen_at: string;
  created_at?: string;
}

export const ADMIN_ACCESS_EMAIL = 'vothanhvien1207@gmail.com';

export function isAccessAdmin(email?: string | null): boolean {
  return (email ?? '').trim().toLowerCase() === ADMIN_ACCESS_EMAIL;
}

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

export const isSupabaseConfigured: boolean = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
