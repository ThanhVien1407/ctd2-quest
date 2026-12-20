import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import { formatTime } from './CustomAudioPlayer';
import type { DictationSentence } from './types';

interface DictationModeProps {
  sentences: DictationSentence[];
  onPlaySegment: (startSec: number, endSec: number) => void;
  onClaimSentenceXp: (sentenceId: string, accuracy: number) => number;
  onCompleteDictation: (avgAccuracy: number) => void;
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
  onClaimSentenceXp,
  onCompleteDictation,
  onUnlockTranscript,
}: DictationModeProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [xpBySentenceId, setXpBySentenceId] = useState<Record<string, number>>({});
  const [useTtsFallback, setUseTtsFallback] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCurrentIdx(0);
    setInputs({});
    setCheckedIds({});
    setXpBySentenceId({});
    setShowHint(false);
  }, [sentences]);

  const current = sentences[currentIdx] || sentences[0];
  const isChecked = current ? !!checkedIds[current.id] : false;

  // Auto-focus active input whenever switching sentences or unlocking for retry
  useEffect(() => {
    if (!current || isChecked) return;
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [current?.id, currentIdx, isChecked]);

  const speakViaWebSpeech = useCallback((text: string, rate = 0.92) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = rate;
    window.speechSynthesis.speak(u);
  }, []);

  const handlePlayCurrent = useCallback(
    (slow = false) => {
      if (!current) return;
      if (useTtsFallback || slow) {
        speakViaWebSpeech(current.textEn, slow ? 0.75 : 0.95);
      } else {
        onPlaySegment(current.startSec, current.endSec);
      }
    },
    [current, onPlaySegment, speakViaWebSpeech, useTtsFallback]
  );

  const resultsById = useMemo(() => {
    const map: Record<string, { tokens: DiffToken[]; accuracy: number }> = {};
    for (const s of sentences) {
      if (checkedIds[s.id]) {
        map[s.id] = computeWordDiff(s.textEn, inputs[s.id] || '');
      }
    }
    return map;
  }, [sentences, checkedIds, inputs]);

  const handleCheckCurrent = useCallback(() => {
    if (!current) return;
    const nextChecked = { ...checkedIds, [current.id]: true };
    setCheckedIds(nextChecked);

    const currAcc = computeWordDiff(current.textEn, inputs[current.id] || '').accuracy;
    if (currAcc >= 50) {
      const earned = onClaimSentenceXp(current.id, currAcc);
      setXpBySentenceId((prev) => ({ ...prev, [current.id]: earned }));
    } else {
      setXpBySentenceId((prev) => ({ ...prev, [current.id]: 0 }));
    }

    if (Object.keys(nextChecked).length === sentences.length) {
      const allAcc = sentences.map(
        (s) => computeWordDiff(s.textEn, inputs[s.id] || '').accuracy
      );
      const totalAvg = Math.round(
        allAcc.reduce((a, b) => a + b, 0) / Math.max(1, allAcc.length)
      );
      onCompleteDictation(totalAvg);
      onUnlockTranscript();
    }
  }, [checkedIds, current, inputs, onClaimSentenceXp, onCompleteDictation, onUnlockTranscript, sentences]);

  const handleAdvanceNext = useCallback(() => {
    if (currentIdx < sentences.length - 1) {
      setCurrentIdx((idx) => Math.min(sentences.length - 1, idx + 1));
      setShowHint(false);
    } else {
      // On last sentence, find first unchecked or loop back to sentence 1
      const firstUnchecked = sentences.findIndex((s) => !checkedIds[s.id]);
      setCurrentIdx(firstUnchecked >= 0 ? firstUnchecked : 0);
      setShowHint(false);
    }
  }, [checkedIds, currentIdx, sentences]);

  const handleRetryCurrent = () => {
    if (!current) return;
    setCheckedIds((prev) => {
      const copy = { ...prev };
      delete copy[current.id];
      return copy;
    });
  };

  // Global Shortcuts:
  // 1st Enter checks sentence (input becomes readOnly) -> 2nd Enter advances & auto-focuses next sentence
  // R replays sentence audio when checked/unfocused (Alt+R while typing)
  // H / Alt+H toggles keyword hint
  useStudyShortcuts({
    enabled: Boolean(current),
    onEnter: () => {
      if (!isChecked) {
        handleCheckCurrent();
      } else {
        handleAdvanceNext();
      }
    },
    onReplayAudio: () => handlePlayCurrent(false),
    onHint: () => {
      if (current?.hintKeywords && current.hintKeywords.length > 0) {
        setShowHint((h) => !h);
      }
    },
    onPrev: () => {
      if (currentIdx > 0) {
        setCurrentIdx((i) => Math.max(0, i - 1));
        setShowHint(false);
      }
    },
    onNext: () => {
      if (currentIdx < sentences.length - 1) {
        setCurrentIdx((i) => Math.min(sentences.length - 1, i + 1));
        setShowHint(false);
      }
    },
  });

  if (!current) return null;

  const currentResult = resultsById[current.id];
  const checkedCount = Object.keys(checkedIds).length;
  const avgAccuracy =
    checkedCount > 0
      ? Math.round(
          Object.values(resultsById).reduce((acc, r) => acc + r.accuracy, 0) / checkedCount
        )
      : 0;

  return (
    <div className="space-y-3">
      {/* Compact Header bar with sentence pills & replay mode toggle */}
      <div className="rounded-2xl bg-white border border-sky-200 px-3.5 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-2">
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
                className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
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

        <button
          type="button"
          onClick={() => setUseTtsFallback((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-bold border transition-all cursor-pointer ${
            useTtsFallback
              ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
              : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
          }`}
        >
          <Ear className="w-3.5 h-3.5" />
          <span>
            {useTtsFallback ? 'Phát: Web Speech TTS' : 'Phát: Mốc Audio gốc'}
          </span>
        </button>
      </div>

      {/* Main Dictation Card */}
      <div className="rounded-2xl bg-white border border-emerald-200/80 p-4 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-sky-100 text-sky-800 px-2.5 py-1 text-xs font-extrabold">
              Câu {currentIdx + 1} / {sentences.length}
            </span>
            <span className="text-xs font-mono font-semibold text-slate-500">
              {formatTime(current.startSec)} – {formatTime(current.endSec)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePlayCurrent(false)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white px-3 py-1.5 text-xs font-bold shadow-xs transition-all cursor-pointer"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer"
              title="Nghe đọc chậm rõ từng từ qua Web Speech API"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Chậm 0.78x</span>
            </button>

            {current.hintKeywords && current.hintKeywords.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-2.5 py-1.5 text-xs font-bold cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Gợi ý</span>
              </button>
            )}
          </div>
        </div>

        {showHint && current.hintKeywords && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-amber-50/80 border border-amber-200 px-3 py-2 text-xs">
            <span className="font-bold text-amber-800">Từ khóa trong câu:</span>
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

        {/* Auto-focused single-line / wide academic input supporting Enter -> Check -> Enter -> Next */}
        <div>
          <input
            ref={inputRef}
            type="text"
            value={inputs[current.id] || ''}
            readOnly={isChecked}
            onChange={(e) => {
              if (isChecked) return;
              setInputs((prev) => ({
                ...prev,
                [current.id]: e.target.value,
              }));
            }}
            placeholder="Gõ lại chính xác câu tiếng Anh bạn nghe được... (Nhấn Enter để kiểm tra)"
            className={`w-full rounded-xl border-2 px-3.5 py-3 text-sm font-medium outline-none transition-all ${
              isChecked
                ? 'border-emerald-300 bg-emerald-50/40 text-slate-800'
                : 'border-sky-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 bg-slate-50/40 focus:bg-white text-slate-900'
            }`}
          />
        </div>

        {/* Visual Word-by-Word Diff & Accuracy % */}
        {isChecked && currentResult && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5 select-text">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-extrabold ${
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
              {currentResult.accuracy >= 50 && (
                <span className="inline-flex items-center rounded-md bg-white border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                  {(xpBySentenceId[current.id] ?? 0) > 0
                    ? `+${xpBySentenceId[current.id]} XP`
                    : 'Ôn lại • +0 XP'}
                </span>
              )}

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-emerald-200 border border-emerald-400" />
                  Đúng
                </span>
                <span className="inline-flex items-center gap-1 text-sky-800">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sky-200 border border-sky-400" />
                  Thiếu/cần sửa
                </span>
                <span className="inline-flex items-center gap-1 text-rose-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-rose-200 border border-rose-400" />
                  Dư/sai
                </span>
              </div>
            </div>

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
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => {
                setCurrentIdx((i) => Math.max(0, i - 1));
                setShowHint(false);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Trước</span>
            </button>
            <button
              type="button"
              disabled={currentIdx === sentences.length - 1}
              onClick={() => {
                setCurrentIdx((i) => Math.min(sentences.length - 1, i + 1));
                setShowHint(false);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <span>Tiếp</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {checkedCount > 0 && (
              <span className="text-xs font-bold text-sky-700 mr-1">
                TB: {avgAccuracy}% ({checkedCount}/{sentences.length})
              </span>
            )}

            {isChecked ? (
              <>
                <button
                  type="button"
                  onClick={handleRetryCurrent}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 px-3 py-1.5 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Gõ lại</span>
                </button>
                {currentIdx < sentences.length - 1 && (
                  <button
                    type="button"
                    onClick={handleAdvanceNext}
                    className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 text-white px-4 py-1.5 text-xs font-extrabold shadow-xs cursor-pointer"
                  >
                    <span>Câu tiếp (Enter)</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={handleCheckCurrent}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 text-white px-4 py-1.5 text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Kiểm tra (Enter)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <ShortcutHintBar
        items={[
          'Enter: Kiểm tra / Sang câu tiếp',
          'Alt+R (đang gõ) hoặc R: Nghe lại câu',
          'Alt+H / H: Gợi ý từ khóa',
          '← / →: Câu trước / tiếp',
        ]}
      />
    </div>
  );
}
