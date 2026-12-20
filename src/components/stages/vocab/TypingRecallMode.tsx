import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Flame,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { createClozeSentence, type VocabItem } from '../../../data/vocabData';
import { useApp } from '../../../context/AppContext';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import {
  buildLetterHint,
  normalizeVocabText,
  shuffleArray,
  speakEnglish,
} from './speechUtils';

interface TypingRecallModeProps {
  items: VocabItem[];
  deckResetKey: string;
  activeUnitNodeId?: string;
  onProgressChange?: (current: number, total: number) => void;
}

export function TypingRecallMode({
  items,
  deckResetKey,
  activeUnitNodeId,
  onProgressChange,
}: TypingRecallModeProps) {
  const { addXp, completeNode, recordMistake, saveWord, savedWords, setMascot } = useApp();

  const [deck, setDeck] = useState<VocabItem[]>(() => shuffleArray(items));
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [status, setStatus] = useState<'answering' | 'correct' | 'wrong'>('answering');
  const [lastXpAwarded, setLastXpAwarded] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDeck(shuffleArray(items));
    setIndex(0);
    setInput('');
    setHintLevel(0);
    setStatus('answering');
    setLastXpAwarded(0);
    setStreak(0);
    setCorrectCount(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckResetKey]);

  useEffect(() => {
    onProgressChange?.(deck.length > 0 ? index + 1 : 0, deck.length);
  }, [deck.length, index, onProgressChange]);

  // Auto-focus <input> on every new word
  useEffect(() => {
    if (status === 'answering') {
      const id = window.requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [index, status, deck]);

  const currentItem = deck[index];

  const clozeSentence = useMemo(() => {
    if (!currentItem) return '';
    return createClozeSentence(currentItem.exampleEn, currentItem.word);
  }, [currentItem]);

  const wordStats = useMemo(() => {
    if (!currentItem) return { wordCount: 0, charCount: 0 };
    const clean = currentItem.word.replace(/\([^)]*\)/g, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    const letters = clean.replace(/[^a-zA-Z0-9]/g, '').length;
    return { wordCount: parts.length, charCount: letters };
  }, [currentItem]);

  const isSaved = useMemo(() => {
    if (!currentItem) return false;
    return savedWords.some(
      (w) => w.word.trim().toLowerCase() === currentItem.word.trim().toLowerCase()
    );
  }, [currentItem, savedWords]);

  const checkAnswer = useCallback(
    (giveUp = false) => {
      if (!currentItem || status !== 'answering') return;

      const expected = normalizeVocabText(currentItem.word);
      const typed = normalizeVocabText(input);
      const isMatch = !giveUp && typed.length > 0 && typed === expected;

      speakEnglish(currentItem.word, 'en-US');

      if (isMatch) {
        const nextStreak = streak + 1;
        const nextCorrect = correctCount + 1;
        setStatus('correct');
        setStreak(nextStreak);
        setCorrectCount(nextCorrect);
        const xpGain = hintLevel === 0 ? 8 : 5;
        const awarded = addXp(
          xpGain,
          `Gõ chuẩn "${currentItem.word}"`,
          `vocab:typing:${currentItem.id}`
        );
        setLastXpAwarded(awarded ? xpGain : 0);

        if (awarded && nextStreak > 0 && nextStreak % 5 === 0) {
          setMascot('celebrate', `Chuỗi ${nextStreak} từ gõ chuẩn liên tiếp!`);
          try {
            confetti({ particleCount: 40, spread: 55, origin: { y: 0.7 } });
          } catch {
            // Ignore confetti errors
          }
        }
        if (activeUnitNodeId && nextCorrect >= Math.min(8, deck.length)) {
          completeNode(activeUnitNodeId, currentItem.isCoreExamUnit ? 60 : 50);
        }
      } else {
        setLastXpAwarded(0);
        setStatus('wrong');
        setStreak(0);
        recordMistake({
          stage: 'vocab',
          unit: currentItem.unit,
          questionType: 'Typing Active Recall',
          prompt: `${currentItem.meaningVi} (${currentItem.pos}) — ${clozeSentence}`,
          userAnswer: giveUp ? '(Xem đáp án)' : input.trim() || '(Chưa nhập)',
          correctAnswer: currentItem.word,
          explanation: `${currentItem.word} ${currentItem.ipa}: ${currentItem.definitionEn}`,
        });
        setMascot('encourage', `Ghi nhớ chính tả "${currentItem.word}" nhé!`);
      }
    },
    [
      activeUnitNodeId,
      addXp,
      clozeSentence,
      completeNode,
      correctCount,
      currentItem,
      deck.length,
      hintLevel,
      input,
      recordMistake,
      setMascot,
      status,
      streak,
    ]
  );

  const handleNext = useCallback(() => {
    if (deck.length === 0) return;
    setIndex((prev) => (prev + 1) % deck.length);
    setInput('');
    setHintLevel(0);
    setStatus('answering');
    setLastXpAwarded(0);
  }, [deck.length]);

  const revealNextHint = useCallback(() => {
    if (status !== 'answering') return;
    setHintLevel((prev) => (prev === 0 ? 1 : 2));
    inputRef.current?.focus();
  }, [status]);

  useStudyShortcuts({
    enabled: Boolean(currentItem),
    allowEnterInInputs: true,
    onEnter: () => {
      if (status === 'answering') {
        checkAnswer(false);
      } else {
        handleNext();
      }
    },
    onHint: revealNextHint,
    onReplayAudio: () => {
      if (currentItem) speakEnglish(currentItem.word, 'en-US');
    },
  });

  if (!currentItem || deck.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-indigo-100 bg-white p-5 text-center text-sm text-slate-500">
        Không có từ vựng để luyện gõ từ. Hãy đổi bộ lọc!
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col justify-center gap-2.5">
      <div className="rounded-3xl border border-indigo-200 bg-white p-4 shadow-sm sm:p-5">
        {/* Compact Top Meta Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span
              className={`rounded-full px-2.5 py-0.5 font-bold ${
                currentItem.isCoreExamUnit
                  ? 'bg-indigo-600 text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              U{currentItem.unit}
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
              {currentItem.pos}
            </span>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">
              {wordStats.wordCount} từ • {wordStats.charCount} chữ
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-0.5 font-bold text-[#C2410C]">
              <Flame className="h-3 w-3 text-[#FB923C]" />
              {streak} • Đúng {correctCount}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={revealNextHint}
              disabled={status !== 'answering' || hintLevel === 2}
              className="inline-flex items-center gap-1 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-2.5 py-1 text-xs font-bold text-[#C2410C] transition hover:bg-[#FFEDD5] disabled:opacity-45"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              {hintLevel === 0 ? 'Gợi ý' : hintLevel === 1 ? 'Gợi ý 2' : 'Đã gợi ý'}
            </button>

            <button
              type="button"
              onClick={() => {
                setDeck(shuffleArray(items));
                setIndex(0);
                setInput('');
                setHintLevel(0);
                setStatus('answering');
              }}
              title="Trộn lượt từ"
              className="rounded-xl border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100"
            >
              <Shuffle className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Vietnamese Meaning */}
        <div className="mt-2.5">
          <h3 className="text-base font-black leading-snug text-slate-900 sm:text-xl">
            {currentItem.meaningVi}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">{currentItem.definitionEn}</p>
        </div>

        {/* Cloze Sentence */}
        <div className="mt-2.5 rounded-2xl border border-indigo-100 bg-indigo-50/50 px-3.5 py-2.5">
          <p className="text-xs font-medium leading-relaxed text-slate-800 sm:text-sm">
            {clozeSentence.split('______').map((segment, i, arr) => (
              <React.Fragment key={i}>
                {segment}
                {i < arr.length - 1 && (
                  <span className="mx-1 inline-block rounded-md border-b-2 border-indigo-500 bg-white px-2 py-0.2 font-mono text-xs font-bold text-indigo-600">
                    {status === 'answering' ? '???' : currentItem.word}
                  </span>
                )}
              </React.Fragment>
            ))}
          </p>
        </div>

        {/* Optional Letter Hint */}
        {hintLevel !== 0 && status === 'answering' && (
          <div className="mt-2 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-[#9A3412] sm:text-sm">
            Gợi ý: {buildLetterHint(currentItem.word, hintLevel)}
          </div>
        )}

        {/* Input Row (Uses readOnly instead of disabled when checked so 2nd Enter & R fire seamlessly) */}
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            ref={inputRef}
            type="text"
            value={input}
            readOnly={status !== 'answering'}
            onChange={(e) => {
              if (status === 'answering') setInput(e.target.value);
            }}
            placeholder="Gõ thuật ngữ tiếng Anh rồi nhấn Enter..."
            autoComplete="off"
            spellCheck={false}
            className={`flex-1 rounded-2xl border-2 px-3.5 py-2.5 text-sm font-bold outline-none transition sm:text-base ${
              status === 'correct'
                ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                : status === 'wrong'
                  ? 'border-rose-400 bg-rose-50 text-rose-900'
                  : 'border-slate-200 bg-slate-50/70 text-slate-900 focus:border-indigo-500 focus:bg-white'
            }`}
          />

          {status === 'answering' ? (
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => checkAnswer(false)}
                className="flex-1 rounded-2xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-2xs transition hover:bg-indigo-700 sm:flex-initial sm:text-sm"
              >
                Kiểm tra
              </button>
              <button
                type="button"
                onClick={() => checkAnswer(true)}
                title="Xem đáp án"
                className="inline-flex items-center gap-1 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <Eye className="h-3.5 w-3.5" />
                Đáp án
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-2xs transition hover:bg-emerald-700 sm:text-sm"
            >
              Tiếp theo
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Compact Inline Feedback Bar */}
        {status !== 'answering' && (
          <div
            className={`mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2 ${
              status === 'correct'
                ? 'border-emerald-200 bg-emerald-50/85'
                : 'border-rose-200 bg-rose-50/85'
            }`}
          >
            <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
              {status === 'correct' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
              )}
              <span
                className={`font-extrabold ${
                  status === 'correct' ? 'text-emerald-900' : 'text-rose-900'
                }`}
              >
                {status === 'correct'
                  ? lastXpAwarded > 0
                    ? `Chính xác! (+${lastXpAwarded} XP)`
                    : 'Chính xác! (Ôn lại • +0 XP)'
                  : 'Đáp án:'}
              </span>
              <span className="font-black text-indigo-700">{currentItem.word}</span>
              <span className="font-mono text-xs text-slate-600">{currentItem.ipa}</span>
            </div>

            <div className="flex items-center gap-1.5">
              {status === 'wrong' && (
                <button
                  type="button"
                  onClick={() => {
                    setInput('');
                    setStatus('answering');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-indigo-700 shadow-2xs hover:bg-indigo-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  Gõ lại
                </button>
              )}
              <button
                type="button"
                onClick={() => speakEnglish(currentItem.word, 'en-GB')}
                className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50"
              >
                UK
              </button>
              <button
                type="button"
                onClick={() => speakEnglish(currentItem.word, 'en-US')}
                className="inline-flex items-center gap-0.5 rounded-lg bg-indigo-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-indigo-700"
              >
                <Volume2 className="h-3 w-3" />
                US
              </button>
              {!isSaved && (
                <button
                  type="button"
                  onClick={() =>
                    saveWord({
                      word: currentItem.word,
                      ipa: currentItem.ipa,
                      pos: currentItem.pos,
                      meaningVi: currentItem.meaningVi,
                      example: currentItem.exampleEn,
                      unit: currentItem.unit,
                      source: status === 'wrong' ? 'mistake' : 'manual',
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#FDBA74] bg-[#FFF7ED] px-2 py-1 text-[11px] font-bold text-[#C2410C] hover:bg-[#FFEDD5]"
                >
                  <Star className="h-3 w-3" />
                  Lưu
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <ShortcutHintBar
        items={[
          'Enter: Kiểm tra (lần 1) → Qua từ mới (lần 2)',
          'Alt+H / H: Gợi ý chữ',
          'Alt+R / R: Nghe phát âm',
        ]}
      />
    </div>
  );
}
