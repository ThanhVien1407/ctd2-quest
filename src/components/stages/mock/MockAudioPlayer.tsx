import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FileText,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Square,
  Volume2,
} from 'lucide-react';
import type { MockListeningSection } from '../../../data/mockTests';
import { formatClock } from './mockGrading';

interface MockAudioPlayerProps {
  section: MockListeningSection;
  unlockTranscript: boolean;
}

const SPEED_OPTIONS = [0.75, 1, 1.25] as const;

export function MockAudioPlayer({ section, unlockTranscript }: MockAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);

  // Web Speech API fallback state when LMS Sample Test has ttsScript instead of local .m4a
  const sentences = useMemo(() => {
    if (!section.ttsScript) return [];
    return section.ttsScript
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [section.ttsScript]);

  const [ttsSentenceIdx, setTtsSentenceIdx] = useState(0);
  const ttsActiveRef = useRef(false);
  const speedRef = useRef(speed);
  speedRef.current = speed;

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setTtsSentenceIdx(0);
    ttsActiveRef.current = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    return () => {
      ttsActiveRef.current = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [section.id]);

  const speakFromIndex = (startIndex: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    if (startIndex >= sentences.length) {
      ttsActiveRef.current = false;
      setIsPlaying(false);
      setTtsSentenceIdx(0);
      return;
    }

    ttsActiveRef.current = true;
    setTtsSentenceIdx(startIndex);
    setIsPlaying(true);

    const utter = new SpeechSynthesisUtterance(sentences[startIndex]);
    utter.lang = 'en-US';
    utter.rate = speedRef.current;

    utter.onend = () => {
      if (!ttsActiveRef.current) return;
      const next = startIndex + 1;
      if (next < sentences.length) {
        speakFromIndex(next);
      } else {
        ttsActiveRef.current = false;
        setIsPlaying(false);
        setTtsSentenceIdx(0);
      }
    };

    utter.onerror = () => {
      ttsActiveRef.current = false;
      setIsPlaying(false);
    };

    window.speechSynthesis.speak(utter);
  };

  const handleTogglePlay = () => {
    if (section.audioUrl) {
      const el = audioRef.current;
      if (!el) return;
      if (isPlaying) {
        el.pause();
        setIsPlaying(false);
      } else {
        el.playbackRate = speed;
        void el.play();
        setIsPlaying(true);
      }
      return;
    }

    // TTS Lecture playback
    if (isPlaying) {
      ttsActiveRef.current = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
    } else {
      speakFromIndex(ttsSentenceIdx);
    }
  };

  const handleStopTts = () => {
    ttsActiveRef.current = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setTtsSentenceIdx(0);
  };

  const handleSeekOffset = (deltaSec: number) => {
    if (section.audioUrl && audioRef.current) {
      const el = audioRef.current;
      const next = Math.max(0, Math.min(el.duration || 0, el.currentTime + deltaSec));
      el.currentTime = next;
      setCurrentTime(next);
      return;
    }

    if (sentences.length > 0) {
      const step = deltaSec > 0 ? 1 : -1;
      const nextIdx = Math.max(0, Math.min(sentences.length - 1, ttsSentenceIdx + step));
      setTtsSentenceIdx(nextIdx);
      if (isPlaying) {
        speakFromIndex(nextIdx);
      }
    }
  };

  const handleSpeedChange = (nextSpeed: number) => {
    setSpeed(nextSpeed);
    speedRef.current = nextSpeed;
    if (section.audioUrl && audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    } else if (isPlaying && sentences.length > 0) {
      speakFromIndex(ttsSentenceIdx);
    }
  };

  return (
    <div className="sticky top-16 z-20 rounded-2xl border border-rose-200/90 bg-white/95 backdrop-blur-md p-4 shadow-sm transition-shadow">
      {section.audioUrl && (
        <audio
          ref={audioRef}
          src={section.audioUrl}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onEnded={() => setIsPlaying(false)}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500 text-white shadow-sm">
            <Headphones className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
                {section.title}
              </span>
              {section.audioUrl ? (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Audio gốc • {section.durationLabel || 'M4A'}
                </span>
              ) : (
                <span className="rounded-full bg-[#FFF7ED] border border-[#FDBA74]/60 px-2 py-0.5 text-[11px] font-semibold text-[#C2410C]">
                  Giọng đọc bài giảng LMS • {section.durationLabel || 'Talk'}
                </span>
              )}
            </div>
            <h4 className="text-sm font-bold text-slate-800">{section.topic}</h4>
          </div>
        </div>

        {/* Speed Selector Pills */}
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {SPEED_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleSpeedChange(opt)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                speed === opt
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {opt}x
            </button>
          ))}
        </div>
      </div>

      {/* Controls & Progress */}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSeekOffset(-5)}
            title={section.audioUrl ? 'Lùi 5 giây' : 'Câu trước'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-rose-300 hover:text-rose-600"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            className="flex h-10 items-center gap-2 rounded-xl bg-rose-500 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-rose-600 cursor-pointer"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            <span>{isPlaying ? 'Tạm dừng' : 'Phát bài nghe'}</span>
          </button>

          {!section.audioUrl && isPlaying && (
            <button
              type="button"
              onClick={handleStopTts}
              title="Dừng hẳn"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-rose-300 hover:text-rose-600"
            >
              <Square className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSeekOffset(5)}
            title={section.audioUrl ? 'Tua 5 giây' : 'Câu tiếp'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-rose-300 hover:text-rose-600"
          >
            <RotateCw className="h-4 w-4" />
          </button>
        </div>

        {section.audioUrl ? (
          <div className="flex min-w-[200px] flex-1 items-center gap-2.5">
            <span className="w-11 text-right font-mono text-xs font-semibold text-slate-600">
              {formatClock(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              onChange={(e) => {
                const val = Number(e.target.value);
                setCurrentTime(val);
                if (audioRef.current) {
                  audioRef.current.currentTime = val;
                }
              }}
              className="h-2 flex-1 cursor-pointer accent-rose-500"
            />
            <span className="w-11 font-mono text-xs text-slate-500">
              {duration > 0 ? formatClock(duration) : section.durationLabel || '00:00'}
            </span>
          </div>
        ) : (
          <div className="flex min-w-[200px] flex-1 items-center gap-2.5">
            <Volume2 className="h-4 w-4 shrink-0 text-rose-500" />
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-rose-500 transition-all duration-300"
                style={{
                  width: `${
                    sentences.length > 0
                      ? Math.round(((ttsSentenceIdx + (isPlaying ? 1 : 0)) / sentences.length) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
            <span className="font-mono text-xs font-semibold text-slate-600">
              Câu {Math.min(sentences.length, ttsSentenceIdx + 1)}/{sentences.length || 1}
            </span>
          </div>
        )}
      </div>

      <p className="mt-2.5 text-xs text-slate-600">{section.instruction}</p>

      {/* Post-submission Unlockable Bilingual Transcript */}
      {unlockTranscript && (
        <div className="mt-3 border-t border-rose-100 pt-3">
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{showTranscript ? 'Ẩn Transcript song ngữ' : 'Xem Transcript song ngữ EN–VI'}</span>
            {showTranscript ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          {showTranscript && (
            <div className="mt-2.5 max-h-52 overflow-y-auto grid gap-3 md:grid-cols-2 pr-1">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  English Transcript
                </div>
                <p className="text-xs leading-relaxed text-slate-700">{section.transcriptEn}</p>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
                <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-teal-700">
                  Bản dịch Tiếng Việt
                </div>
                <p className="text-xs leading-relaxed text-slate-700">{section.transcriptVi}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
