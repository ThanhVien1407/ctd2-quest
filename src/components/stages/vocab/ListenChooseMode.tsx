import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Ear,
  Eye,
  EyeOff,
  Flame,
  Shuffle,
  Star,
  Turtle,
  Volume2,
  XCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { VOCAB_ITEMS, type VocabItem } from '../../../data/vocabData';
import { useApp } from '../../../context/AppContext';
import { shuffleArray, speakEnglish } from './speechUtils';

interface ListenChooseModeProps {
  items: VocabItem[];
  activeUnitNodeId?: string;
}

export function ListenChooseMode({ items, activeUnitNodeId }: ListenChooseModeProps) {
  const { addXp, completeNode, recordMistake, saveWord, savedWords, setMascot } = useApp();

  const [deck, setDeck] = useState<VocabItem[]>(() => shuffleArray(items));
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hideEnglishSpelling, setHideEnglishSpelling] = useState(false);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setDeck(shuffleArray(items));
    setIndex(0);
    setSelectedId(null);
    setStreak(0);
    setScore(0);
  }, [items]);

  const currentTarget = deck[index];

  const choices = useMemo(() => {
    if (!currentTarget) return [];
    const poolSource = items.length >= 4 ? items : VOCAB_ITEMS;
    const sameUnitDistractors = poolSource.filter(
      (it) =>
        it.id !== currentTarget.id &&
        it.word.toLowerCase() !== currentTarget.word.toLowerCase() &&
        it.unit === currentTarget.unit
    );
    const otherDistractors = poolSource.filter(
      (it) =>
        it.id !== currentTarget.id &&
        it.word.toLowerCase() !== currentTarget.word.toLowerCase() &&
        it.unit !== currentTarget.unit
    );

    const picked = [
      ...shuffleArray(sameUnitDistractors),
      ...shuffleArray(otherDistractors),
    ].slice(0, 3);

    return shuffleArray([currentTarget, ...picked]);
  }, [currentTarget, items]);

  useEffect(() => {
    if (!currentTarget) return;
    const timer = window.setTimeout(() => {
      speakEnglish(currentTarget.word, 'en-US', 1);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [currentTarget]);

  const isSaved = useMemo(() => {
    if (!currentTarget) return false;
    return savedWords.some(
      (w) => w.word.trim().toLowerCase() === currentTarget.word.trim().toLowerCase()
    );
  }, [currentTarget, savedWords]);

  const handleSelect = useCallback(
    (choice: VocabItem) => {
      if (!currentTarget || selectedId !== null) return;
      setSelectedId(choice.id);

      if (choice.id === currentTarget.id) {
        const nextStreak = streak + 1;
        const nextScore = score + 1;
        setStreak(nextStreak);
        setScore(nextScore);
        addXp(6, `Nghe đúng "${currentTarget.word}"`);

        if (nextStreak > 0 && nextStreak % 5 === 0) {
          setMascot('celebrate', `Đôi tai vàng! Nghe chuẩn ${nextStreak} từ liên tiếp!`);
          try {
            confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
          } catch {
            // Ignore confetti errors
          }
        }
        if (activeUnitNodeId && nextScore >= Math.min(8, deck.length)) {
          completeNode(activeUnitNodeId, currentTarget.isCoreExamUnit ? 60 : 50);
        }
      } else {
        setStreak(0);
        speakEnglish(currentTarget.word, 'en-US', 0.85);
        recordMistake({
          stage: 'vocab',
          unit: currentTarget.unit,
          questionType: 'Listen & Choose',
          prompt: `Nghe phát âm và chọn đúng từ (${currentTarget.ipa})`,
          options: choices.map((c) => `${c.word} — ${c.meaningVi}`),
          userAnswer: `${choice.word} — ${choice.meaningVi}`,
          correctAnswer: `${currentTarget.word} — ${currentTarget.meaningVi}`,
          explanation: `${currentTarget.word} (${currentTarget.pos}): ${currentTarget.meaningVi}`,
        });
        setMascot('encourage', `Nghe lại chậm 0.8x từ "${currentTarget.word}" nhé!`);
      }
    },
    [activeUnitNodeId, addXp, choices, completeNode, currentTarget, deck.length, recordMistake, score, selectedId, setMascot, streak]
  );

  const handleNext = () => {
    setSelectedId(null);
    setIndex((prev) => (prev + 1) % deck.length);
  };

  if (!currentTarget || deck.length === 0) {
    return (
      <div className="rounded-2xl border border-indigo-100 bg-white p-8 text-center text-slate-500">
        Không có từ vựng để luyện nghe.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Top status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-100 bg-white p-3.5 shadow-sm">
        <div className="flex items-center gap-3 text-xs font-semibold">
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700">
            Từ {index + 1} / {deck.length}
          </span>
          <span className="text-emerald-700">
            Đúng: <strong>{score}</strong>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-amber-700">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            Streak: {streak}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHideEnglishSpelling((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              hideEnglishSpelling
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {hideEnglishSpelling ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {hideEnglishSpelling ? 'Đang ẩn chữ Anh' : 'Hiện cả Anh + Việt'}
          </button>

          <button
            type="button"
            onClick={() => {
              setDeck(shuffleArray(items));
              setIndex(0);
              setSelectedId(null);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Shuffle className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Audio Speaker Arena */}
      <div className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
            <Ear className="h-3.5 w-3.5" />
            Unit {currentTarget.unit} • Nghe phát âm & chọn đáp án đúng
          </span>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => speakEnglish(currentTarget.word, 'en-US', 1)}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:scale-[1.02] hover:bg-indigo-700 active:scale-95"
            >
              <Volume2 className="h-5 w-5" />
              Nghe chuẩn 1.0x (US)
            </button>

            <button
              type="button"
              onClick={() => speakEnglish(currentTarget.word, 'en-GB', 1)}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-indigo-200 bg-white px-4 py-3 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50"
            >
              <Volume2 className="h-4 w-4" />
              UK 1.0x
            </button>

            <button
              type="button"
              onClick={() => speakEnglish(currentTarget.word, 'en-US', 0.8)}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-800 transition hover:bg-amber-100"
            >
              <Turtle className="h-4 w-4" />
              Chậm 0.8x
            </button>
          </div>

          {selectedId !== null && (
            <p className="mt-3 font-mono text-sm font-semibold text-indigo-600">
              {currentTarget.word} • {currentTarget.ipa} ({currentTarget.pos})
            </p>
          )}
        </div>

        {/* 4 Options Grid */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {choices.map((choice, idx) => {
            const isAnswered = selectedId !== null;
            const isCorrect = choice.id === currentTarget.id;
            const isPicked = choice.id === selectedId;

            let cardStyle =
              'border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-800';
            if (isAnswered) {
              if (isCorrect) {
                cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200';
              } else if (isPicked) {
                cardStyle = 'border-rose-400 bg-rose-50 text-rose-900';
              } else {
                cardStyle = 'border-slate-200 bg-white/60 text-slate-400 opacity-70';
              }
            }

            return (
              <button
                key={choice.id}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelect(choice)}
                className={`flex flex-col items-start justify-between rounded-2xl border-2 p-4 text-left transition ${cardStyle}`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-indigo-700 shadow-2xs">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">{choice.pos}</span>
                </div>

                <div className="mt-2.5 w-full">
                  {(!hideEnglishSpelling || isAnswered) && (
                    <p className="text-base font-extrabold leading-snug">{choice.word}</p>
                  )}
                  <p
                    className={`text-xs leading-relaxed ${
                      hideEnglishSpelling && !isAnswered
                        ? 'text-sm font-bold text-slate-800'
                        : 'mt-1 text-slate-600'
                    }`}
                  >
                    {choice.meaningVi}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Post-answer Explanation & Next */}
        {selectedId !== null && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
            <div className="space-y-1 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 font-bold">
                {selectedId === currentTarget.id ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Nghe chuẩn xác! +6 XP
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-rose-700">
                    <XCircle className="h-4 w-4" /> Từ vừa phát là &ldquo;{currentTarget.word}&rdquo;
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">Ví dụ: &ldquo;{currentTarget.exampleEn}&rdquo;</p>
            </div>

            <div className="flex items-center gap-2">
              {!isSaved && (
                <button
                  type="button"
                  onClick={() =>
                    saveWord({
                      word: currentTarget.word,
                      ipa: currentTarget.ipa,
                      pos: currentTarget.pos,
                      meaningVi: currentTarget.meaningVi,
                      example: currentTarget.exampleEn,
                      unit: currentTarget.unit,
                      source: selectedId === currentTarget.id ? 'manual' : 'mistake',
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
                >
                  <Star className="h-3.5 w-3.5" />
                  Lưu từ
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-700"
              >
                Câu tiếp
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
