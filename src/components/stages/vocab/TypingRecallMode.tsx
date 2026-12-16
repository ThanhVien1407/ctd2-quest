import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import {
  buildLetterHint,
  normalizeVocabText,
  shuffleArray,
  speakEnglish,
} from './speechUtils';

interface TypingRecallModeProps {
  items: VocabItem[];
  activeUnitNodeId?: string;
}

export function TypingRecallMode({ items, activeUnitNodeId }: TypingRecallModeProps) {
  const { addXp, completeNode, recordMistake, saveWord, savedWords, setMascot } = useApp();

  const [deck, setDeck] = useState<VocabItem[]>(() => shuffleArray(items));
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [status, setStatus] = useState<'answering' | 'correct' | 'wrong'>('answering');
  const [streak, setStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDeck(shuffleArray(items));
    setIndex(0);
    setInput('');
    setHintLevel(0);
    setStatus('answering');
    setStreak(0);
    setCorrectCount(0);
  }, [items]);

  useEffect(() => {
    if (status === 'answering') {
      inputRef.current?.focus();
    }
  }, [index, status]);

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

  if (!currentItem || deck.length === 0) {
    return (
      <div className="rounded-2xl border border-indigo-100 bg-white p-8 text-center text-slate-500">
        Không có từ vựng để luyện gõ từ. Hãy đổi bộ lọc!
      </div>
    );
  }

  const checkAnswer = (giveUp = false) => {
    if (status !== 'answering') return;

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
      addXp(xpGain, `Gõ chuẩn "${currentItem.word}"`);

      if (nextStreak > 0 && nextStreak % 5 === 0) {
        setMascot('celebrate', `Chuỗi ${nextStreak} từ gõ chuẩn liên tiếp!`);
        try {
          confetti({ particleCount: 45, spread: 55, origin: { y: 0.7 } });
        } catch {
          // Ignore confetti errors
        }
      }
      if (activeUnitNodeId && nextCorrect >= Math.min(8, deck.length)) {
        completeNode(activeUnitNodeId, currentItem.isCoreExamUnit ? 60 : 50);
      }
    } else {
      setStatus('wrong');
      setStreak(0);
      recordMistake({
        stage: 'vocab',
        unit: currentItem.unit,
        questionType: 'Typing Active Recall',
        prompt: `${currentItem.meaningVi} (${currentItem.pos}) — ${clozeSentence}`,
        userAnswer: giveUp ? '(Bỏ qua / Xem đáp án)' : input.trim() || '(Chưa nhập)',
        correctAnswer: currentItem.word,
        explanation: `${currentItem.word} ${currentItem.ipa}: ${currentItem.definitionEn}`,
      });
      setMascot('encourage', `Ghi nhớ chính tả "${currentItem.word}" nhé! Đã lưu vào Ngân hàng lỗi sai.`);
    }
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % deck.length);
    setInput('');
    setHintLevel(0);
    setStatus('answering');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Header stats */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-white p-3.5 shadow-sm">
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700">
            Câu {index + 1} / {deck.length}
          </span>
          <span className="text-emerald-700">
            Đúng: <strong>{correctCount}</strong>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-amber-700">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            Streak: {streak}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setDeck(shuffleArray(items));
            setIndex(0);
            setInput('');
            setHintLevel(0);
            setStatus('answering');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <Shuffle className="h-3.5 w-3.5" />
          Đổi lượt từ
        </button>
      </div>

      {/* Prompt Card */}
      <div className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                currentItem.isCoreExamUnit
                  ? 'bg-indigo-600 text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              Unit {currentItem.unit}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
              {currentItem.pos}
            </span>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              {wordStats.wordCount} từ • {wordStats.charCount} chữ cái
            </span>
          </div>

          <button
            type="button"
            onClick={() => setHintLevel((prev) => (prev === 0 ? 1 : prev === 1 ? 2 : 2))}
            disabled={status !== 'answering' || hintLevel === 2}
            className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {hintLevel === 0 ? 'Gợi ý chữ đầu' : hintLevel === 1 ? 'Gợi ý thêm' : 'Đã mở tối đa gợi ý'}
          </button>
        </div>

        {/* Vietnamese Meaning */}
        <div className="mt-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
            Nghĩa Tiếng Việt cần gõ sang Tiếng Anh
          </p>
          <h3 className="mt-1 text-lg font-extrabold text-slate-900 sm:text-xl">
            {currentItem.meaningVi}
          </h3>
          <p className="mt-1 text-xs text-slate-500">{currentItem.definitionEn}</p>
        </div>

        {/* Cloze Sentence */}
        <div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
            Ngữ cảnh điền khuyết (Cloze Context)
          </p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-slate-800 sm:text-base">
            {clozeSentence.split('______').map((segment, i, arr) => (
              <React.Fragment key={i}>
                {segment}
                {i < arr.length - 1 && (
                  <span className="mx-1 inline-block rounded-md border-b-2 border-indigo-500 bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-600">
                    {status === 'answering' ? '???' : currentItem.word}
                  </span>
                )}
              </React.Fragment>
            ))}
          </p>
        </div>

        {/* Optional Letter Hint */}
        {hintLevel !== 0 && status === 'answering' && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 font-mono text-sm font-bold tracking-wider text-amber-900">
            Gợi ý: {buildLetterHint(currentItem.word, hintLevel)}
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (status === 'answering') {
              checkAnswer(false);
            } else {
              handleNext();
            }
          }}
          className="mt-5 space-y-3"
        >
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              ref={inputRef}
              type="text"
              value={input}
              disabled={status !== 'answering'}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Gõ thuật ngữ tiếng Anh tại đây..."
              autoComplete="off"
              spellCheck={false}
              className={`flex-1 rounded-2xl border-2 px-4 py-3 text-base font-semibold outline-none transition ${
                status === 'correct'
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                  : status === 'wrong'
                    ? 'border-rose-400 bg-rose-50 text-rose-900'
                    : 'border-slate-200 bg-slate-50/60 text-slate-900 focus:border-indigo-500 focus:bg-white'
              }`}
            />

            {status === 'answering' ? (
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 sm:flex-initial"
                >
                  Kiểm tra
                </button>
                <button
                  type="button"
                  onClick={() => checkAnswer(true)}
                  title="Xem đáp án"
                  className="inline-flex items-center gap-1 rounded-2xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <Eye className="h-4 w-4" />
                  Đáp án
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Từ tiếp theo
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </form>

        {/* Feedback Reveal Panel */}
        {status !== 'answering' && (
          <div
            className={`mt-4 rounded-2xl border p-4 ${
              status === 'correct'
                ? 'border-emerald-200 bg-emerald-50/80'
                : 'border-rose-200 bg-rose-50/80'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {status === 'correct' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-600" />
                )}
                <div>
                  <span
                    className={`text-sm font-extrabold ${
                      status === 'correct' ? 'text-emerald-900' : 'text-rose-900'
                    }`}
                  >
                    {status === 'correct' ? 'Chính xác tuyệt đối!' : 'Đáp án chuẩn:'}{' '}
                  </span>
                  <span className="text-base font-black text-indigo-700">{currentItem.word}</span>{' '}
                  <span className="font-mono text-xs text-slate-600">{currentItem.ipa}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentItem.word, 'en-GB')}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  UK
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglish(currentItem.word, 'en-US')}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  <Volume2 className="h-3.5 w-3.5" />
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
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100"
                  >
                    <Star className="h-3.5 w-3.5" />
                    Lưu sổ từ
                  </button>
                )}
              </div>
            </div>

            {status === 'wrong' && (
              <button
                type="button"
                onClick={() => {
                  setInput('');
                  setStatus('answering');
                }}
                className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Gõ lại ngay từ này cho nhớ tay
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
