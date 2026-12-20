import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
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
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import { shuffleArray, speakEnglish } from './speechUtils';

interface ListenChooseModeProps {
  items: VocabItem[];
  deckResetKey: string;
  activeUnitNodeId?: string;
  onProgressChange?: (current: number, total: number) => void;
}

export function ListenChooseMode({
  items,
  deckResetKey,
  activeUnitNodeId,
  onProgressChange,
}: ListenChooseModeProps) {
  const { addXp, completeNode, recordMistake, saveWord, savedWords, setMascot } = useApp();

  const [deck, setDeck] = useState<VocabItem[]>(() => shuffleArray(items));
  const [index, setIndex] = useState(0);
  const [draftIdx, setDraftIdx] = useState<number | null>(null);
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [lastXpAwarded, setLastXpAwarded] = useState(false);
  const [hideEnglishSpelling, setHideEnglishSpelling] = useState(false);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setDeck(shuffleArray(items));
    setIndex(0);
    setDraftIdx(null);
    setFocusedOptionIndex(null);
    setIsChecked(false);
    setStreak(0);
    setScore(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckResetKey]);

  useEffect(() => {
    onProgressChange?.(deck.length > 0 ? index + 1 : 0, deck.length);
  }, [deck.length, index, onProgressChange]);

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
    }, 150);
    return () => window.clearTimeout(timer);
  }, [currentTarget]);

  const isSaved = useMemo(() => {
    if (!currentTarget) return false;
    return savedWords.some(
      (w) => w.word.trim().toLowerCase() === currentTarget.word.trim().toLowerCase()
    );
  }, [currentTarget, savedWords]);

  const commitCheck = useCallback(
    (idxToCheck: number | null = draftIdx) => {
      if (!currentTarget || isChecked || idxToCheck === null) return;
      const choice = choices[idxToCheck];
      if (!choice) return;

      setDraftIdx(idxToCheck);
      setIsChecked(true);

      if (choice.id === currentTarget.id) {
        const nextStreak = streak + 1;
        const nextScore = score + 1;
        setStreak(nextStreak);
        setScore(nextScore);
        const awarded = addXp(
          6,
          `Nghe đúng "${currentTarget.word}"`,
          `vocab:listen:${currentTarget.id}`
        );
        setLastXpAwarded(awarded);

        if (awarded && nextStreak > 0 && nextStreak % 5 === 0) {
          setMascot('celebrate', `Đôi tai vàng! Nghe chuẩn ${nextStreak} từ liên tiếp!`);
          try {
            confetti({ particleCount: 38, spread: 58, origin: { y: 0.7 } });
          } catch {
            // Ignore confetti errors
          }
        }
        if (activeUnitNodeId && nextScore >= Math.min(8, deck.length)) {
          completeNode(activeUnitNodeId, currentTarget.isCoreExamUnit ? 60 : 50);
        }
      } else {
        setLastXpAwarded(false);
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
    [
      activeUnitNodeId,
      addXp,
      choices,
      completeNode,
      currentTarget,
      deck.length,
      draftIdx,
      isChecked,
      recordMistake,
      score,
      setMascot,
      streak,
    ]
  );

  const handleNext = useCallback(() => {
    if (deck.length === 0) return;
    setDraftIdx(null);
    setFocusedOptionIndex(null);
    setIsChecked(false);
    setLastXpAwarded(false);
    setIndex((prev) => (prev + 1) % deck.length);
  }, [deck.length]);

  useStudyShortcuts({
    enabled: Boolean(currentTarget),
    optionNavigation: {
      count: choices.length,
      layout: 'grid-2x2',
      focusedIndex: focusedOptionIndex,
      onFocusChange: setFocusedOptionIndex,
      locked: isChecked,
    },
    onSelectOption: (optIdx) => {
      if (isChecked || optIdx < 0 || optIdx >= choices.length) return;
      setFocusedOptionIndex(optIdx);
      setDraftIdx(optIdx);
    },
    onEnter: () => {
      if (!isChecked) {
        const target = focusedOptionIndex ?? draftIdx;
        if (target !== null) commitCheck(target);
      } else {
        handleNext();
      }
    },
    onSpace: () => {
      if (!isChecked && focusedOptionIndex !== null) {
        commitCheck(focusedOptionIndex);
      } else if (currentTarget) {
        speakEnglish(currentTarget.word, 'en-US', 1);
      }
    },
    onReplayAudio: () => {
      if (currentTarget) speakEnglish(currentTarget.word, 'en-US', 1);
    },
  });

  if (!currentTarget || deck.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-indigo-100 bg-white p-5 text-center text-sm text-slate-500">
        Không có từ vựng để luyện nghe.
      </div>
    );
  }

  const pickedChoice = draftIdx !== null ? choices[draftIdx] : undefined;
  const isPickedCorrect = pickedChoice?.id === currentTarget.id;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col justify-center gap-2.5">
      <div className="rounded-3xl border border-indigo-200 bg-white p-4 shadow-sm sm:p-5">
        {/* Compact Speaker & Mode Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => speakEnglish(currentTarget.word, 'en-US', 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-indigo-700 active:scale-95"
            >
              <Volume2 className="h-4 w-4" />
              US 1.0x
            </button>

            <button
              type="button"
              onClick={() => speakEnglish(currentTarget.word, 'en-GB', 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-2.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
            >
              <Volume2 className="h-3.5 w-3.5" />
              UK
            </button>

            <button
              type="button"
              onClick={() => speakEnglish(currentTarget.word, 'en-US', 0.8)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-2.5 py-2 text-xs font-bold text-[#C2410C] hover:bg-[#FFEDD5]"
            >
              <Turtle className="h-3.5 w-3.5" />
              0.8x
            </button>

            {isChecked && (
              <span className="font-mono text-xs font-bold text-indigo-600">
                {currentTarget.word} {currentTarget.ipa}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-1 font-bold text-[#C2410C]">
              <Flame className="h-3 w-3 text-[#FB923C]" />
              {streak} • Đúng {score}
            </span>

            <button
              type="button"
              onClick={() => setHideEnglishSpelling((v) => !v)}
              title="Ẩn/hiện mặt chữ tiếng Anh"
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                hideEnglishSpelling
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {hideEnglishSpelling ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{hideEnglishSpelling ? 'Ẩn chữ Anh' : 'Anh + Việt'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDeck(shuffleArray(items));
                setIndex(0);
                setDraftIdx(null);
                setFocusedOptionIndex(null);
                setIsChecked(false);
              }}
              className="rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
            >
              <Shuffle className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 2x2 Options Grid */}
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {choices.map((choice, idx) => {
            const isCorrect = choice.id === currentTarget.id;
            const isPicked = idx === draftIdx;
            const isFocused = !isChecked && idx === focusedOptionIndex;

            let cardStyle =
              'border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-800';
            if (isChecked) {
              if (isCorrect) {
                cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200';
              } else if (isPicked) {
                cardStyle = 'border-rose-400 bg-rose-50 text-rose-900';
              } else {
                cardStyle = 'border-slate-200 bg-white/60 text-slate-400 opacity-70';
              }
            } else if (isPicked) {
              cardStyle = isFocused
                ? 'border-indigo-600 bg-indigo-50/90 text-indigo-950 ring-2 ring-[#FB923C] ring-offset-1'
                : 'border-indigo-600 bg-indigo-50/90 text-indigo-950 ring-2 ring-indigo-200';
            } else if (isFocused) {
              cardStyle = 'border-[#FB923C] bg-[#FFF7ED]/70 text-slate-900 ring-2 ring-[#FB923C] ring-offset-1';
            }

            return (
              <button
                key={choice.id}
                type="button"
                disabled={isChecked}
                onClick={() => {
                  if (isChecked) return;
                  setFocusedOptionIndex(idx);
                  if (draftIdx === idx) {
                    commitCheck(idx);
                  } else {
                    setDraftIdx(idx);
                  }
                }}
                className={`flex items-start gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-left transition ${cardStyle}`}
              >
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-indigo-700 shadow-2xs">
                  {String.fromCharCode(65 + idx)}
                </span>

                <div className="min-w-0 flex-1">
                  {(!hideEnglishSpelling || isChecked) && (
                    <div className="flex items-center justify-between gap-1">
                      <p className="truncate text-sm font-extrabold">{choice.word}</p>
                      <span className="shrink-0 text-[10px] font-semibold text-slate-400">
                        {choice.pos}
                      </span>
                    </div>
                  )}
                  <p
                    className={`line-clamp-2 text-xs leading-snug ${
                      hideEnglishSpelling && !isChecked
                        ? 'font-bold text-slate-800'
                        : 'mt-0.5 text-slate-600'
                    }`}
                  >
                    {choice.meaningVi}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Inline Check / Next Bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-100 bg-indigo-50/55 px-3.5 py-2">
          {!isChecked ? (
            <>
              <span className="text-xs font-medium text-slate-600">
                {(draftIdx ?? focusedOptionIndex) !== null
                  ? `Đang chọn ${String.fromCharCode(65 + (draftIdx ?? focusedOptionIndex ?? 0))} — Nhấn Enter để xác nhận`
                  : 'Dùng ↑↓←→ di chuyển hoặc A–D / 1–4 để chọn'}
              </span>
              <button
                type="button"
                disabled={(draftIdx ?? focusedOptionIndex) === null}
                onClick={() => commitCheck(draftIdx ?? focusedOptionIndex)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-extrabold text-white shadow-2xs transition hover:bg-indigo-700 disabled:opacity-45"
              >
                Kiểm tra
              </button>
            </>
          ) : (
            <>
              <div className="min-w-0 flex-1 text-xs">
                {isPickedCorrect ? (
                  <span className="inline-flex items-center gap-1 font-extrabold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />{' '}
                    {lastXpAwarded ? 'Nghe chuẩn xác! +6 XP' : 'Nghe chuẩn xác! • Ôn lại • +0 XP'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-extrabold text-rose-700">
                    <XCircle className="h-3.5 w-3.5" /> Đáp án: &ldquo;{currentTarget.word}&rdquo;
                  </span>
                )}
                <p className="line-clamp-1 text-[11px] text-slate-600">
                  &ldquo;{currentTarget.exampleEn}&rdquo;
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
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
                        source: isPickedCorrect ? 'manual' : 'mistake',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-2.5 py-1.5 text-xs font-bold text-[#C2410C] hover:bg-[#FFEDD5]"
                  >
                    <Star className="h-3 w-3" />
                    Lưu
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-2xs hover:bg-emerald-700"
                >
                  Câu tiếp
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <ShortcutHintBar
        items={[
          '[↑↓←→] Di chuyển',
          '[A–D / 1–4] Chọn',
          '[Enter] Xác nhận / Tiếp theo',
          '[R] Nghe lại',
        ]}
      />
    </div>
  );
}
