import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bot,
  Check,
  Copy,
  Crown,
  Edit3,
  Flame,
  LogIn,
  Radio,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
  X,
  Zap,
} from 'lucide-react';
import { LeafyMascot } from '../../mascot/LeafyMascot';
import { getRankByXp } from '../../../utils/rankUtils';
import { soundEngine } from '../../../utils/soundEngine';
import { DUEL_BANK_STATS } from './duelQuestionBank';
import {
  BOT_TIERS,
  sanitizeRoomCode,
  type BotTierId,
  type DuelPlayerIdentity,
  type DuelRoomRole,
} from './duelTypes';

export interface ActiveRoomLobbyState {
  roomCode: string;
  role: DuelRoomRole;
  status: 'connecting' | 'waiting_guest' | 'waiting_host_sync' | 'ready' | 'error';
  host: DuelPlayerIdentity | null;
  guest: DuelPlayerIdentity | null;
  errorMessage?: string;
}

export interface DuelLobbyViewProps {
  isLoggedIn: boolean;
  playerIdentity: DuelPlayerIdentity;
  guestNickname: string;
  onChangeGuestNickname: (nextName: string) => void;
  totalXp: number;
  bestDuelScore: number;
  isSupabaseConfigured: boolean;
  selectedBotTier: BotTierId;
  onSelectBotTier: (tier: BotTierId) => void;
  onStartBotMatch: (tier: BotTierId) => void;
  roomState: ActiveRoomLobbyState | null;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onLeaveRoom: () => void;
  onHostStartMatch: () => void;
  onOpenLoginModal: () => void;
  onBackToRoadmap: () => void;
  onNavigateLeaderboard: () => void;
}

function PlayerAvatar({
  name,
  avatarUrl,
  sizeClass = 'w-11 h-11 text-sm',
  accentClass = 'from-emerald-500 to-teal-600',
}: {
  name: string;
  avatarUrl: string | null;
  sizeClass?: string;
  accentClass?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initial = (name.trim()[0] || 'U').toUpperCase();

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover ring-2 ring-white shadow-sm shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-gradient-to-br ${accentClass} text-white font-extrabold flex items-center justify-center ring-2 ring-white shadow-sm shrink-0 select-none`}
    >
      {initial}
    </div>
  );
}

export function DuelLobbyView({
  isLoggedIn,
  playerIdentity,
  guestNickname,
  onChangeGuestNickname,
  totalXp,
  bestDuelScore,
  isSupabaseConfigured,
  selectedBotTier,
  onSelectBotTier,
  onStartBotMatch,
  roomState,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
  onHostStartMatch,
  onOpenLoginModal,
  onBackToRoadmap,
  onNavigateLeaderboard,
}: DuelLobbyViewProps) {
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [joinInputError, setJoinInputError] = useState<string | null>(null);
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

  const rank = getRankByXp(totalXp);
  const activeBot = BOT_TIERS[selectedBotTier];

  const handleCopyRoomCode = async (code: string) => {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeRoomCode(joinCodeInput);
    if (cleaned.length !== 4) {
      soundEngine.playWrong();
      setJoinInputError('Vui lòng nhập đủ mã phòng gồm 4 ký tự (VD: K7M2).');
      return;
    }
    soundEngine.playClick();
    setJoinInputError(null);
    onJoinRoom(cleaned);
  };

  return (
    <div className="max-w-[1440px] w-[96%] mx-auto py-4 pb-20 space-y-4">
      {/* Top Stage Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 backdrop-blur-sm border border-emerald-200/80 rounded-2xl px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackToRoadmap();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Lộ trình</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#00A884] to-[#10B981] text-white flex items-center justify-center shadow-sm">
              <Swords className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base md:text-lg font-extrabold text-slate-800 tracking-tight">
                  Đấu Trường Tốc Độ CTD2
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-700 border border-orange-200">
                  <Zap className="w-3 h-3 fill-orange-500 text-orange-500" />
                  PencilTest PvP
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Kho đề trực chiến: {DUEL_BANK_STATS.vocabCount} thuật ngữ & {DUEL_BANK_STATS.lmsMcqCount} câu LMS UEH (Units 1–6)
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSound}
            data-duel-sound-toggle="true"
            aria-label={isMuted ? 'Bật âm thanh đấu trường' : 'Tắt âm thanh đấu trường'}
            title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              isMuted
                ? 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200/80'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-slate-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-emerald-600" />
            )}
            <span className="hidden sm:inline">{isMuted ? 'Đang tắt tiếng' : 'Âm thanh: Bật'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNavigateLeaderboard();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold text-amber-800 bg-gradient-to-r from-amber-100 to-orange-100 hover:from-amber-200 hover:to-orange-200 border border-amber-300/80 shadow-xs transition-all cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-amber-600" />
            <span>Bảng xếp hạng UEH</span>
          </button>
        </div>
      </div>

      {/* Player Identity + Personal Best + Concise PencilTest Rules Card */}
      <div className="bg-gradient-to-r from-white via-[#F0FDF4]/80 to-[#FFF7ED]/80 border border-emerald-200/80 rounded-2xl p-4 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Identity Section */}
          <div className="lg:col-span-5 flex items-center gap-3.5 min-w-0">
            <PlayerAvatar
              name={playerIdentity.name}
              avatarUrl={playerIdentity.avatarUrl}
              sizeClass="w-13 h-13 text-base"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${rank.badgeBg} ${rank.badgeText} ${rank.badgeBorder}`}
                >
                  <span>{rank.emoji}</span>
                  <span>{rank.name}</span>
                </span>
                {!isLoggedIn && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                    Chế độ Khách
                  </span>
                )}
              </div>

              {isLoggedIn ? (
                <p className="mt-1 text-base font-extrabold text-slate-800 truncate">
                  {playerIdentity.name}
                </p>
              ) : (
                <div className="mt-1.5 flex flex-wrap items-center gap-2" data-ignore-shortcuts="true">
                  <div className="relative flex items-center">
                    <Edit3 className="w-3.5 h-3.5 text-emerald-600 absolute left-2.5 pointer-events-none" />
                    <input
                      type="text"
                      value={guestNickname}
                      maxLength={22}
                      onChange={(e) => onChangeGuestNickname(e.target.value)}
                      placeholder="Khách UEH"
                      aria-label="Biệt danh đấu trường"
                      className="pl-7 pr-2.5 py-1 rounded-lg text-xs font-bold text-slate-800 bg-white border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-400 w-36 sm:w-44"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={onOpenLoginModal}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 transition-colors cursor-pointer"
                  >
                    <LogIn className="w-3 h-3" />
                    <span>Đăng nhập lưu kỷ lục</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Personal Best Badge */}
          <div className="lg:col-span-3 flex items-center justify-between lg:justify-center gap-3 bg-white/95 border border-orange-200 rounded-xl px-4 py-2.5 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Kỷ lục Đấu trường
                </div>
                <div className="text-lg font-black text-orange-600 leading-tight">
                  {bestDuelScore.toLocaleString('vi-VN')}{' '}
                  <span className="text-xs font-bold text-slate-500">pts</span>
                </div>
              </div>
            </div>
          </div>

          {/* PencilTest Scoring Rules */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-2 text-[11px]">
            <div className="bg-white/90 border border-emerald-200/70 rounded-xl px-2.5 py-2 flex items-start gap-2">
              <Timer className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-extrabold text-slate-700">10 câu × 10 giây</div>
                <div className="text-slate-500">Gốc: 100 + giây×10</div>
              </div>
            </div>
            <div className="bg-white/90 border border-orange-200/80 rounded-xl px-2.5 py-2 flex items-start gap-2">
              <Flame className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
              <div>
                <div className="font-extrabold text-slate-700">Combo x1.2 → x2.0</div>
                <div className="text-slate-500">Thắng +50 XP • Đấu +20 XP</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Mode Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* MODE A: AI BOT SPEED DUEL */}
        <div className="bg-white border-2 border-emerald-200/90 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#00A884] flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600">
                    Chế độ A • Chơi ngay Offline & Online
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-800">Đấu tốc độ với Bot AI</h2>
                </div>
              </div>
              <LeafyMascot mood="cheer" size={50} showAura={false} />
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Chọn cấp độ đối thủ AI phù hợp. Bot trả lời theo thời gian thực với tốc độ phản xạ và chuỗi combo sống động!
            </p>

            {/* 3 Bot Tier Cards */}
            <div className="space-y-2.5">
              {(['easy', 'medium', 'hard'] as BotTierId[]).map((tierId) => {
                const tier = BOT_TIERS[tierId];
                const isSelected = selectedBotTier === tierId;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectBotTier(tier.id);
                    }}
                    className={`w-full text-left rounded-xl p-3.5 border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? `${tier.accentBg} ${tier.accentBorder} shadow-xs scale-[1.005]`
                        : 'bg-slate-50/70 border-slate-200/80 hover:border-emerald-200 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-xl shadow-2xs shrink-0">
                        {tier.emoji}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-sm text-slate-800">
                            {tier.botName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${tier.badgeBg}`}
                          >
                            {tier.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 truncate">{tier.tagline}</p>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'border-[#00A884] bg-[#00A884] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onStartBotMatch(selectedBotTier);
              }}
              className="w-full py-3.5 px-5 rounded-xl font-extrabold text-sm text-white bg-gradient-to-r from-[#00A884] to-[#10B981] hover:from-[#059669] hover:to-[#00A884] shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
            >
              <Swords className="w-4 h-4" />
              <span>
                Thách đấu ngay với {activeBot.botName} ({activeBot.label})
              </span>
            </button>
          </div>
        </div>

        {/* MODE B: 1v1 FRIEND REALTIME BROADCAST */}
        <div className="bg-white border-2 border-orange-200/90 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-orange-600">
                    Chế độ B • Supabase Realtime 1v1
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-800">
                    Đấu 1v1 trực tiếp với Bạn bè
                  </h2>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-50 text-orange-700 border border-orange-200">
                <Radio className="w-3.5 h-3.5 text-orange-500 animate-pulse" />
                <span>Cùng bộ đề 10 câu</span>
              </span>
            </div>

            {!isSupabaseConfigured ? (
              <div className="mt-4 bg-amber-50/90 border border-amber-200 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-amber-800 font-extrabold text-sm">
                  <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Cần cấu hình Supabase Realtime cho phòng đấu 1v1</span>
                </div>
                <p className="text-xs text-amber-800/90 leading-relaxed">
                  Tính năng tạo phòng 1v1 hoạt động qua kênh{' '}
                  <code className="px-1.5 py-0.5 rounded bg-white/80 font-mono text-[11px]">
                    VITE_SUPABASE_URL
                  </code>{' '}
                  và{' '}
                  <code className="px-1.5 py-0.5 rounded bg-white/80 font-mono text-[11px]">
                    VITE_SUPABASE_ANON_KEY
                  </code>{' '}
                  trong file <code className="font-mono">.env.local</code>. Bạn vẫn có thể chiến{' '}
                  <strong>Chế độ Đấu với Bot AI</strong> ngay bên trái mượt mà 100% không cần mạng!
                </p>
              </div>
            ) : !roomState ? (
              /* Idle 1v1 Room Creation / Join Controls */
              <div className="space-y-4 mt-2">
                <p className="text-xs text-slate-500">
                  Tạo mã phòng 4 ký tự gửi cho bạn cùng lớp, hoặc nhập mã để vào so tài tốc độ từ vựng CTD2 theo thời gian thực!
                </p>

                {/* Create Room Card */}
                <div className="bg-gradient-to-br from-[#FFF7ED] to-orange-50/60 border border-orange-200 rounded-xl p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-800">
                        Tạo phòng mới (Chủ phòng)
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Sinh mã phòng 4 ký tự & đồng bộ tự động 10 câu hỏi cho cả hai.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onCreateRoom();
                      }}
                      className="px-4 py-2.5 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-[#FB923C] to-[#F97316] hover:from-[#F97316] hover:to-[#EA580C] shadow-sm shrink-0 transition-all cursor-pointer"
                    >
                      + Tạo phòng
                    </button>
                  </div>
                </div>

                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-slate-200" />
                  <span className="mx-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Hoặc vào phòng có sẵn
                  </span>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                {/* Join Room Form */}
                <form
                  onSubmit={handleJoinSubmit}
                  className="bg-slate-50/90 border border-slate-200 rounded-xl p-4 space-y-2.5"
                  data-ignore-shortcuts="true"
                >
                  <label className="block text-xs font-extrabold text-slate-700">
                    Nhập mã phòng 4 ký tự từ bạn bè
                  </label>
                  <div className="flex items-center gap-2.5">
                    <input
                      type="text"
                      value={joinCodeInput}
                      maxLength={4}
                      onChange={(e) => {
                        setJoinCodeInput(sanitizeRoomCode(e.target.value));
                        if (joinInputError) setJoinInputError(null);
                      }}
                      placeholder="VD: K7M2"
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border-2 border-slate-200 focus:border-orange-400 focus:outline-none font-mono text-base font-black tracking-[0.28em] uppercase text-center text-slate-800 placeholder:tracking-normal placeholder:font-sans placeholder:text-xs placeholder:font-medium"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-orange-900 bg-orange-100 hover:bg-orange-200 border-2 border-orange-300 transition-colors cursor-pointer shrink-0"
                    >
                      Vào phòng →
                    </button>
                  </div>
                  {joinInputError && (
                    <p className="text-xs font-semibold text-rose-600">{joinInputError}</p>
                  )}
                </form>
              </div>
            ) : (
              /* Active Waiting Room (Host or Guest) */
              <div className="mt-2 bg-gradient-to-b from-[#FFF7ED] to-white border-2 border-orange-300 rounded-xl p-4 space-y-4">
                {/* Room Code Header + Copy Button */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-orange-200/70">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-orange-700">
                      Mã phòng trực tuyến ({roomState.role === 'host' ? 'Chủ phòng' : 'Khách thách đấu'})
                    </div>
                    <div className="flex items-center gap-2.5 mt-1">
                      <span className="font-mono text-2xl font-black tracking-[0.25em] text-slate-900 bg-white px-3.5 py-1 rounded-xl border-2 border-orange-300 shadow-2xs">
                        {roomState.roomCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyRoomCode(roomState.roomCode)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                          copiedCode
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-white text-slate-700 hover:bg-orange-50 border-slate-200'
                        }`}
                      >
                        {copiedCode ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Đã sao chép!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-orange-500" />
                            <span>Sao chép mã</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onLeaveRoom();
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Rời phòng</span>
                  </button>
                </div>

                {/* Head-to-head VS Slots */}
                <div className="grid grid-cols-11 gap-2 items-center">
                  {/* Host Slot */}
                  <div className="col-span-5 bg-white border border-emerald-200 rounded-xl p-3 flex flex-col items-center text-center">
                    {roomState.host ? (
                      <>
                        <PlayerAvatar
                          name={roomState.host.name}
                          avatarUrl={roomState.host.avatarUrl}
                          sizeClass="w-11 h-11 text-sm"
                        />
                        <div className="mt-1.5 text-xs font-extrabold text-slate-800 truncate max-w-full">
                          {roomState.host.name}
                        </div>
                        <span className="mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          Chủ phòng
                        </span>
                      </>
                    ) : (
                      <div className="py-2 text-xs text-slate-400 font-semibold animate-pulse">
                        Đang đồng bộ chủ phòng...
                      </div>
                    )}
                  </div>

                  {/* VS Pill */}
                  <div className="col-span-1 flex justify-center">
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-white text-[11px] font-black flex items-center justify-center shadow-xs">
                      VS
                    </span>
                  </div>

                  {/* Guest Slot */}
                  <div className="col-span-5 bg-white border border-orange-200 rounded-xl p-3 flex flex-col items-center text-center">
                    {roomState.guest ? (
                      <>
                        <PlayerAvatar
                          name={roomState.guest.name}
                          avatarUrl={roomState.guest.avatarUrl}
                          sizeClass="w-11 h-11 text-sm"
                          accentClass="from-orange-500 to-rose-500"
                        />
                        <div className="mt-1.5 text-xs font-extrabold text-slate-800 truncate max-w-full">
                          {roomState.guest.name}
                        </div>
                        <span className="mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-50 text-orange-700">
                          Đã sẵn sàng
                        </span>
                      </>
                    ) : (
                      <div className="py-2.5 flex flex-col items-center">
                        <div className="w-9 h-9 rounded-full border-2 border-dashed border-orange-300 flex items-center justify-center text-orange-400 animate-pulse">
                          <Users className="w-4 h-4" />
                        </div>
                        <span className="mt-1.5 text-[11px] font-bold text-slate-400">
                          Đang chờ bạn vào...
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Status / Start Button */}
                {roomState.errorMessage && (
                  <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    {roomState.errorMessage}
                  </p>
                )}

                {roomState.role === 'host' ? (
                  <button
                    type="button"
                    disabled={!roomState.guest}
                    onClick={() => {
                      soundEngine.playClick();
                      onHostStartMatch();
                    }}
                    className={`w-full py-3 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                      roomState.guest
                        ? 'bg-gradient-to-r from-[#FB923C] to-[#F43F5E] hover:from-[#F97316] hover:to-[#E11D48] text-white shadow-md shadow-orange-500/20 cursor-pointer'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {roomState.guest
                        ? 'Bắt đầu trận đấu! (3 - 2 - 1 - CHIẾN!)'
                        : 'Gửi mã phòng cho bạn bè để bắt đầu...'}
                    </span>
                  </button>
                ) : (
                  <div className="w-full py-3 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center text-xs font-extrabold text-emerald-800 flex items-center justify-center gap-2">
                    <Radio className="w-4 h-4 text-emerald-600 animate-pulse" />
                    <span>
                      {roomState.host
                        ? `Đã kết nối với ${roomState.host.name}! Chờ chủ phòng bấm Bắt đầu...`
                        : 'Đang gửi tín hiệu vào phòng... Kiểm tra đúng mã 4 ký tự nhé!'}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span>Phím tắt trong trận: 1–4 hoặc A–D</span>
            <span>Đồng bộ Realtime • 0 độ trễ</span>
          </div>
        </div>
      </div>
    </div>
  );
}
