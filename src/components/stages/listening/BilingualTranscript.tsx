import React, { useState } from 'react';
import {
  Columns2,
  Highlighter,
  Lock,
  Play,
  Rows3,
  Unlock,
} from 'lucide-react';
import { formatTime } from './CustomAudioPlayer';
import type { TranscriptParagraph } from './types';

interface BilingualTranscriptProps {
  unlocked: boolean;
  onForceUnlock: () => void;
  paragraphs: TranscriptParagraph[];
  onSeekTo: (timestampSec: number) => void;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedText(text: string, keywords: string[], showHighlights: boolean) {
  if (!showHighlights || !keywords || keywords.length === 0) {
    return text;
  }

  const validKeywords = Array.from(
    new Set(keywords.map((k) => k.trim()).filter((k) => k.length > 0))
  ).sort((a, b) => b.length - a.length);

  if (validKeywords.length === 0) return text;

  const pattern = new RegExp(`(${validKeywords.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return parts.map((part, idx) => {
    const isMatch = validKeywords.some((kw) => kw.toLowerCase() === part.toLowerCase());
    if (!isMatch) {
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    }
    return (
      <mark
        key={idx}
        title="Từ khóa đáp án xuất hiện trong câu hỏi"
        className="rounded-md bg-sky-100/90 text-sky-950 font-bold px-1.5 py-0.5 border-b-2 border-sky-400"
      >
        {part}
      </mark>
    );
  });
}

export function BilingualTranscript({
  unlocked,
  onForceUnlock,
  paragraphs,
  onSeekTo,
}: BilingualTranscriptProps) {
  const [layout, setLayout] = useState<'side-by-side' | 'stacked'>('side-by-side');
  const [highlightKeywords, setHighlightKeywords] = useState(true);

  if (!unlocked) {
    return (
      <div className="rounded-2xl bg-white/90 border border-dashed border-sky-300 p-5 sm:p-6 text-center space-y-3 shadow-xs">
        <div className="mx-auto w-11 h-11 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </div>
        <div className="space-y-1 max-w-lg mx-auto">
          <h4 className="text-sm sm:text-base font-extrabold text-slate-800">
            Transcript Song Ngữ Anh – Việt đang khóa
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Hoàn thành bài tập và nhấn <strong>Nộp bài &amp; Mở Transcript</strong> để mở khóa toàn bộ lời thoại song ngữ EN–VI kèm đánh dấu vị trí từ khóa đáp án!
          </p>
        </div>
        <button
          type="button"
          onClick={onForceUnlock}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 px-4 py-2 text-xs font-bold transition-all cursor-pointer"
        >
          <Unlock className="w-3.5 h-3.5" />
          <span>Mở khóa Transcript ngay để đối chiếu</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-emerald-200/90 p-5 sm:p-6 shadow-sm space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-100 text-emerald-800 px-2.5 py-1 text-xs font-extrabold">
            <Unlock className="w-3.5 h-3.5" />
            Transcript Song Ngữ EN–VI
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Bôi đen từ tiếng Anh bất kỳ để dịch nhanh &amp; lưu vào Sổ từ!
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHighlightKeywords((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
              highlightKeywords
                ? 'bg-sky-100 text-sky-900 border-sky-300'
                : 'bg-slate-50 text-slate-600 border-slate-200'
            }`}
          >
            <Highlighter className="w-3.5 h-3.5 text-sky-600" />
            <span>Từ khóa đáp án</span>
          </button>

          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setLayout('side-by-side')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                layout === 'side-by-side'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Song song</span>
            </button>
            <button
              type="button"
              onClick={() => setLayout('stacked')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold cursor-pointer ${
                layout === 'stacked'
                  ? 'bg-white text-sky-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Rows3 className="w-3.5 h-3.5" />
              <span>Xếp chồng</span>
            </button>
          </div>
        </div>
      </div>

      {/* Transcript Paragraphs — fully compatible with global mouse text selection */}
      <div className="space-y-3 select-text">
        {paragraphs.map((p) => (
          <div
            key={p.id}
            className="rounded-xl bg-slate-50/70 hover:bg-sky-50/30 border border-slate-200/70 p-4 transition-colors"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSeekTo(p.timestampSec)}
                  title="Nhảy tới mốc thời gian này trên Audio Player"
                  className="inline-flex items-center gap-1 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-800 px-2 py-0.5 text-xs font-mono font-bold transition-colors cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" />
                  {formatTime(p.timestampSec)}
                </button>
                {p.speaker && (
                  <span className="text-xs font-extrabold text-slate-700">{p.speaker}</span>
                )}
              </div>

              {highlightKeywords && p.answerKeywords.length > 0 && (
                <div className="flex flex-wrap items-center gap-1">
                  {p.answerKeywords.slice(0, 4).map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 text-[10px] font-bold text-sky-700"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {layout === 'side-by-side' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <p className="text-sm text-slate-900 leading-relaxed">
                  {renderHighlightedText(p.en, p.answerKeywords, highlightKeywords)}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed md:border-l md:border-slate-200/80 md:pl-3.5">
                  {p.vi}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <p className="text-sm text-slate-900 leading-relaxed">
                  {renderHighlightedText(p.en, p.answerKeywords, highlightKeywords)}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed pl-3 border-l-2 border-emerald-300">
                  {p.vi}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
