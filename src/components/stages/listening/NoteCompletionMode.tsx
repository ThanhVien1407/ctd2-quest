import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
  XCircle,
} from 'lucide-react';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import type { XpClaimItem } from '../../../types/app';
import type { NoteBlankItem, NoteCompletionExercise } from './types';

interface NoteCompletionModeProps {
  unit: 2 | 4 | 6;
  trackId: string;
  exercises: NoteCompletionExercise[];
  preferExtraFirst?: boolean;
  onReplayTrackAudio: () => void;
  onRecordMistake: (payload: {
    unit: number;
    questionType: string;
    prompt: string;
    userAnswer: string;
    correctAnswer: string;
    explanation: string;
  }) => void;
  onCompleteExercise: (scorePct: number, claimItems: XpClaimItem[]) => number;
  onUnlockTranscript: () => void;
  onAskAi: (prompt: string, contextText?: string) => void;
}

export function countAcademicWords(input: string): number {
  const trimmed = input.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[.,;!?]+$/g, '')
    .replace(/,/g, '')
    .replace(/\s+/g, ' ');
}

function isBlankCorrect(userRaw: string, blank: NoteBlankItem, maxWords: number): boolean {
  const wc = countAcademicWords(userRaw);
  if (wc === 0 || wc > maxWords) return false;
  const normUser = normalizeAnswer(userRaw);
  return blank.acceptedAnswers.some((ans) => normalizeAnswer(ans) === normUser);
}

function collectAllBlanks(exercise: NoteCompletionExercise): NoteBlankItem[] {
  const list: NoteBlankItem[] = [];
  for (const sec of exercise.sections) {
    for (const item of sec.items) {
      if (item.type === 'blank') {
        list.push(item.blank);
      } else if (item.type === 'multi-blank') {
        for (const seg of item.segments) {
          if (seg.kind === 'blank') {
            list.push(seg.blank);
          }
        }
      }
    }
  }
  return list;
}

export function NoteCompletionMode({
  unit,
  trackId,
  exercises,
  preferExtraFirst = false,
  onReplayTrackAudio,
  onRecordMistake,
  onCompleteExercise,
  onUnlockTranscript,
  onAskAi,
}: NoteCompletionModeProps) {
  const [activeIdx, setActiveIdx] = useState<number>(() =>
    preferExtraFirst && exercises.length > 1 ? 1 : 0
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [focusedBlankId, setFocusedBlankId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [lastEarnedXp, setLastEarnedXp] = useState<number | null>(null);
  const [isSpeakingTts, setIsSpeakingTts] = useState(false);
  const [ttsRate, setTtsRate] = useState<number>(0.95);
  const [showMiniTranscript, setShowMiniTranscript] = useState(false);

  const blankRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    setActiveIdx(preferExtraFirst && exercises.length > 1 ? 1 : 0);
  }, [exercises, preferExtraFirst]);

  const exercise = exercises[Math.min(activeIdx, exercises.length - 1)] || exercises[0];
  const allBlanks = useMemo(() => (exercise ? collectAllBlanks(exercise) : []), [exercise]);

  const focusFirstBlank = useCallback(
    (blanks: NoteBlankItem[]) => {
      const firstId = blanks[0]?.id;
      if (!firstId) return;
      setFocusedBlankId(firstId);
      window.requestAnimationFrame(() => {
        blankRefs.current[firstId]?.focus({ preventScroll: true });
      });
    },
    []
  );

  // Reset & auto-focus first blank whenever exercise changes
  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setLastEarnedXp(null);
    setShowMiniTranscript(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeakingTts(false);
    focusFirstBlank(allBlanks);
  }, [exercise?.id, allBlanks, focusFirstBlank]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleToggleTtsLecture = useCallback(() => {
    if (
      !exercise?.ttsLectureScript ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    if (isSpeakingTts) {
      window.speechSynthesis.cancel();
      setIsSpeakingTts(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(exercise.ttsLectureScript);
    utter.lang = 'en-US';
    utter.rate = ttsRate;
    utter.onend = () => setIsSpeakingTts(false);
    utter.onerror = () => setIsSpeakingTts(false);
    setIsSpeakingTts(true);
    window.speechSynthesis.speak(utter);
  }, [exercise?.ttsLectureScript, isSpeakingTts, ttsRate]);

  const handleSubmit = useCallback(() => {
    if (!exercise || submitted) return;
    setSubmitted(true);

    let correctCount = 0;
    const claimItems: XpClaimItem[] = [];
    for (const b of allBlanks) {
      const userVal = answers[b.id] || '';
      const ok = isBlankCorrect(userVal, b, exercise.maxWords);
      if (ok) {
        correctCount++;
        claimItems.push({
          xpKey: `listening:${unit}:${trackId}:note:${exercise.id}:${b.id}`,
          amount: 6,
        });
      } else {
        const afterFormatted = b.afterText
          ? /^[.,;:!?)]/.test(b.afterText)
            ? b.afterText
            : ` ${b.afterText}`
          : '';
        const promptText = `${b.beforeText ? `${b.beforeText} ` : ''}(${b.number}) ______${afterFormatted}`.trim();
        onRecordMistake({
          unit,
          questionType: `Listening Note Completion (${exercise.ruleLabel})`,
          prompt: promptText,
          userAnswer: userVal.trim() || '(Bỏ trống)',
          correctAnswer: b.displayAnswer,
          explanation: b.explanationVi,
        });
      }
    }

    const pct = allBlanks.length > 0 ? Math.round((correctCount / allBlanks.length) * 100) : 100;
    const earned = onCompleteExercise(pct, claimItems);
    setLastEarnedXp(earned);
    if (exercise.ttsLectureScript) {
      setShowMiniTranscript(true);
    }
    onUnlockTranscript();
  }, [
    allBlanks,
    answers,
    exercise,
    onCompleteExercise,
    onRecordMistake,
    onUnlockTranscript,
    submitted,
    trackId,
    unit,
  ]);

  const handleReset = useCallback(() => {
    setAnswers({});
    setSubmitted(false);
    setLastEarnedXp(null);
    setShowMiniTranscript(false);
    focusFirstBlank(allBlanks);
  }, [allBlanks, focusFirstBlank]);

  // Global Shortcuts:
  // Enter inside a blank moves focus to next blank, or submits on last blank; when submitted, Enter moves to next set or resets!
  // R / Alt+R replays TTS mini-lecture or main track audio
  useStudyShortcuts({
    enabled: Boolean(exercise),
    onEnter: () => {
      if (!submitted) {
        const idx = allBlanks.findIndex((b) => b.id === focusedBlankId);
        if (idx >= 0 && idx < allBlanks.length - 1) {
          const nextBlank = allBlanks[idx + 1];
          setFocusedBlankId(nextBlank.id);
          blankRefs.current[nextBlank.id]?.focus();
        } else {
          handleSubmit();
        }
      } else if (activeIdx < exercises.length - 1) {
        setActiveIdx((i) => i + 1);
      } else {
        handleReset();
      }
    },
    onReplayAudio: () => {
      if (exercise?.ttsLectureScript) {
        handleToggleTtsLecture();
      } else {
        onReplayTrackAudio();
      }
    },
  });

  if (!exercise) return null;

  const handleInputChange = (blankId: string, val: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [blankId]: val }));
  };

  const handlePickWordBank = (word: string) => {
    if (submitted) return;
    const targetId =
      focusedBlankId ||
      allBlanks.find((b) => !(answers[b.id] || '').trim())?.id ||
      allBlanks[0]?.id;
    if (!targetId) return;
    setAnswers((prev) => ({ ...prev, [targetId]: word }));

    // Auto-advance focus to next empty blank for fast word-bank clicking
    const currIdx = allBlanks.findIndex((b) => b.id === targetId);
    const nextBlank = allBlanks.slice(currIdx + 1).find((b) => !(answers[b.id] || '').trim());
    if (nextBlank) {
      setFocusedBlankId(nextBlank.id);
      blankRefs.current[nextBlank.id]?.focus({ preventScroll: true });
    } else {
      blankRefs.current[targetId]?.focus({ preventScroll: true });
    }
  };

  const correctCount = submitted
    ? allBlanks.filter((b) => isBlankCorrect(answers[b.id] || '', b, exercise.maxWords)).length
    : 0;

  const overLimitCount = allBlanks.filter(
    (b) => countAcademicWords(answers[b.id] || '') > exercise.maxWords
  ).length;

  const renderInlineBlank = (blank: NoteBlankItem) => {
    const val = answers[blank.id] || '';
    const wc = countAcademicWords(val);
    const isOverLimit = wc > exercise.maxWords;
    const isCorrect = submitted && isBlankCorrect(val, blank, exercise.maxWords);
    const isWrong = submitted && !isCorrect;

    return (
      <span key={blank.id} className="inline-flex flex-col align-middle mx-1 my-1">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-sky-100 text-sky-700 text-[11px] font-extrabold shrink-0">
            {blank.number}
          </span>
          <input
            ref={(el) => {
              blankRefs.current[blank.id] = el;
            }}
            type="text"
            value={val}
            readOnly={submitted}
            onFocus={() => setFocusedBlankId(blank.id)}
            onChange={(e) => handleInputChange(blank.id, e.target.value)}
            placeholder={`(${blank.number}) ...`}
            className={`w-36 sm:w-44 rounded-lg px-2.5 py-1 text-sm font-semibold transition-all outline-none border-2 ${
              submitted
                ? isCorrect
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                  : 'border-rose-400 bg-rose-50 text-rose-900'
                : isOverLimit
                ? 'border-amber-400 bg-amber-50 text-amber-950 ring-2 ring-amber-300/60'
                : focusedBlankId === blank.id
                ? 'border-sky-500 bg-white text-slate-900 ring-2 ring-sky-200'
                : 'border-sky-200 bg-sky-50/40 text-slate-800 hover:border-sky-300'
            }`}
          />
          {submitted &&
            (isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
            ))}
        </span>

        {!submitted && isOverLimit && (
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[11px] font-bold text-amber-800 shadow-xs">
            <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
            <span>
              Chỉ điền {exercise.ruleLabel} (đang gõ {wc} từ)
            </span>
          </span>
        )}

        {isWrong && (
          <span className="mt-1 inline-flex flex-wrap items-center gap-1.5 text-xs">
            <span className="rounded-md bg-emerald-100 border border-emerald-300 px-2 py-0.5 font-bold text-emerald-800">
              Đáp án: {blank.displayAnswer}
            </span>
          </span>
        )}
      </span>
    );
  };

  return (
    <div className="space-y-3.5">
      {exercises.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {exercises.map((ex, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-600/25'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:text-sky-700'
                }`}
              >
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active ? 'bg-white/20 text-white' : 'bg-sky-50 text-sky-700'
                  }`}
                >
                  {ex.badge}
                </span>
                <span>{ex.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Instruction & Rule Validator Banner */}
      <div className="rounded-2xl bg-white border border-sky-200 p-3.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 text-sky-800 border border-sky-300 px-2.5 py-0.5 text-xs font-extrabold">
                Giới hạn: {exercise.ruleLabel}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                {allBlanks.length} chỗ trống
              </span>
              {overLimitCount > 0 && !submitted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-0.5 text-xs font-bold animate-pulse">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  {overLimitCount} ô đang vượt quá số từ quy định!
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-slate-800">{exercise.instructionEn}</p>
          </div>

          {exercise.ttsLectureScript && (
            <div className="flex items-center gap-2 rounded-xl bg-sky-50 border border-sky-200 px-2.5 py-1.5">
              <button
                type="button"
                onClick={handleToggleTtsLecture}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition-all cursor-pointer ${
                  isSpeakingTts
                    ? 'bg-rose-500 text-white shadow-xs'
                    : 'bg-sky-600 hover:bg-sky-500 text-white shadow-xs'
                }`}
              >
                {isSpeakingTts ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>Dừng đọc</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Phát Mini-Lecture</span>
                  </>
                )}
              </button>
              <div className="flex items-center gap-1">
                {[0.85, 1].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setTtsRate(r)}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer ${
                      ttsRate === r
                        ? 'bg-sky-200 text-sky-900'
                        : 'text-slate-500 hover:bg-sky-100'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {exercise.wordBank && exercise.wordBank.length > 0 && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-500 mb-1.5">
              Hộp từ gợi ý LMS (nhấn để điền nhanh vào ô đang chọn):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {exercise.wordBank.map((w) => {
                const used = Object.values(answers).some(
                  (v) => normalizeAnswer(v) === normalizeAnswer(w)
                );
                return (
                  <button
                    key={w}
                    type="button"
                    disabled={submitted}
                    onClick={() => handlePickWordBank(w)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition-all cursor-pointer ${
                      used
                        ? 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                        : 'bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200'
                    }`}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Structured Academic Notes Card */}
      <div className="rounded-2xl bg-white border border-emerald-200/80 p-4 sm:p-5 shadow-sm space-y-4">
        {exercise.sections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-2.5">
            <div className="flex flex-wrap items-baseline gap-2 border-b border-slate-100 pb-1.5">
              <h4 className="text-sm sm:text-base font-extrabold text-sky-900">
                {section.heading}
              </h4>
              {section.headingVi && (
                <span className="text-xs font-medium text-slate-500">({section.headingVi})</span>
              )}
            </div>

            <ul className="space-y-2.5 pl-1">
              {section.items.map((item, iIdx) => {
                if (item.type === 'text') {
                  return (
                    <li
                      key={iIdx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                      <span>{item.text}</span>
                    </li>
                  );
                }

                if (item.type === 'blank') {
                  const b = item.blank;
                  const afterFormatted = b.afterText
                    ? /^[.,;:!?)]/.test(b.afterText)
                      ? b.afterText
                      : ` ${b.afterText}`
                    : '';
                  return (
                    <li
                      key={b.id}
                      className="flex items-start gap-2.5 text-sm text-slate-800 leading-relaxed"
                    >
                      <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                      <div className="flex-1">
                        {b.beforeText ? <span>{b.beforeText} </span> : null}
                        {renderInlineBlank(b)}
                        {afterFormatted ? <span>{afterFormatted}</span> : null}

                        {submitted && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-200/70">
                            <span>💡 {b.explanationVi}</span>
                            {b.evidenceQuote && (
                              <span className="italic text-sky-700">“{b.evidenceQuote}”</span>
                            )}
                          </div>
                        )}
                      </div>
                    </li>
                  );
                }

                const blanksInRow = item.segments
                  .filter((s): s is { kind: 'blank'; blank: NoteBlankItem } => s.kind === 'blank')
                  .map((s) => s.blank);

                return (
                  <li
                    key={iIdx}
                    className="text-sm text-slate-800 leading-8 bg-slate-50/50 rounded-xl p-3.5 border border-slate-100"
                  >
                    <div>
                      {item.segments.map((seg, segIdx) =>
                        seg.kind === 'text' ? (
                          <span key={segIdx}>{seg.text}</span>
                        ) : (
                          renderInlineBlank(seg.blank)
                        )
                      )}
                    </div>

                    {submitted && blanksInRow.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {blanksInRow.map((b) => (
                          <div
                            key={b.id}
                            className="text-xs text-slate-600 bg-white rounded-lg px-2.5 py-1.5 border border-slate-200/60 leading-normal"
                          >
                            <span className="font-extrabold text-sky-700">
                              ({b.number}) {b.displayAnswer}:
                            </span>{' '}
                            {b.explanationVi}
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {/* Action & Score Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-sky-200 px-4 py-3 shadow-xs">
        {submitted ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-extrabold ${
                correctCount === allBlanks.length
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-sky-100 text-sky-900 border border-sky-300'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>
                Kết quả: {correctCount}/{allBlanks.length} đúng (
                {Math.round((correctCount / Math.max(1, allBlanks.length)) * 100)}%)
              </span>
              {lastEarnedXp !== null && correctCount > 0 && (
                <span className="rounded-md bg-white/80 border border-emerald-200 px-1.5 py-0.5 text-[11px] font-bold text-emerald-700">
                  {lastEarnedXp > 0 ? `+${lastEarnedXp} XP` : 'Ôn lại • +0 XP'}
                </span>
              )}
            </div>
            {exercise.bilingualMiniTranscript && (
              <button
                type="button"
                onClick={() => setShowMiniTranscript((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 px-3 py-1.5 text-xs font-bold cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{showMiniTranscript ? 'Ẩn bản dịch bài này' : 'Xem bản dịch EN–VI bài này'}</span>
              </button>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-500 font-medium">
            Nhấn <strong>Enter</strong> để nhảy sang ô trống tiếp theo, hoặc nhấn lần nữa ở ô cuối để chấm bài.
          </p>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onAskAi(
                `Giải thích mẹo làm bài Listening Note Completion "${exercise.title}" (quy tắc ${exercise.ruleLabel}) và các từ khóa dễ nhầm.`,
                allBlanks.map((b) => `(${b.number}) ${b.displayAnswer}: ${b.explanationVi}`).join('\n')
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-sky-600" />
            <span>Hỏi Foxy AI</span>
          </button>

          {submitted ? (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white px-4 py-1.5 text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Làm lại</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 text-white px-4 py-2 text-xs sm:text-sm font-extrabold shadow-md shadow-sky-500/20 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Nộp bài &amp; Mở Transcript</span>
            </button>
          )}
        </div>
      </div>

      <ShortcutHintBar
        items={[
          'Enter: Sang ô trống tiếp theo / Nộp bài',
          'Alt+R (đang gõ) hoặc R: Phát lại Audio',
        ]}
      />

      {submitted && showMiniTranscript && exercise.bilingualMiniTranscript && (
        <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-4 space-y-2.5 select-text">
          <h5 className="text-xs font-extrabold uppercase tracking-wider text-sky-800">
            Transcript Song Ngữ Bài Giảng ({exercise.title}) — Bôi đen từ bất kỳ để tra nghĩa!
          </h5>
          <div className="space-y-2.5">
            {exercise.bilingualMiniTranscript.map((p, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-xl bg-white p-3.5 border border-sky-100"
              >
                <p className="text-sm text-slate-800 leading-relaxed">{p.en}</p>
                <p className="text-sm text-slate-600 leading-relaxed md:border-l md:border-slate-100 md:pl-3">
                  {p.vi}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
