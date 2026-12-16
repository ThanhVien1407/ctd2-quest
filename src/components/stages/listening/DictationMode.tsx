import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Ear,
  Eye,
  Headphones,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { formatTime } from './CustomAudioPlayer';
import type { DictationSentence } from './types';

interface DictationModeProps {
  sentences: DictationSentence[];
  onPlaySegment: (startSec: number, endSec: number) => void;
  onCompleteDictation: (avgAccuracy: number, earnedXp: number) => void;
  onUnlockTranscript: () => void;
}

interface DiffToken {
  kind: 'match' | 'missing' | 'extra';
  display: string;
}

function cleanWord(w: string): string {
  return w
    .toLowerCase()
    .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
}

function computeWordDiff(targetText: string, userText: string): {
  tokens: DiffToken[];
  accuracy: number;
} {
  const targetRaw = targetText.trim().split(/\s+/).filter(Boolean);
  const userRaw = userText.trim().split(/\s+/).filter(Boolean);

  const tNorm = targetRaw.map(cleanWord);
  const uNorm = userRaw.map(cleanWord);

  const m = tNorm.length;
  const n = uNorm.length;

  if (m === 0) return { tokens: [], accuracy: 100 };

  // LCS dynamic programming table
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (tNorm[i] && tNorm[i] === uNorm[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const tokens: DiffToken[] = [];
  let i = 0;
  let j = 0;
  let matchedCount = 0;

  while (i < m && j < n) {
    if (tNorm[i] && tNorm[i] === uNorm[j]) {
      tokens.push({ kind: 'match', display: targetRaw[i] });
      matchedCount++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      tokens.push({ kind: 'missing', display: targetRaw[i] });
      i++;
    } else {
      tokens.push({ kind: 'extra', display: userRaw[j] });
      j++;
    }
  }
  while (i < m) {
    tokens.push({ kind: 'missing', display: targetRaw[i] });
    i++;
  }
  while (j < n) {
    tokens.push({ kind: 'extra', display: userRaw[j] });
    j++;
  }

  const extraPenalty = Math.max(0, n - matchedCount) * 0.25;
  const rawScore = Math.max(0, ((matchedCount - extraPenalty) / m) * 100);
  const accuracy = matchedCount === m && n === m ? 100 : Math.min(99, Math.round(rawScore));

  return { tokens, accuracy };
}

export function DictationMode({
  sentences,
  onPlaySegment,
  onCompleteDictation,
  onUnlockTranscript,
}: DictationModeProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [useTtsFallback, setUseTtsFallback] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setCurrentIdx(0);
    setInputs({});
    setCheckedIds({});
    setShowHint(false);
  }, [sentences]);

  const current = sentences[currentIdx] || sentences[0];

  const speakViaWebSpeech = (text: string, rate = 0.92) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = rate;
    window.speechSynthesis.speak(u);
  };

  const handlePlayCurrent = (slow = false) => {
    if (!current) return;
    if (useTtsFallback || slow) {
      speakViaWebSpeech(current.textEn, slow ? 0.75 : 0.95);
    } else {
      onPlaySegment(current.startSec, current.endSec);
    }
  };

  const resultsById = useMemo(() => {
    const map: Record<string, { tokens: DiffToken[]; accuracy: number }> = {};
    for (const s of sentences) {
      if (checkedIds[s.id]) {
        map[s.id] = computeWordDiff(s.textEn, inputs[s.id] || '');
      }
    }
    return map;
  }, [sentences, checkedIds, inputs]);

  if (!current) return null;

  const isChecked = !!checkedIds[current.id];
  const currentResult = resultsById[current.id];

  const checkedCount = Object.keys(checkedIds).length;
  const avgAccuracy =
    checkedCount > 0
      ? Math.round(
          Object.values(resultsById).reduce((acc, r) => acc + r.accuracy, 0) / checkedCount
        )
      : 0;

  const handleCheckCurrent = () => {
    const nextChecked = { ...checkedIds, [current.id]: true };
    setCheckedIds(nextChecked);

    if (Object.keys(nextChecked).length === sentences.length) {
      const allAcc = sentences.map((s) =>
        computeWordDiff(s.textEn, inputs[s.id] || '').accuracy
      );
      const totalAvg = Math.round(allAcc.reduce((a, b) => a + b, 0) / Math.max(1, allAcc.length));
      onCompleteDictation(totalAvg, Math.max(20, Math.round(totalAvg * 0.4)));
      onUnlockTranscript();
    }
  };

  const handleRetryCurrent = () => {
    setCheckedIds((prev) => {
      const copy = { ...prev };
      delete copy[current.id];
      return copy;
    });
  };

  return (
    <div className="space-y-4">
      {/* Header bar with sentence pills & replay mode toggle */}
      <div className="rounded-2xl bg-white border border-sky-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {sentences.map((s, idx) => {
            const done = !!checkedIds[s.id];
            const acc = resultsById[s.id]?.accuracy ?? 0;
            const active = idx === currentIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setCurrentIdx(idx);
                  setShowHint(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                    : done
                    ? acc >= 80
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                      : 'bg-amber-50 text-amber-800 border-amber-300'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-sky-300'
                }`}
              >
                Câu {idx + 1} {done ? `(${acc}%)` : ''}
              </button>
            );
          })}
        </div>

        {/* Toggle between Audio Track Timestamp Replay and Fine-grained Web Speech TTS */}
        <button
          type="button"
          onClick={() => setUseTtsFallback((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
            useTtsFallback
              ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
              : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
          }`}
        >
          <Ear className="w-3.5 h-3.5" />
          <span>
            {useTtsFallback
              ? 'Chế độ phát: Giọng đọc từng câu (Web Speech TTS)'
              : 'Chế độ phát: Cắt theo mốc Audio gốc'}
          </span>
        </button>
      </div>

      {/* Main Dictation Card */}
      <div className="rounded-2xl bg-white border border-emerald-200/80 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-sky-100 text-sky-800 px-2.5 py-1 text-xs font-extrabold">
              Câu {currentIdx + 1} / {sentences.length}
            </span>
            <span className="text-xs font-mono font-semibold text-slate-500">
              Mốc Audio: {formatTime(current.startSec)} – {formatTime(current.endSec)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePlayCurrent(false)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white px-3.5 py-2 text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>
                {useTtsFallback
                  ? 'Nghe câu (TTS 1x)'
                  : `Phát đoạn ${formatTime(current.startSec)}–${formatTime(current.endSec)}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => speakViaWebSpeech(current.textEn, 0.78)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 px-3 py-2 text-xs font-bold transition-all cursor-pointer"
              title="Nghe đọc chậm rõ từng từ qua Web Speech API"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Đọc chậm 0.78x</span>
            </button>

            {current.hintKeywords && current.hintKeywords.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-2 text-xs font-bold cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Gợi ý từ khóa</span>
              </button>
            )}
          </div>
        </div>

        {showHint && current.hintKeywords && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-amber-50/80 border border-amber-200 px-3 py-2 text-xs">
            <span className="font-bold text-amber-800">Từ khóa xuất hiện trong câu:</span>
            {current.hintKeywords.map((kw) => (
              <span
                key={kw}
                className="rounded-md bg-white border border-amber-300 px-2 py-0.5 font-semibold text-amber-900"
              >
                {kw}
              </span>
            ))}
          </div>
        )}

        {/* User textarea */}
        <div>
          <textarea
            rows={3}
            value={inputs[current.id] || ''}
            disabled={isChecked}
            onChange={(e) =>
              setInputs((prev) => ({
                ...prev,
                [current.id]: e.target.value,
              }))
            }
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !isChecked) {
                e.preventDefault();
                handleCheckCurrent();
              }
            }}
            placeholder="Gõ lại chính xác câu tiếng Anh bạn nghe được... (Nhấn Ctrl + Enter để kiểm tra nhanh)"
            className="w-full rounded-xl border-2 border-sky-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 bg-slate-50/40 focus:bg-white p-3.5 text-sm font-medium text-slate-800 outline-none transition-all resize-none disabled:opacity-80"
          />
        </div>

        {/* Visual Word-by-Word Diff & Accuracy % */}
        {isChecked && currentResult && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-3 select-text">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-extrabold ${
                    currentResult.accuracy >= 85
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : currentResult.accuracy >= 60
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-rose-100 text-rose-800 border border-rose-300'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Độ chính xác: {currentResult.accuracy}%
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-200 border border-emerald-400" />
                  Đúng
                </span>
                <span className="inline-flex items-center gap-1 text-sky-800">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sky-200 border border-sky-400" />
                  Từ thiếu/cần sửa
                </span>
                <span className="inline-flex items-center gap-1 text-rose-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-rose-200 border border-rose-400" />
                  Từ gõ dư/sai
                </span>
              </div>
            </div>

            {/* Word-by-word diff tokens */}
            <div className="flex flex-wrap gap-1.5 leading-relaxed">
              {currentResult.tokens.map((tok, tIdx) => {
                if (tok.kind === 'match') {
                  return (
                    <span
                      key={tIdx}
                      className="rounded-md bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-sm font-bold text-emerald-900"
                    >
                      {tok.display}
                    </span>
                  );
                }
                if (tok.kind === 'missing') {
                  return (
                    <span
                      key={tIdx}
                      className="rounded-md bg-sky-100 border border-sky-300 px-2 py-0.5 text-sm font-bold text-sky-900 underline decoration-sky-500"
                    >
                      {tok.display}
                    </span>
                  );
                }
                return (
                  <span
                    key={tIdx}
                    className="rounded-md bg-rose-100 border border-rose-300 px-2 py-0.5 text-sm font-semibold text-rose-700 line-through"
                  >
                    {tok.display}
                  </span>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-200/80 space-y-1">
              <p className="text-xs font-bold text-slate-700">
                Câu chuẩn: <span className="font-semibold text-slate-900">{current.textEn}</span>
              </p>
              <p className="text-xs text-slate-600">
                Nghĩa Việt: <span className="italic">{current.translationVi}</span>
              </p>
            </div>
          </div>
        )}

        {/* Bottom navigation & Check controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => {
                setCurrentIdx((i) => Math.max(0, i - 1));
                setShowHint(false);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Câu trước</span>
            </button>
            <button
              type="button"
              disabled={currentIdx === sentences.length - 1}
              onClick={() => {
                setCurrentIdx((i) => Math.min(sentences.length - 1, i + 1));
                setShowHint(false);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 px-3 py-2 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <span>Câu tiếp</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {checkedCount > 0 && (
              <span className="text-xs font-bold text-sky-700 mr-1">
                Trung bình: {avgAccuracy}% ({checkedCount}/{sentences.length} câu)
              </span>
            )}

            {isChecked ? (
              <button
                type="button"
                onClick={handleRetryCurrent}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-white px-4 py-2 text-xs font-bold shadow-xs cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Chép lại câu này</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCheckCurrent}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 text-white px-4 py-2 text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Kiểm tra chính tả</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
