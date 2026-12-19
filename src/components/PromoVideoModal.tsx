import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Award,
  BookOpen,
  Bot,
  Check,
  Cloud,
  Copy,
  Crown,
  Flame,
  Headphones,
  Keyboard,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
  ArrowRight,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { LeafyMascot as FoxyMascot } from './mascot/LeafyMascot';

export interface PromoVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartNow: () => void;
}

const TOTAL_DURATION = 48;
const PROMO_URL = 'https://ctd2-quest.vercel.app';

interface SceneMarker {
  id: number;
  start: number;
  end: number;
  label: string;
  shortLabel: string;
}

const SCENE_MARKERS: SceneMarker[] = [
  { id: 1, start: 0, end: 8, label: 'Hook & Thương hiệu', shortLabel: 'Thương hiệu' },
  { id: 2, start: 8, end: 18, label: 'Hệ sinh thái ôn thi', shortLabel: 'Hệ sinh thái' },
  { id: 3, start: 18, end: 28, label: 'Đấu trường PvP tốc độ', shortLabel: 'Đấu trường' },
  { id: 4, start: 28, end: 38, label: 'Bảng xếp hạng & Vinh danh', shortLabel: 'Xếp hạng' },
  { id: 5, start: 38, end: 48, label: 'Outro & Bắt đầu ngay', shortLabel: 'Bắt đầu' },
];

interface AudioCue {
  id: string;
  time: number;
  trigger: () => void;
}

const RANK_TIERS = [
  { name: 'Tân binh', color: 'from-slate-400 to-slate-500', text: 'text-slate-200' },
  { name: 'Thực tập sinh', color: 'from-sky-400 to-cyan-500', text: 'text-sky-200' },
  { name: 'Chuyên viên', color: 'from-emerald-400 to-teal-500', text: 'text-emerald-200' },
  { name: 'Học bá UEH', color: 'from-amber-400 to-orange-500', text: 'text-amber-200' },
  { name: 'Huyền thoại CTD2', color: 'from-fuchsia-400 via-amber-300 to-emerald-400', text: 'text-yellow-100' },
];

function formatTimestamp(seconds: number): string {
  const clamped = Math.max(0, Math.min(TOTAL_DURATION, Math.floor(seconds)));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function getSceneIndex(time: number): number {
  if (time < 8) return 0;
  if (time < 18) return 1;
  if (time < 28) return 2;
  if (time < 38) return 3;
  return 4;
}

function fireOutroConfetti() {
  try {
    confetti({
      particleCount: 55,
      spread: 72,
      origin: { y: 0.56 },
      colors: ['#10B981', '#34D399', '#FB923C', '#FDBA74', '#FDE047', '#FFFFFF'],
      zIndex: 200,
      disableForReducedMotion: true,
    });
  } catch {
    // Ignore confetti errors in headless/restricted canvas environments
  }
}

export function PromoVideoModal({ isOpen, onClose, onStartNow }: PromoVideoModalProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPseudoFullscreen, setIsPseudoFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const timeRef = useRef(0);
  const isPlayingRef = useRef(false);
  const isScrubbingRef = useRef(false);
  const lastFrameRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const firedCuesRef = useRef<Set<string>>(new Set());
  const copyTimerRef = useRef<number | null>(null);

  const cuesRef = useRef<AudioCue[]>([
    { id: 'c1_whoosh', time: 0.1, trigger: () => soundEngine.playWhoosh() },
    { id: 'c1_logo', time: 3.2, trigger: () => soundEngine.playClick() },
    { id: 'c2_whoosh', time: 8.0, trigger: () => soundEngine.playWhoosh() },
    { id: 'c2_card1', time: 10.0, trigger: () => soundEngine.playClick() },
    { id: 'c2_card2', time: 12.0, trigger: () => soundEngine.playClick() },
    { id: 'c2_card3', time: 14.0, trigger: () => soundEngine.playClick() },
    { id: 'c2_card4', time: 16.0, trigger: () => soundEngine.playClick() },
    { id: 'c3_whoosh', time: 18.0, trigger: () => soundEngine.playWhoosh() },
    { id: 'c3_combo1', time: 20.2, trigger: () => soundEngine.playCorrect(1) },
    { id: 'c3_combo2', time: 22.4, trigger: () => soundEngine.playCorrect(2) },
    { id: 'c3_combo3', time: 24.6, trigger: () => soundEngine.playCorrect(3) },
    { id: 'c3_victory', time: 26.8, trigger: () => soundEngine.playVictory() },
    { id: 'c4_whoosh', time: 28.0, trigger: () => soundEngine.playWhoosh() },
    { id: 'c4_podium1', time: 30.5, trigger: () => soundEngine.playClick() },
    { id: 'c4_podium2', time: 32.5, trigger: () => soundEngine.playClick() },
    {
      id: 'c5_outro',
      time: 38.0,
      trigger: () => {
        soundEngine.playGlory();
        fireOutroConfetti();
      },
    },
  ]);

  // Keep mute state synced with global soundEngine
  useEffect(() => {
    setIsMuted(soundEngine.isMuted());
    const unsubscribe = soundEngine.subscribe((muted) => {
      setIsMuted(muted);
    });
    return unsubscribe;
  }, []);

  // Track native fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      const fsEl = document.fullscreenElement;
      const active = Boolean(fsEl && stageRef.current && fsEl === stageRef.current);
      setIsFullscreen(active);
      if (!active) {
        setIsPseudoFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Sync ref with state
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Reset and auto-play when modal opens; clean up BGM when closed/unmounted
  useEffect(() => {
    if (isOpen) {
      timeRef.current = 0;
      setCurrentTime(0);
      firedCuesRef.current.clear();
      setCopied(false);
      setIsPlaying(true);
      isPlayingRef.current = true;
      soundEngine.startDuelBGM();
    } else {
      setIsPlaying(false);
      isPlayingRef.current = false;
      setIsPseudoFullscreen(false);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      soundEngine.stopDuelBGM();
      if (document.fullscreenElement && stageRef.current && document.fullscreenElement === stageRef.current) {
        document.exitFullscreen?.().catch(() => {});
      }
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      soundEngine.stopDuelBGM();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, [isOpen]);

  // Main requestAnimationFrame timeline loop
  useEffect(() => {
    if (!isOpen || !isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (!isPlayingRef.current) return;

      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const deltaSec = Math.min(0.1, Math.max(0, (now - lastFrameRef.current) / 1000));
      lastFrameRef.current = now;

      if (!isScrubbingRef.current) {
        const nextTime = Math.min(TOTAL_DURATION, timeRef.current + deltaSec);
        timeRef.current = nextTime;
        setCurrentTime(nextTime);

        // Fire any cues crossed during playback
        for (const cue of cuesRef.current) {
          if (nextTime >= cue.time && !firedCuesRef.current.has(cue.id)) {
            firedCuesRef.current.add(cue.id);
            cue.trigger();
          }
        }

        if (nextTime >= TOTAL_DURATION) {
          setIsPlaying(false);
          isPlayingRef.current = false;
          soundEngine.stopDuelBGM();
          rafRef.current = null;
          return;
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
    };
  }, [isOpen, isPlaying]);

  const handleClose = useCallback(() => {
    soundEngine.stopDuelBGM();
    setIsPlaying(false);
    isPlayingRef.current = false;
    setIsPseudoFullscreen(false);
    if (document.fullscreenElement && stageRef.current && document.fullscreenElement === stageRef.current) {
      document.exitFullscreen?.().catch(() => {});
    }
    onClose();
  }, [onClose]);

  const handleTogglePlay = useCallback(() => {
    if (isPlayingRef.current) {
      setIsPlaying(false);
      isPlayingRef.current = false;
      soundEngine.stopDuelBGM();
    } else {
      if (timeRef.current >= TOTAL_DURATION - 0.05) {
        timeRef.current = 0;
        setCurrentTime(0);
        firedCuesRef.current.clear();
      }
      setIsPlaying(true);
      isPlayingRef.current = true;
      soundEngine.startDuelBGM();
    }
  }, []);

  const handleReplay = useCallback(() => {
    soundEngine.playClick();
    timeRef.current = 0;
    setCurrentTime(0);
    firedCuesRef.current.clear();
    lastFrameRef.current = null;
    setIsPlaying(true);
    isPlayingRef.current = true;
    soundEngine.startDuelBGM();
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted && isPlayingRef.current) {
      soundEngine.startDuelBGM();
    }
  }, []);

  const seekTo = useCallback((targetSeconds: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION, targetSeconds));
    const prevTime = timeRef.current;
    timeRef.current = clamped;
    setCurrentTime(clamped);

    // Reset cues >= target when scrubbing backward, mark cues < target as fired when jumping forward
    for (const cue of cuesRef.current) {
      if (clamped < prevTime) {
        if (cue.time >= clamped) {
          firedCuesRef.current.delete(cue.id);
        }
      } else {
        if (cue.time < clamped) {
          firedCuesRef.current.add(cue.id);
        }
      }
    }
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    soundEngine.playClick();
    const el = stageRef.current;
    if (!el) return;

    if (document.fullscreenElement === el) {
      try {
        await document.exitFullscreen();
      } catch {
        setIsFullscreen(false);
      }
      return;
    }

    if (isPseudoFullscreen) {
      setIsPseudoFullscreen(false);
      return;
    }

    if (typeof el.requestFullscreen === 'function') {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // Fallback to CSS fullscreen when native fullscreen is unavailable/blocked
      }
    }
    setIsPseudoFullscreen(true);
  }, [isPseudoFullscreen]);

  const handleCopyUrl = useCallback(async () => {
    soundEngine.playClick();
    let success = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(PROMO_URL);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      try {
        const ta = document.createElement('textarea');
        ta.value = PROMO_URL;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        success = true;
      } catch {
        success = false;
      }
    }

    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2600);
  }, []);

  const handleStartNowClick = useCallback(() => {
    soundEngine.playClick();
    soundEngine.stopDuelBGM();
    setIsPlaying(false);
    isPlayingRef.current = false;
    setIsPseudoFullscreen(false);
    if (document.fullscreenElement && stageRef.current && document.fullscreenElement === stageRef.current) {
      document.exitFullscreen?.().catch(() => {});
    }
    onStartNow();
  }, [onStartNow]);

  // Keyboard shortcuts (Escape to close, Space to toggle play/pause)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPseudoFullscreen) {
          setIsPseudoFullscreen(false);
        } else {
          handleClose();
        }
      } else if (e.key === ' ' && document.activeElement?.tagName !== 'BUTTON') {
        e.preventDefault();
        handleTogglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isPseudoFullscreen, handleClose, handleTogglePlay]);

  // Pointer scrubbing on the progress bar
  const updateTimeFromClientX = useCallback(
    (clientX: number) => {
      const bar = progressBarRef.current;
      if (!bar) return;
      const rect = bar.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = clamp01((clientX - rect.left) / rect.width);
      seekTo(ratio * TOTAL_DURATION);
    },
    [seekTo]
  );

  const handleProgressPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isScrubbingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateTimeFromClientX(e.clientX);
  };

  const handleProgressPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    updateTimeFromClientX(e.clientX);
  };

  const handleProgressPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    isScrubbingRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  if (!isOpen) return null;

  const sceneIdx = getSceneIndex(currentTime);
  const activeScene = SCENE_MARKERS[sceneIdx];
  const progressPct = (currentTime / TOTAL_DURATION) * 100;
  const effectiveFullscreen = isFullscreen || isPseudoFullscreen;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Video giới thiệu CTD2 Quest (48 giây)"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        ref={stageRef}
        className={
          effectiveFullscreen
            ? 'fixed inset-0 z-[130] w-screen h-screen bg-slate-950 flex items-center justify-center overflow-hidden select-none'
            : 'relative aspect-video w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl border border-emerald-400/25 bg-slate-950 select-none'
        }
      >
        {/* Inner 16:9 cinema canvas (maintains crisp 16:9 proportions even in fullscreen) */}
        <div
          className={
            effectiveFullscreen
              ? 'relative aspect-video w-full max-h-full max-w-[177.78vh] overflow-hidden bg-slate-950'
              : 'relative w-full h-full overflow-hidden bg-slate-950'
          }
        >
          {/* Ambient Studio Background */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-[#071f1a] to-slate-950" />
            <div
              className="absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-3xl transition-all duration-700"
              style={{
                background:
                  sceneIdx === 2
                    ? 'radial-gradient(circle, rgba(251,146,60,0.28) 0%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(16,185,129,0.28) 0%, transparent 70%)',
              }}
            />
            <div
              className="absolute -bottom-24 -right-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full blur-3xl transition-all duration-700"
              style={{
                background:
                  sceneIdx === 4
                    ? 'radial-gradient(circle, rgba(250,204,21,0.26) 0%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(251,146,60,0.22) 0%, transparent 70%)',
              }}
            />
            {/* Subtle dot-grid texture */}
            <div
              className="absolute inset-0 opacity-[0.09]"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(167, 243, 208, 0.8) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
              }}
            />
          </div>

          {/* Top-left Brand Watermark & Top-right Scene Pill */}
          <div className="absolute top-2.5 sm:top-4 left-3 sm:left-5 right-3 sm:right-5 z-20 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 rounded-full bg-slate-900/65 border border-emerald-400/25 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] sm:text-xs font-extrabold tracking-wide text-emerald-100">
                CTD2 QUEST
              </span>
              <span className="hidden sm:inline text-[10px] font-semibold text-emerald-300/80 border-l border-emerald-400/25 pl-2">
                UEH PROMO • 48s
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-2 sm:px-3 py-1 rounded-full bg-slate-900/65 border border-white/15 backdrop-blur-md">
              <span className="text-[10px] sm:text-xs font-bold text-orange-300">
                Cảnh {activeScene.id}/5
              </span>
              <span className="hidden sm:inline text-[11px] font-medium text-slate-200">
                • {activeScene.label}
              </span>
            </div>
          </div>

          {/* SCENE VIEWPORT (Leaves room at bottom for Controls Bar) */}
          <div className="relative z-10 w-full h-full pt-10 sm:pt-14 pb-14 sm:pb-20 px-3 sm:px-7 md:px-10 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {sceneIdx === 0 && <Scene1Brand key="scene-1" t={currentTime} />}
              {sceneIdx === 1 && <Scene2Ecosystem key="scene-2" t={currentTime} />}
              {sceneIdx === 2 && <Scene3DuelArena key="scene-3" t={currentTime} />}
              {sceneIdx === 3 && <Scene4Leaderboard key="scene-4" t={currentTime} />}
              {sceneIdx === 4 && (
                <Scene5Outro
                  key="scene-5"
                  t={currentTime}
                  copied={copied}
                  onCopyUrl={handleCopyUrl}
                  onStartNow={handleStartNowClick}
                />
              )}
            </AnimatePresence>
          </div>

          {/* BOTTOM INTERACTIVE CONTROLS BAR */}
          <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent pt-5 sm:pt-7 pb-2 sm:pb-3 px-3 sm:px-5">
            {/* Scrubbable Progress Bar with 5 Scene Markers */}
            <div
              ref={progressBarRef}
              role="slider"
              aria-label="Thanh tiến độ video giới thiệu"
              aria-valuemin={0}
              aria-valuemax={TOTAL_DURATION}
              aria-valuenow={Math.round(currentTime)}
              tabIndex={0}
              onPointerDown={handleProgressPointerDown}
              onPointerMove={handleProgressPointerMove}
              onPointerUp={handleProgressPointerUp}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  seekTo(timeRef.current + 2);
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  seekTo(timeRef.current - 2);
                }
              }}
              className="group relative h-5 flex items-center cursor-pointer touch-none"
            >
              {/* Track background */}
              <div className="relative w-full h-1.5 sm:h-2 rounded-full bg-white/15 overflow-visible">
                {/* Filled progress */}
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-orange-400 transition-[width] duration-75"
                  style={{ width: `${progressPct}%` }}
                />

                {/* 5 Scene Markers (0s, 8s, 18s, 28s, 38s) */}
                {SCENE_MARKERS.map((marker) => {
                  const leftPct = (marker.start / TOTAL_DURATION) * 100;
                  const reached = currentTime >= marker.start;
                  return (
                    <button
                      key={marker.id}
                      type="button"
                      title={`Cảnh ${marker.id} (${marker.start}s): ${marker.label}`}
                      aria-label={`Chuyển đến Cảnh ${marker.id}: ${marker.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        soundEngine.playClick();
                        seekTo(marker.start);
                      }}
                      className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border transition-transform hover:scale-125 ${
                        reached
                          ? 'bg-emerald-300 border-slate-950 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                          : 'bg-slate-600 border-slate-900'
                      }`}
                      style={{ left: `${leftPct}%` }}
                    />
                  );
                })}

                {/* Scrubber thumb */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-emerald-400 shadow-lg pointer-events-none transition-transform group-hover:scale-110"
                  style={{ left: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Action Buttons Row */}
            <div className="mt-1 sm:mt-1.5 flex items-center justify-between gap-2 text-white">
              <div className="flex items-center gap-1 sm:gap-2">
                {/* Play / Pause */}
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Tạm dừng' : 'Phát video'}
                  title={isPlaying ? 'Tạm dừng (Space)' : 'Phát video (Space)'}
                  className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-500/90 hover:bg-emerald-400 text-slate-950 transition-colors shadow-sm cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" /> : <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />}
                </button>

                {/* Replay */}
                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Xem lại từ đầu"
                  title="Xem lại từ đầu"
                  className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 text-slate-100 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                {/* Mute / Unmute */}
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                  title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                  className={`inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg transition-colors cursor-pointer ${
                    isMuted
                      ? 'bg-rose-500/25 hover:bg-rose-500/35 text-rose-200 border border-rose-400/30'
                      : 'bg-white/10 hover:bg-white/20 text-emerald-200'
                  }`}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                </button>

                {/* Timestamp 00:00 / 00:48 */}
                <span
                  data-testid="promo-timestamp"
                  className="ml-1 text-[11px] sm:text-xs font-mono tabular-nums font-semibold text-slate-200 tracking-tight"
                >
                  {formatTimestamp(currentTime)} / 00:48
                </span>
              </div>

              {/* Scene Quick Jump Chips (Desktop only) */}
              <div className="hidden md:flex items-center gap-1">
                {SCENE_MARKERS.map((marker, idx) => (
                  <button
                    key={marker.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      seekTo(marker.start);
                    }}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                      idx === sceneIdx
                        ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                  >
                    {marker.id}. {marker.shortLabel}
                  </button>
                ))}
              </div>

              {/* Right Controls: Fullscreen + Close */}
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  aria-label={effectiveFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
                  title={effectiveFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
                  className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 text-slate-100 transition-colors cursor-pointer"
                >
                  {effectiveFullscreen ? (
                    <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Đóng video giới thiệu"
                  title="Đóng (Esc)"
                  className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-rose-500/80 text-slate-100 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * CẢNH 1 (0s – 8s): Hook & Thương hiệu
 * ========================================================================== */
function Scene1Brand({ t }: { t: number }) {
  const showBrand = t >= 3.2;
  const mascotMood = t >= 5.5 ? 'celebrate' : 'cheer';
  const hookProgress = clamp01(t / 2.8);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35 }}
      className="w-full h-full flex flex-col items-center justify-center text-center px-2 sm:px-6"
    >
      {!showBrand ? (
        <motion.div
          key="c1-hook"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl flex flex-col items-center gap-2 sm:gap-4"
        >
          <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] sm:text-xs font-bold tracking-wider uppercase">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            UEH • Học phần Tiếng Anh chuyên ngành
          </div>

          <h2 className="text-base sm:text-2xl md:text-4xl font-extrabold leading-tight tracking-tight text-white">
            Ôn thi Tiếng Anh chuyên ngành{' '}
            <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-orange-300 bg-clip-text text-transparent">
              CTD2 UEH
            </span>
            <br />
            <span className="text-emerald-100/95 font-bold text-sm sm:text-xl md:text-3xl">
              Nhẹ nhàng, tốc độ, chuẩn cấu trúc KTHP
            </span>
          </h2>

          {/* Animated underline accent bar */}
          <div className="w-32 sm:w-56 h-1 sm:h-1.5 rounded-full bg-white/10 overflow-hidden mt-1">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-orange-400"
              style={{ width: `${Math.round(hookProgress * 100)}%` }}
            />
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="c1-brand"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative flex flex-col items-center gap-2 sm:gap-3.5"
        >
          {/* Emerald + Apricot glowing aura behind Foxy */}
          <div className="relative flex items-center justify-center">
            <div className="absolute w-24 h-24 sm:w-40 sm:h-40 rounded-full bg-gradient-to-tr from-emerald-400/40 via-teal-300/25 to-orange-400/45 blur-2xl animate-pulse" />
            <div className="scale-75 sm:scale-100">
              <FoxyMascot mood={mascotMood} size={112} showAura />
            </div>
          </div>

          {/* CTD2 Quest Wordmark with light-sweep sheen */}
          <div className="relative overflow-hidden px-4 py-1 rounded-xl">
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-emerald-300 via-white to-orange-300 bg-clip-text text-transparent drop-shadow">
              CTD2 Quest
            </h1>
            <motion.div
              initial={{ x: '-120%' }}
              animate={{ x: '220%' }}
              transition={{ duration: 1.15, ease: 'easeInOut' }}
              className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent -skew-x-12"
            />
          </div>

          <p className="text-[11px] sm:text-sm md:text-base text-emerald-100/90 font-medium max-w-xl">
            Chinh phục trọn bộ Từ vựng • Nghe • Đọc • Viết & Đấu trường PvP cùng Foxy
          </p>

          <div className="hidden sm:flex flex-wrap items-center justify-center gap-2 mt-1">
            {['5 Giai đoạn chuẩn KTHP', 'Foxy AI Tutor', 'Đấu trường PvP'].map((pill) => (
              <span
                key={pill}
                className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 border border-emerald-400/30 text-emerald-100"
              >
                {pill}
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

/* ============================================================================
 * CẢNH 2 (8s – 18s): Hệ sinh thái ôn thi toàn diện
 * ========================================================================== */
function Scene2Ecosystem({ t }: { t: number }) {
  const localT = t - 8;
  const activeCard =
    localT >= 8 ? 3 : localT >= 6 ? 2 : localT >= 4 ? 1 : localT >= 2 ? 0 : -1;
  const flipped = localT >= 2.8 && localT < 5.5;
  const activeKeyIdx = Math.floor(localT * 2.2) % 3;

  const cards = [
    {
      idx: 0,
      showAt: 0.4,
      icon: BookOpen,
      title: 'Flashcards thông minh',
      accent: 'from-emerald-400/20 to-teal-500/10 border-emerald-400/35',
      badge: 'Lật thẻ 3D',
      content: (
        <div className="mt-1 sm:mt-2 rounded-lg bg-slate-950/70 border border-emerald-400/25 px-2.5 py-1.5 sm:py-2 flex items-center justify-between transition-all duration-300">
          <span className="text-[10px] sm:text-xs font-bold text-emerald-200 truncate">
            {flipped ? 'Chính sách tài khóa' : 'Fiscal Policy'}
          </span>
          <span className="text-[9px] sm:text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0">
            {flipped ? 'VN' : 'EN'}
          </span>
        </div>
      ),
    },
    {
      idx: 1,
      showAt: 2.2,
      icon: Headphones,
      title: 'Nghe & Đọc hiểu chuẩn KTHP',
      accent: 'from-sky-400/20 to-cyan-500/10 border-sky-400/35',
      badge: 'Split-Screen',
      content: (
        <div className="mt-1 sm:mt-2 flex items-center justify-between gap-2 rounded-lg bg-slate-950/70 border border-sky-400/25 px-2.5 py-1.5 sm:py-2">
          <div className="flex items-end gap-0.5 h-3.5 sm:h-4">
            {[45, 90, 65, 100, 55, 85, 40].map((h, i) => (
              <span
                key={i}
                className="w-1 rounded-full bg-sky-400 transition-all duration-150"
                style={{
                  height: `${Math.max(25, ((h + Math.round(localT * 45 + i * 23)) % 75) + 25)}%`,
                }}
              />
            ))}
          </div>
          <span className="text-[9px] sm:text-[10px] font-bold text-sky-200 truncate">
            Highlight từ khóa
          </span>
        </div>
      ),
    },
    {
      idx: 2,
      showAt: 4.2,
      icon: Keyboard,
      title: 'Phím tắt siêu tốc',
      accent: 'from-orange-400/20 to-amber-500/10 border-orange-400/35',
      badge: 'Zero Mouse',
      content: (
        <div className="mt-1 sm:mt-2 flex flex-wrap items-center gap-1 sm:gap-1.5">
          {['↑↓←→', 'A–D / 1–4', 'Enter'].map((keyLabel, i) => {
            const lit = activeKeyIdx === i;
            return (
              <span
                key={keyLabel}
                className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md text-[9px] sm:text-[11px] font-mono font-bold border transition-all ${
                  lit
                    ? 'bg-orange-400 text-slate-950 border-orange-200 shadow-[0_0_10px_rgba(251,146,60,0.7)] scale-105'
                    : 'bg-slate-900/90 text-orange-200 border-orange-400/30'
                }`}
              >
                [{keyLabel}]
              </span>
            );
          })}
        </div>
      ),
    },
    {
      idx: 3,
      showAt: 6.2,
      icon: Bot,
      title: 'Foxy AI Tutor',
      accent: 'from-fuchsia-400/20 to-emerald-500/10 border-fuchsia-400/35',
      badge: 'Gemini AI',
      content: (
        <div className="mt-1 sm:mt-2 flex items-center justify-between gap-2 rounded-lg bg-slate-950/70 border border-fuchsia-400/25 px-2.5 py-1.5 sm:py-2">
          <span className="text-[9px] sm:text-[11px] font-semibold text-fuchsia-100 truncate">
            Chấm Writing 30đ & giải thích
          </span>
          <span className="text-[9px] sm:text-[11px] font-extrabold text-emerald-300 shrink-0">
            28/30 ★
          </span>
        </div>
      ),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-4xl flex flex-col gap-2 sm:gap-4"
    >
      <div className="text-center">
        <h2 className="text-sm sm:text-xl md:text-2xl font-extrabold text-white tracking-tight">
          Hệ sinh thái ôn thi{' '}
          <span className="text-emerald-300">toàn diện 4 kỹ năng</span>
        </h2>
        <p className="hidden sm:block text-xs text-slate-300 mt-0.5">
          Thiết kế riêng cho sinh viên UEH ôn tập nhanh, nhớ sâu & đạt điểm cao KTHP
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3.5">
        {cards.map((card) => {
          const Icon = card.icon;
          const visible = localT >= card.showAt;
          const isHighlighted = activeCard === card.idx;

          return (
            <div
              key={card.title}
              className={`rounded-xl bg-gradient-to-br ${card.accent} border backdrop-blur-md p-2 sm:p-3.5 transition-all duration-300 ${
                visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
              } ${
                isHighlighted
                  ? 'ring-2 ring-emerald-300/75 shadow-[0_0_24px_rgba(16,185,129,0.28)] scale-[1.02]'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-slate-900/75 border border-white/15 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300" />
                  </div>
                  <h3 className="text-[11px] sm:text-sm font-extrabold text-white truncate">
                    {card.title}
                  </h3>
                </div>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-200 shrink-0">
                  {card.badge}
                </span>
              </div>
              {card.content}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ============================================================================
 * CẢNH 3 (18s – 28s): Đấu trường PvP tốc độ
 * ========================================================================== */
function Scene3DuelArena({ t }: { t: number }) {
  const localT = t - 18; // 0..10s

  // Deterministic live race progression synced to sound cues (20.2, 22.4, 24.6, 26.8)
  const stage =
    t >= 26.8 ? 4 : t >= 24.6 ? 3 : t >= 22.4 ? 2 : t >= 20.2 ? 1 : 0;

  const playerScore = [120, 300, 525, 835, 1020][stage];
  const rivalScore = [110, 260, 440, 620, 740][stage];
  const playerPct = Math.min(100, (playerScore / 1050) * 100);
  const rivalPct = Math.min(100, (rivalScore / 1050) * 100);
  const countdownLeft = Math.max(0.8, 10 - localT * 0.92);
  const countdownPct = clamp01(countdownLeft / 10) * 100;

  const popupInfo =
    stage === 1
      ? { score: '+180 đ', combo: 'x1.2' }
      : stage === 2
      ? { score: '+225 đ', combo: 'x1.5' }
      : stage === 3
      ? { score: '+310 đ', combo: 'x2.0' }
      : stage === 4
      ? { score: 'VICTORY!', combo: 'x2.0 MAX' }
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-4xl flex flex-col gap-2 sm:gap-3.5"
    >
      {/* Header + 10s Countdown Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center shadow-lg">
            <Swords className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm sm:text-xl font-extrabold text-white leading-tight">
              Đấu trường PvP tốc độ
            </h2>
            <p className="hidden sm:block text-[11px] text-orange-200/85 font-medium">
              Đua điểm song song trực tiếp • Tích Combo nhân điểm cực đã
            </p>
          </div>
        </div>

        {/* Countdown Pill */}
        <div className="flex items-center gap-2 px-2.5 sm:px-3 py-1 rounded-xl bg-slate-900/85 border border-orange-400/35">
          <Timer className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-300" />
          <span className="text-xs sm:text-sm font-mono font-extrabold text-orange-200 tabular-nums">
            {countdownLeft.toFixed(1)}s
          </span>
          <div className="w-14 sm:w-24 h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-300"
              style={{ width: `${countdownPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Parallel Live Score Race Card */}
      <div className="relative rounded-2xl bg-slate-900/80 border border-emerald-400/25 p-3 sm:p-5 backdrop-blur-md shadow-xl">
        {/* Floating Combo & +Score Popup */}
        {popupInfo && (
          <motion.div
            key={`popup-${stage}`}
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute -top-3 sm:-top-3.5 right-3 sm:right-5 flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 font-black text-[10px] sm:text-xs shadow-lg"
          >
            <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-600" />
            <span>{popupInfo.score}</span>
            <span className="px-1.5 py-0.5 rounded-full bg-slate-950/15 font-extrabold">
              Combo {popupInfo.combo}
            </span>
          </motion.div>
        )}

        <div className="space-y-2.5 sm:space-y-4">
          {/* Player Bar (Emerald) */}
          <div>
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold mb-1">
              <span className="flex items-center gap-1.5 text-emerald-300">
                <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-emerald-400" />
                Bạn (UEH)
                {stage === 4 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[10px] font-extrabold border border-amber-300/40">
                    CHIẾN THẮNG!
                  </span>
                )}
              </span>
              <span className="font-mono tabular-nums text-emerald-200 font-extrabold">
                {playerScore} đ
              </span>
            </div>
            <div className="h-3 sm:h-4 rounded-full bg-slate-800 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-300 transition-all duration-500 shadow-[0_0_12px_rgba(16,185,129,0.65)]"
                style={{ width: `${playerPct}%` }}
              />
            </div>
          </div>

          {/* Opponent Bar (Orange) */}
          <div>
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold mb-1">
              <span className="flex items-center gap-1.5 text-orange-300">
                <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Đối thủ (AI / Bạn bè)
              </span>
              <span className="font-mono tabular-nums text-orange-200 font-extrabold">
                {rivalScore} đ
              </span>
            </div>
            <div className="h-3 sm:h-4 rounded-full bg-slate-800 overflow-hidden p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-orange-600 via-orange-400 to-amber-300 transition-all duration-500"
                style={{ width: `${rivalPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Combo Ladder Indicator */}
        <div className="mt-2.5 sm:mt-4 flex items-center justify-between gap-2 pt-2 border-t border-white/10">
          <div className="flex items-center gap-1.5">
            {(['x1.2', 'x1.5', 'x2.0'] as const).map((mult, idx) => {
              const active = stage >= idx + 1;
              return (
                <span
                  key={mult}
                  className={`px-2 py-0.5 rounded-md text-[10px] sm:text-xs font-extrabold transition-all ${
                    active
                      ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-400/50'
                      : 'bg-white/5 text-slate-500 border border-white/10'
                  }`}
                >
                  {mult}
                </span>
              );
            })}
          </div>
          <span className="text-[10px] sm:text-xs font-semibold text-slate-300">
            Trả lời nhanh + Đúng liên tiếp = Bứt phá!
          </span>
        </div>
      </div>

      {/* Feature Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 text-[10px] sm:text-xs font-bold">
          <Bot className="w-3.5 h-3.5" />
          Đấu Bot AI 3 cấp độ
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1 rounded-full bg-orange-500/15 border border-orange-400/35 text-orange-200 text-[10px] sm:text-xs font-bold">
          <Users className="w-3.5 h-3.5" />
          1v1 Bạn bè qua mã phòng 4 ký tự{' '}
          <span className="px-1.5 py-0.2 rounded bg-orange-400/25 font-mono font-black text-orange-100">
            K7M2
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================================
 * CẢNH 4 (28s – 38s): Bảng xếp hạng & Vinh danh UEH
 * ========================================================================== */
function Scene4Leaderboard({ t }: { t: number }) {
  const localT = t - 28; // 0..10s
  const showSilver = localT >= 1.0;
  const showGold = localT >= 2.2;
  const showBronze = localT >= 3.8;
  const unlockedTierIdx = Math.min(RANK_TIERS.length - 1, Math.floor(localT / 1.7));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-4xl flex flex-col items-center gap-2 sm:gap-4"
    >
      {/* Header + Google Cloud Sync Badge */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300" />
          <h2 className="text-sm sm:text-xl md:text-2xl font-extrabold text-white">
            Bảng xếp hạng & <span className="text-amber-300">Vinh danh UEH</span>
          </h2>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/35 text-sky-200 text-[10px] sm:text-xs font-bold">
          <Cloud className="w-3.5 h-3.5" />
          Google Cloud Sync
        </div>
      </div>

      {/* Animated Rising Top 3 Podium */}
      <div className="w-full flex items-end justify-center gap-2.5 sm:gap-5 h-28 sm:h-44 pt-3">
        {/* #2 Silver */}
        <div
          className={`flex flex-col items-center w-24 sm:w-36 transition-all duration-500 ${
            showSilver ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <span className="text-[10px] sm:text-xs font-bold text-slate-200 mb-1 truncate max-w-full">
            Minh Anh
          </span>
          <div className="w-full h-16 sm:h-24 rounded-t-xl bg-gradient-to-b from-slate-300/35 to-slate-500/20 border-t-2 border-x border-slate-300/60 flex flex-col items-center justify-center">
            <span className="text-sm sm:text-xl font-black text-slate-200">#2</span>
            <span className="text-[9px] sm:text-[11px] font-mono text-slate-300">2,480 XP</span>
          </div>
        </div>

        {/* #1 Gold Crown */}
        <div
          className={`flex flex-col items-center w-28 sm:w-44 transition-all duration-500 ${
            showGold ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="flex items-center gap-1 text-amber-300 mb-0.5">
            <Crown className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-300" />
            <span className="text-[10px] sm:text-xs font-extrabold">Bạn (UEH)</span>
          </div>
          <div className="w-full h-22 sm:h-32 rounded-t-xl bg-gradient-to-b from-amber-300/40 via-amber-500/25 to-orange-500/15 border-t-2 border-x border-amber-300 shadow-[0_0_25px_rgba(251,191,36,0.25)] flex flex-col items-center justify-center">
            <span className="text-lg sm:text-2xl font-black text-amber-200">#1</span>
            <span className="text-[10px] sm:text-xs font-mono font-bold text-amber-100">
              3,150 XP
            </span>
          </div>
        </div>

        {/* #3 Bronze */}
        <div
          className={`flex flex-col items-center w-24 sm:w-36 transition-all duration-500 ${
            showBronze ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <span className="text-[10px] sm:text-xs font-bold text-orange-200 mb-1 truncate max-w-full">
            Gia Huy
          </span>
          <div className="w-full h-12 sm:h-20 rounded-t-xl bg-gradient-to-b from-orange-400/35 to-amber-700/20 border-t-2 border-x border-orange-400/60 flex flex-col items-center justify-center">
            <span className="text-sm sm:text-xl font-black text-orange-200">#3</span>
            <span className="text-[9px] sm:text-[11px] font-mono text-orange-200/90">2,190 XP</span>
          </div>
        </div>
      </div>

      {/* 5-Tier Rank Strip */}
      <div className="w-full rounded-xl bg-slate-900/75 border border-white/10 p-2 sm:p-3">
        <div className="flex items-center justify-between gap-1 sm:gap-2 overflow-x-auto no-scrollbar">
          {RANK_TIERS.map((tier, idx) => {
            const unlocked = idx <= unlockedTierIdx;
            const current = idx === unlockedTierIdx;
            return (
              <div
                key={tier.name}
                className={`flex-1 min-w-0 flex items-center justify-center gap-1 px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-lg border transition-all duration-300 ${
                  current
                    ? `bg-gradient-to-r ${tier.color} text-slate-950 border-white/60 font-black scale-[1.03] shadow-md`
                    : unlocked
                    ? 'bg-white/10 border-emerald-400/35 text-emerald-100 font-bold'
                    : 'bg-white/5 border-white/10 text-slate-500 font-medium'
                }`}
              >
                <Award className="w-3 h-3 shrink-0 hidden sm:inline" />
                <span className="text-[9px] sm:text-[11px] truncate">{tier.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

/* ============================================================================
 * CẢNH 5 (38s – 48s): Outro & Link trang web
 * ========================================================================== */
function Scene5Outro({
  copied,
  onCopyUrl,
  onStartNow,
}: {
  t: number;
  copied: boolean;
  onCopyUrl: () => void;
  onStartNow: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-3xl flex flex-col items-center text-center gap-2 sm:gap-3.5"
    >
      {/* Party Foxy Mascot */}
      <div className="relative flex items-center justify-center">
        <div className="absolute w-24 h-24 sm:w-36 sm:h-36 rounded-full bg-gradient-to-tr from-emerald-400/45 via-amber-300/35 to-orange-400/45 blur-2xl animate-pulse" />
        <div className="scale-75 sm:scale-100">
          <FoxyMascot mood="party" size={100} showAura />
        </div>
      </div>

      <div>
        <h2 className="text-base sm:text-2xl md:text-3xl font-black text-white tracking-tight">
          Chinh phục <span className="text-emerald-300">CTD2 UEH</span> ngay hôm nay!
        </h2>
        <p className="hidden sm:block text-xs sm:text-sm text-emerald-100/85 mt-0.5">
          Hoàn toàn miễn phí • Học mọi lúc, mọi nơi trên máy tính & điện thoại
        </p>
      </div>

      {/* Prominent High-Contrast URL Banner */}
      <div className="w-full max-w-lg rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 p-[2px] shadow-[0_0_32px_rgba(16,185,129,0.45)]">
        <div className="rounded-[14px] bg-white px-3 sm:px-5 py-2 sm:py-3 flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 shrink-0" />
          <span
            data-testid="promo-outro-url"
            className="text-xs sm:text-lg md:text-xl font-black tracking-tight text-slate-900 select-all"
          >
            {PROMO_URL}
          </span>
        </div>
      </div>

      {/* Action Buttons: Sao chép link & Bắt đầu ngay */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-0.5">
        <button
          type="button"
          onClick={onCopyUrl}
          className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
            copied
              ? 'bg-emerald-500/25 border-emerald-300 text-emerald-100'
              : 'bg-white/10 hover:bg-white/20 border-white/25 text-white'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300" />
              Đã sao chép!
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Sao chép link
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onStartNow}
          className="inline-flex items-center gap-1.5 px-4 sm:px-6 py-1.5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-gradient-to-r from-emerald-400 to-orange-400 hover:from-emerald-300 hover:to-orange-300 text-slate-950 shadow-lg transition-transform hover:scale-[1.03] cursor-pointer"
        >
          Bắt đầu ngay
          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </button>
      </div>
    </motion.div>
  );
}
