import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cloud, Flame, Swords, Trophy, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabase';
import { LeafyMascot as FoxyMascot } from '../mascot/LeafyMascot';

const BENEFITS = [
  {
    icon: Cloud,
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
    title: 'Đồng bộ XP & Streak đa thiết bị',
    desc: 'Học trên laptop hay điện thoại đều giữ trọn tiến trình và chuỗi ngày.',
  },
  {
    icon: Trophy,
    color: 'text-[#EA580C] bg-[#FFF7ED] border-[#FED7AA]',
    title: 'Ghi danh Bảng xếp hạng UEH',
    desc: 'Đua Top Tuần, Top Tổng XP và mở khóa danh hiệu từ Tân binh đến Huyền thoại CTD2.',
  },
  {
    icon: Swords,
    color: 'text-rose-600 bg-rose-50 border-rose-200',
    title: 'Lưu kỷ lục Đấu trường PvP',
    desc: 'So tài 1v1 trực tiếp với bạn bè và lưu điểm cao nhất lên bảng vàng.',
  },
];

export function LoginModal() {
  const { isLoginModalOpen, closeLoginModal, signInWithGoogle } = useAuth();

  useEffect(() => {
    if (!isLoginModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLoginModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLoginModalOpen, closeLoginModal]);

  return (
    <AnimatePresence>
      {isLoginModalOpen && (
        <motion.div
          data-ignore-shortcuts="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeLoginModal}
          className="fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl border-2 border-[#FED7AA] overflow-hidden"
          >
            {/* Header Banner */}
            <div className="relative bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-600 px-6 pt-6 pb-5 text-white text-center">
              <button
                type="button"
                onClick={closeLoginModal}
                aria-label="Đóng cửa sổ đăng nhập"
                className="absolute top-3.5 right-3.5 rounded-xl bg-white/15 hover:bg-white/25 p-1.5 text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="mx-auto w-20 h-20 rounded-2xl bg-[#FFF7ED] border-2 border-[#FED7AA] shadow-lg flex items-center justify-center mb-3">
                <FoxyMascot mood="cheer" size={68} showAura={false} />
              </div>

              <div className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-bold mb-1.5">
                <Flame className="w-3.5 h-3.5 text-[#FDBA74] fill-[#FDBA74]" />
                <span>CTD2 Quest Cloud Account</span>
              </div>

              <h2 className="text-xl font-extrabold tracking-tight">
                Đăng nhập cùng Cáo nhỏ Foxy
              </h2>
              <p className="text-xs text-emerald-50 mt-1">
                Lưu tiến trình ôn thi UEH an toàn & sẵn sàng đua top cùng bạn bè!
              </p>
            </div>

            {/* Body: Benefits + Google CTA */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="space-y-2.5">
                {BENEFITS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-2xl bg-slate-50/80 border border-slate-100 p-3"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${item.color}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-800">{item.title}</div>
                        <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!isSupabaseConfigured && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] font-semibold text-amber-800">
                  Môi trường hiện tại chưa cấu hình khóa Supabase. Bạn vẫn có thể học & đấu Bot AI
                  không giới hạn ở chế độ khách!
                </div>
              )}

              {/* Official Google Sign-In Button */}
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="w-full flex items-center justify-center gap-3 rounded-2xl bg-white hover:bg-[#FFF7ED] border-2 border-slate-200 hover:border-[#FB923C] px-4 py-3 text-sm font-extrabold text-slate-800 shadow-sm hover:shadow transition-all cursor-pointer"
              >
                {/* Official 4-color Google G SVG */}
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
                <span>Đăng nhập bằng Google</span>
              </button>

              <button
                type="button"
                onClick={closeLoginModal}
                className="w-full rounded-xl py-2 text-xs font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Tiếp tục học không cần đăng nhập
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
