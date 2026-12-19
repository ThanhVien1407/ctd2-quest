import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Loader2,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { LeafyMascot as FoxyMascot } from './mascot/LeafyMascot';

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    iconWrap: 'bg-[#00A884]/10 text-[#00A884] border-[#00A884]/20',
    title: 'Ôn thi 4 kỹ năng + Foxy AI Tutor',
    desc: 'Từ vựng, Nghe, Đọc, Viết & Thi thử sát đề UEH cùng gia sư AI giải thích tức thì.',
  },
  {
    icon: Swords,
    iconWrap: 'bg-rose-50 text-rose-500 border-rose-200/80',
    title: 'Đấu trường PvP 1v1',
    desc: 'Thách đấu bạn bè trực tiếp theo thời gian thực hoặc luyện tốc độ cùng Bot AI.',
  },
  {
    icon: Trophy,
    iconWrap: 'bg-amber-50 text-amber-600 border-amber-200/80',
    title: 'Lưu tiến độ & Leo top Bảng xếp hạng',
    desc: 'Đồng bộ XP, chuỗi Streak đa thiết bị và ghi danh bảng vàng CTD2 Quest.',
  },
];

function GoogleIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function LoginGate() {
  const { signInWithGoogle } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleGoogleSignIn = async () => {
    if (isSubmitting) return;
    setErrorMessage(null);

    if (!isSupabaseConfigured) {
      setErrorMessage(
        'Chưa cấu hình khóa Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Vui lòng kiểm tra biến môi trường trước khi đăng nhập.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await signInWithGoogle();
      // signInWithOAuth navigates away on success; clear spinner if navigation doesn't happen
      resetTimerRef.current = window.setTimeout(() => {
        setIsSubmitting(false);
        setErrorMessage(
          'Không thể mở trang đăng nhập Google. Vui lòng kiểm tra kết nối mạng hoặc thử lại.'
        );
      }, 6000);
    } catch (err) {
      setIsSubmitting(false);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Đã xảy ra lỗi khi kết nối đăng nhập Google. Vui lòng thử lại.'
      );
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-[#F0FDF9] via-[#FFFFFF] to-[#E6FAF5] text-slate-800 flex items-center justify-center p-4 sm:p-6 lg:p-10">
      {/* Subtle decorative ambient blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#00A884]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-teal-300/18 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 right-12 h-48 w-48 rounded-full bg-orange-200/25 blur-3xl hidden sm:block"
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-5xl rounded-[2rem] bg-white/92 backdrop-blur-md border border-emerald-100/90 shadow-[0_24px_60px_-20px_rgba(0,168,132,0.18)] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
      >
        {/* Left column: Brand pitch & 3 key highlights */}
        <section className="lg:col-span-7 p-6 sm:p-8 lg:p-11 flex flex-col justify-between bg-gradient-to-br from-[#F6FEFC] via-white to-[#ECFDF7] border-b lg:border-b-0 lg:border-r border-emerald-100/80">
          <div>
            {/* Logo */}
            <div className="inline-flex items-center gap-2.5">
              <div className="rounded-2xl bg-[#FFF7ED] p-1.5 border border-[#FED7AA] shadow-2xs">
                <FoxyMascot mood="idle" size={34} showAura={false} />
              </div>
              <div>
                <div className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 leading-none">
                  CTD2 <span className="text-[#00A884]">Quest</span>
                </div>
                <div className="text-[11px] font-bold text-[#EA580C] mt-0.5 tracking-wide">
                  UEH Academic English
                </div>
              </div>
            </div>

            {/* Headline */}
            <div className="mt-6 sm:mt-8">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#00A884]/10 border border-[#00A884]/20 px-3 py-1 text-[11px] font-bold text-[#008A6C]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00A884]" />
                <span>Nền tảng ôn thi CTD2 dành cho sinh viên UEH</span>
              </div>

              <h1 className="mt-3.5 text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold tracking-tight text-slate-900 leading-[1.2]">
                Chinh phục điểm A+ <span className="text-[#00A884]">CTD2 UEH</span> cùng cáo nhỏ Foxy
              </h1>
              <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
                Luyện tập chủ động, nắm chắc cấu trúc đề thi và bứt phá thứ hạng mỗi ngày trong một không gian học duy nhất.
              </p>
            </div>

            {/* 3 Highlights */}
            <ul className="mt-6 sm:mt-7 space-y-3">
              {HIGHLIGHTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.li
                    key={item.title}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + idx * 0.07, duration: 0.28 }}
                    className="flex items-start gap-3.5 rounded-2xl bg-white/90 border border-slate-100/90 p-3.5 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.06)]"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.iconWrap}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-extrabold text-slate-800 leading-snug">
                        {item.title}
                      </h2>
                      <p className="text-xs sm:text-[13px] text-slate-500 leading-snug mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Right column: Foxy mascot & mandatory Google login */}
        <section className="lg:col-span-5 p-6 sm:p-8 lg:p-10 bg-white flex flex-col items-center justify-center text-center">
          {/* Mascot Avatar */}
          <div className="relative flex items-center justify-center mb-4 sm:mb-5">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-[1.75rem] bg-gradient-to-br from-[#FFF7ED] via-[#FEF3E6] to-[#E6FAF5] border-2 border-[#FED7AA] shadow-lg shadow-orange-100/70 flex items-center justify-center">
              <FoxyMascot mood={isSubmitting ? 'think' : 'cheer'} size={96} showAura />
            </div>
            <span className="absolute -bottom-2.5 inline-flex items-center gap-1 rounded-full bg-[#00A884] px-3 py-0.5 text-[11px] font-extrabold text-white shadow-md shadow-[#00A884]/25">
              Foxy sẵn sàng!
            </span>
          </div>

          <h2 className="mt-3 text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
            Đăng nhập để bắt đầu
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-xs leading-relaxed">
            Sử dụng tài khoản Google của bạn để truy cập lộ trình ôn thi, Đấu trường PvP và lưu toàn bộ tiến độ học tập.
          </p>

          {(!isSupabaseConfigured || errorMessage) && (
            <div
              role="alert"
              className="mt-4 w-full rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-left flex items-start gap-2 text-xs font-semibold text-amber-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                {errorMessage ||
                  'Hệ thống chưa được cấu hình Supabase. Vui lòng thiết lập VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY để đăng nhập.'}
              </span>
            </div>
          )}

          {/* Primary Google Sign-In CTA */}
          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            disabled={isSubmitting}
            className="mt-6 w-full group relative inline-flex items-center justify-center gap-3 rounded-2xl bg-[#00A884] hover:bg-[#009474] active:bg-[#008266] disabled:opacity-80 disabled:cursor-wait px-5 py-3.5 text-sm sm:text-[15px] font-extrabold text-white shadow-lg shadow-[#00A884]/25 hover:shadow-xl hover:shadow-[#00A884]/30 transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#00A884]/35"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                <span>Đang chuyển hướng tới Google...</span>
              </>
            ) : (
              <>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
                  <GoogleIcon className="w-4 h-4" />
                </span>
                <span>Đăng nhập bằng Google</span>
              </>
            )}
          </button>

          <div className="mt-5 flex items-start justify-center gap-1.5 text-[11px] text-slate-400 leading-relaxed max-w-xs">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#00A884]" />
            <span>
              An toàn qua Google OAuth & Supabase. CTD2 Quest chỉ sử dụng tên và ảnh đại diện để đồng bộ hồ sơ học tập.
            </span>
          </div>
        </section>
      </motion.div>
    </div>
  );
}

export default LoginGate;
