import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';

export interface SegmentPlayRequest {
  requestId: number;
  startSec: number;
  endSec?: number;
}

interface CustomAudioPlayerProps {
  audioUrl: string;
  trackLabel: string;
  title: string;
  durationHint?: string; // e.g. "02:52"
  segmentRequest?: SegmentPlayRequest | null;
  replayRequest?: number;
  onSegmentEnd?: () => void;
}

const SPEED_OPTIONS = [0.75, 1, 1.25] as const;

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function parseDurationHint(hint?: string): number {
  if (!hint) return 0;
  const parts = hint.split(':').map((n) => Number(n));
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

export function CustomAudioPlayer({
  audioUrl,
  trackLabel,
  title,
  durationHint,
  segmentRequest,
  replayRequest,
  onSegmentEnd,
}: CustomAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(() => parseDurationHint(durationHint));
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState(false);

  // A-B Segment Loop state
  const [loopA, setLoopA] = useState<number | null>(null);
  const [loopB, setLoopB] = useState<number | null>(null);

  // One-shot segment stop time (used by Dictation sentence replay)
  const activeEndSecRef = useRef<number | null>(null);

  // Reset player state when track changes
  useEffect(() => {
    const audio = audioRef.current;
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(parseDurationHint(durationHint));
    setLoopA(null);
    setLoopB(null);
    setAudioError(false);
    activeEndSecRef.current = null;

    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.playbackRate = playbackRate;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl, durationHint]);

  // Keep playbackRate synced
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Handle external segment play request (Dictation / Transcript timestamp jump)
  useEffect(() => {
    if (!segmentRequest) return;
    const audio = audioRef.current;
    if (!audio) return;

    activeEndSecRef.current =
      typeof segmentRequest.endSec === 'number' ? segmentRequest.endSec : null;
    audio.currentTime = Math.max(0, segmentRequest.startSec);
    audio.playbackRate = playbackRate;
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [segmentRequest, playbackRate]);

  // Handle external shortcut replay request ('R' / 'Alt+R')
  useEffect(() => {
    if (!replayRequest) return;
    const audio = audioRef.current;
    if (!audio) return;
    activeEndSecRef.current = null;
    if (loopA !== null && loopB !== null) {
      audio.currentTime = loopA;
    } else if (audio.ended || audio.currentTime < 3) {
      audio.currentTime = 0;
    } else {
      audio.currentTime = Math.max(0, audio.currentTime - 5);
    }
    audio.playbackRate = playbackRate;
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setAudioError(true));
  }, [replayRequest, loopA, loopB, playbackRate]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    activeEndSecRef.current = null;

    if (audio.paused) {
      if (loopA !== null && loopB !== null && (audio.currentTime < loopA || audio.currentTime >= loopB)) {
        audio.currentTime = loopA;
      }
      audio.playbackRate = playbackRate;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setAudioError(true));
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [loopA, loopB, playbackRate]);

  const skipSeconds = useCallback(
    (delta: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      const maxDur = audio.duration && Number.isFinite(audio.duration) ? audio.duration : duration || 300;
      const next = Math.min(maxDur, Math.max(0, audio.currentTime + delta));
      audio.currentTime = next;
      setCurrentTime(next);
    },
    [duration]
  );

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    const audio = audioRef.current;
    activeEndSecRef.current = null;
    setCurrentTime(next);
    if (audio) {
      audio.currentTime = next;
    }
  };

  // Click 1 -> Set A, Click 2 -> Set B & loop, Click 3 -> Clear
  const handleToggleABLoop = () => {
    const now = audioRef.current ? audioRef.current.currentTime : currentTime;
    const maxDur = duration > 0 ? duration : 300;

    if (loopA === null) {
      setLoopA(now);
      setLoopB(null);
    } else if (loopB === null) {
      let a = loopA;
      let b = now;
      if (Math.abs(b - a) < 1.2) {
        b = Math.min(maxDur, a + 6);
      } else if (b < a) {
        [a, b] = [b, a];
      }
      setLoopA(a);
      setLoopB(b);
      if (audioRef.current) {
        audioRef.current.currentTime = a;
        if (audioRef.current.paused) {
          audioRef.current
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {});
        }
      }
    } else {
      setLoopA(null);
      setLoopB(null);
    }
  };

  const handleTimeUpdate = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const t = audio.currentTime;

    // Dictation / single-segment auto-pause
    if (activeEndSecRef.current !== null && t >= activeEndSecRef.current) {
      audio.pause();
      setIsPlaying(false);
      activeEndSecRef.current = null;
      onSegmentEnd?.();
      setCurrentTime(t);
      return;
    }

    // A-B Segment Loop check
    if (loopA !== null && loopB !== null && t >= loopB) {
      audio.currentTime = loopA;
      setCurrentTime(loopA);
      if (audio.paused) {
        audio.play().catch(() => {});
      }
      return;
    }

    setCurrentTime(t);
  };

  const effectiveDuration = duration > 0 ? duration : 180;
  const progressPct = Math.min(100, Math.max(0, (currentTime / effectiveDuration) * 100));
  const loopStartPct =
    loopA !== null ? Math.min(100, Math.max(0, (loopA / effectiveDuration) * 100)) : null;
  const loopEndPct =
    loopB !== null ? Math.min(100, Math.max(0, (loopB / effectiveDuration) * 100)) : null;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-sky-950 via-slate-900 to-emerald-950 text-white p-3.5 sm:p-4 shadow-lg shadow-sky-900/15 border border-sky-400/25">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        muted={isMuted}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
          e.currentTarget.playbackRate = playbackRate;
        }}
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onError={() => setAudioError(true)}
      />

      {/* Top info row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/20 border border-sky-400/30 px-2.5 py-1 text-xs font-bold tracking-wide text-sky-300 shrink-0">
            <span className="flex items-end gap-0.5 h-3">
              <span
                className={`w-0.5 bg-sky-400 rounded-full transition-all ${
                  isPlaying ? 'h-3 animate-pulse' : 'h-1.5'
                }`}
              />
              <span
                className={`w-0.5 bg-emerald-400 rounded-full transition-all ${
                  isPlaying ? 'h-2 animate-bounce' : 'h-2.5'
                }`}
              />
              <span
                className={`w-0.5 bg-sky-300 rounded-full transition-all ${
                  isPlaying ? 'h-3 animate-pulse' : 'h-1'
                }`}
              />
            </span>
            {trackLabel}
          </span>
          <h3 className="text-sm sm:text-base font-bold text-white truncate" title={title}>
            {title}
          </h3>
        </div>

        {/* Speed Selector Pills */}
        <div className="flex items-center gap-1 bg-white/10 rounded-xl p-1 border border-white/10">
          {SPEED_OPTIONS.map((spd) => {
            const active = playbackRate === spd;
            return (
              <button
                key={spd}
                type="button"
                onClick={() => setPlaybackRate(spd)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/40'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {spd}x
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Seek Bar with A-B visual overlay */}
      <div className="mb-3.5">
        <div className="relative h-3 flex items-center">
          {/* Base rail */}
          <div className="w-full h-2 rounded-full bg-slate-700/80 overflow-hidden relative">
            <div
              className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full transition-[width] duration-100"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* A-B Loop Highlight Segment */}
          {loopStartPct !== null && (
            <div
              className="absolute h-2.5 rounded-full bg-amber-400/45 border border-amber-300 pointer-events-none"
              style={{
                left: `${loopStartPct}%`,
                width:
                  loopEndPct !== null
                    ? `${Math.max(1.5, loopEndPct - loopStartPct)}%`
                    : '4px',
              }}
            />
          )}

          {/* Range input overlay */}
          <input
            type="range"
            min={0}
            max={effectiveDuration}
            step={0.1}
            value={Math.min(currentTime, effectiveDuration)}
            onChange={handleSeekChange}
            aria-label="Thanh tua âm thanh"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 mt-1">
          <span>{formatTime(currentTime)}</span>
          {loopA !== null && (
            <span className="text-amber-300 font-sans font-semibold">
              {loopB !== null
                ? `Đang lặp A–B: ${formatTime(loopA)} → ${formatTime(loopB)}`
                : `Điểm A: ${formatTime(loopA)} • Nhấn lần nữa để chốt B`}
            </span>
          )}
          <span>{duration > 0 ? formatTime(duration) : durationHint || '00:00'}</span>
        </div>
      </div>

      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {/* Rewind -5s */}
          <button
            type="button"
            onClick={() => skipSeconds(-5)}
            title="Lùi 5 giây (-5s)"
            className="inline-flex items-center gap-1 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 px-3 py-2 text-xs font-bold text-slate-100 border border-white/10 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-sky-300" />
            <span>-5s</span>
          </button>

          {/* Play / Pause */}
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 active:scale-95 px-5 py-2 text-sm font-bold text-white shadow-md shadow-sky-500/30 transition-all cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                <span>Tạm dừng</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Phát nghe</span>
              </>
            )}
          </button>

          {/* Forward +5s */}
          <button
            type="button"
            onClick={() => skipSeconds(5)}
            title="Tiến 5 giây (+5s)"
            className="inline-flex items-center gap-1 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 px-3 py-2 text-xs font-bold text-slate-100 border border-white/10 transition-all cursor-pointer"
          >
            <span>+5s</span>
            <RotateCw className="w-3.5 h-3.5 text-sky-300" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* A-B Segment Loop Button */}
          <button
            type="button"
            onClick={handleToggleABLoop}
            title="Nhấn lần 1 chọn A, lần 2 chọn B để lặp đoạn, lần 3 để hủy"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold border transition-all cursor-pointer ${
              loopA !== null && loopB !== null
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm shadow-amber-400/30'
                : loopA !== null
                ? 'bg-amber-500/25 text-amber-200 border-amber-400/50 animate-pulse'
                : 'bg-white/10 hover:bg-white/20 text-slate-200 border-white/10'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>
              {loopA === null
                ? 'Lặp đoạn A-B'
                : loopB === null
                ? `Chốt B (A=${formatTime(loopA)})`
                : `Xóa lặp (${formatTime(loopA)}–${formatTime(loopB)})`}
            </span>
          </button>

          {/* Mute toggle */}
          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            title={isMuted ? 'Bật tiếng' : 'Tắt tiếng'}
            className="inline-flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 p-2 text-slate-200 border border-white/10 transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {audioError && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-rose-500/20 border border-rose-400/30 px-3 py-2 text-xs text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
          <span>
            Không tải được file âm thanh <code>{audioUrl}</code>. Bạn vẫn có thể dùng nút đọc TTS câu ở chế độ Chép chính tả!
          </span>
        </div>
      )}
    </div>
  );
}
