import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { VocabItem } from '../../../data/vocabData';
import { useApp } from '../../../context/AppContext';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import { shuffleArray, speakEnglish } from './speechUtils';

const MASTERY_STORAGE_KEY = 'ctd2_vocab_mastery_v1';

type MasteryStatus = 'mastered' | 'review';
type FlyDirection = 'left' | 'right';

function loadMasteryMap(): Record<string, MasteryStatus> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, MasteryStatus>) : {};
  } catch {
    return {};
  }
}

interface FlashcardModeProps {
  items: VocabItem[];
  deckResetKey: string;
  activeUnitNodeId?: string;
  autoTts: boolean;
  onProgressChange?: (current: number, total: number) => void;
}

export function FlashcardMode({
  items,
  deckResetKey,
  activeUnitNodeId,
  autoTts,
  onProgressChange,
}: FlashcardModeProps) {
  const {
    savedWords,
    saveWord,
    removeSavedWord,
    hasClaimedXp,
    addXp,
    completeNode,
    setMascot,
    openAiTutorWithPrompt,
  } = useApp();

  const [masteryMap, setMasteryMap] = useState<Record<string, MasteryStatus>>(() => loadMasteryMap());
  const [onlyNeedReview, setOnlyNeedReview] = useState(false);
  const [deck, setDeck] = useState<VocabItem[]>(items);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [flashGlow, setFlashGlow] = useState<FlyDirection | null>(null);

  const didDragRef = useRef(false);
  const isFlyingRef = useRef(false);

  // Independent writable GPU MotionValues (no read-only useTransform blocking diagonal fly-up!)
  const cardX = useMotionValue(0);
  const cardY = useMotionValue(0);
  const cardRotate = useMotionValue(0);
  const cardOpacity = useMotionValue(1);
  const rightBadgeOpacity = useMotionValue(0);
  const leftBadgeOpacity = useMotionValue(0);
  const underScale = useMotionValue(0.94);
  const underY = useMotionValue(10);

  const resetMotionInstant = useCallback(() => {
    cardX.stop();
    cardY.stop();
    cardRotate.stop();
    cardOpacity.stop();
    rightBadgeOpacity.stop();
    leftBadgeOpacity.stop();
    underScale.stop();
    underY.stop();

    cardX.set(0);
    cardY.set(0);
    cardRotate.set(0);
    cardOpacity.set(1);
    rightBadgeOpacity.set(0);
    leftBadgeOpacity.set(0);
    underScale.set(0.94);
    underY.set(10);
    isFlyingRef.current = false;
    setFlashGlow(null);
  }, [
    cardOpacity,
    cardRotate,
    cardX,
    cardY,
    leftBadgeOpacity,
    rightBadgeOpacity,
    underScale,
    underY,
  ]);

  // Live tilt, lift, badge fade, and under-card scaling during pointer drag
  useMotionValueEvent(cardX, 'change', (latestX) => {
    if (isFlyingRef.current) return;
    const clamped = Math.max(-220, Math.min(220, latestX));
    const ratio = Math.min(1, Math.abs(clamped) / 160);
    cardRotate.set((clamped / 160) * 14);
    cardY.set(-28 * ratio);
    underScale.set(0.94 + 0.06 * ratio);
    underY.set(10 - 10 * ratio);

    if (clamped > 15) {
      rightBadgeOpacity.set(Math.min(1, (clamped - 15) / 55));
      leftBadgeOpacity.set(0);
    } else if (clamped < -15) {
      leftBadgeOpacity.set(Math.min(1, (-clamped - 15) / 55));
      rightBadgeOpacity.set(0);
    } else {
      rightBadgeOpacity.set(0);
      leftBadgeOpacity.set(0);
    }
  });

  useEffect(() => {
    resetMotionInstant();
    setDeck(items);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowMoreDetails(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckResetKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(masteryMap));
    } catch {
      // Ignore storage errors
    }
  }, [masteryMap]);

  const visibleDeck = useMemo(() => {
    if (!onlyNeedReview) return deck;
    return deck.filter((item) => masteryMap[item.id] !== 'mastered');
  }, [deck, masteryMap, onlyNeedReview]);

  const safeIndex = visibleDeck.length > 0 ? Math.min(currentIndex, visibleDeck.length - 1) : 0;
  const currentCard = visibleDeck[safeIndex];
  const nextCard =
    visibleDeck.length > 1 ? visibleDeck[(safeIndex + 1) % visibleDeck.length] : undefined;

  useEffect(() => {
    onProgressChange?.(visibleDeck.length > 0 ? safeIndex + 1 : 0, visibleDeck.length);
  }, [onProgressChange, safeIndex, visibleDeck.length]);

  // Auto-TTS whenever a new card appears
  useEffect(() => {
    if (!autoTts || !currentCard) return;
    const timer = window.setTimeout(() => {
      speakEnglish(currentCard.word, 'en-US', 1);
    }, 90);
    return () => window.clearTimeout(timer);
  }, [autoTts, currentCard]);

  const masteredInCurrentItems = useMemo(
    () => items.filter((item) => masteryMap[item.id] === 'mastered').length,
    [items, masteryMap]
  );

  const isCurrentCardXpClaimed = currentCard
    ? hasClaimedXp(`vocab:flashcard:${currentCard.id}`)
    : false;

  const isSaved = useMemo(() => {
    if (!currentCard) return false;
    const lower = currentCard.word.toLowerCase();
    return savedWords.some((w) => w.word.trim().toLowerCase() === lower);
  }, [currentCard, savedWords]);

  const commitCardOutcome = useCallback(
    (card: VocabItem, status: MasteryStatus) => {
      const wasMastered = masteryMap[card.id] === 'mastered';
      const nextMap = { ...masteryMap, [card.id]: status };
      setMasteryMap(nextMap);

      if (status === 'mastered' && !wasMastered) {
        const awarded = addXp(5, `Thuộc từ "${card.word}"`, `vocab:flashcard:${card.id}`);
        const newMasteredCount = items.filter((it) => nextMap[it.id] === 'mastered').length;
        if (activeUnitNodeId && newMasteredCount >= Math.min(10, Math.ceil(items.length * 0.5))) {
          completeNode(activeUnitNodeId, card.isCoreExamUnit ? 60 : 50);
        } else if (awarded && newMasteredCount % 10 === 0) {
          setMascot('celebrate', `Tuyệt vời! Đã thuộc ${newMasteredCount} thuật ngữ!`);
          try {
            confetti({ particleCount: 36, spread: 55, origin: { y: 0.7 } });
          } catch {
            // Ignore confetti errors
          }
        }
      } else if (status === 'mastered' && wasMastered) {
        setMascot('cheer', `Ôn lại "${card.word}" • +0 XP`);
      } else if (status === 'review') {
        setMascot('encourage', `Đã đánh dấu "${card.word}" cần ôn lại!`);
      }

      setIsFlipped(false);
      setShowMoreDetails(false);
      if (!onlyNeedReview || status !== 'mastered') {
        setCurrentIndex((prev) => (visibleDeck.length > 0 ? (prev + 1) % visibleDeck.length : 0));
      }
    },
    [
      activeUnitNodeId,
      addXp,
      completeNode,
      items,
      masteryMap,
      onlyNeedReview,
      setMascot,
      visibleDeck.length,
    ]
  );

  const triggerFlyAction = useCallback(
    (status: MasteryStatus) => {
      if (!currentCard || visibleDeck.length === 0) return;

      // Guard rapid key mashing: if already flying, finish immediately & launch new fly
      if (isFlyingRef.current) {
        return;
      }

      const cardSnapshot = currentCard;
      const direction: FlyDirection = status === 'mastered' ? 'right' : 'left';
      isFlyingRef.current = true;
      setFlashGlow(direction);

      if (direction === 'right') {
        rightBadgeOpacity.set(1);
        leftBadgeOpacity.set(0);
      } else {
        leftBadgeOpacity.set(1);
        rightBadgeOpacity.set(0);
      }

      const targetX = direction === 'right' ? 320 : -320;
      const targetRotate = direction === 'right' ? 14 : -14;
      const flyTransition = {
        duration: 0.26,
        ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
      };

      void Promise.all([
        animate(cardX, targetX, flyTransition),
        animate(cardY, -140, flyTransition),
        animate(cardRotate, targetRotate, flyTransition),
        animate(cardOpacity, 0, { duration: 0.24, ease: 'easeIn' }),
        animate(underScale, 1, flyTransition),
        animate(underY, 0, flyTransition),
      ]).then(() => {
        commitCardOutcome(cardSnapshot, status);
        resetMotionInstant();
      });
    },
    [
      cardOpacity,
      cardRotate,
      cardX,
      cardY,
      commitCardOutcome,
      currentCard,
      leftBadgeOpacity,
      resetMotionInstant,
      rightBadgeOpacity,
      underScale,
      underY,
      visibleDeck.length,
    ]
  );

  const snapBackToCenter = useCallback(() => {
    const springCfg = { type: 'spring' as const, stiffness: 360, damping: 26 };
    void animate(cardX, 0, springCfg);
    void animate(cardY, 0, springCfg);
    void animate(cardRotate, 0, springCfg);
    void animate(underScale, 0.94, springCfg);
    void animate(underY, 10, springCfg);
    rightBadgeOpacity.set(0);
    leftBadgeOpacity.set(0);
  }, [cardRotate, cardX, cardY, leftBadgeOpacity, rightBadgeOpacity, underScale, underY]);

  const handleToggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentCard) return;
    if (isSaved) {
      removeSavedWord(currentCard.word);
    } else {
      saveWord({
        word: currentCard.word,
        ipa: currentCard.ipa,
        pos: currentCard.pos,
        meaningVi: currentCard.meaningVi,
        example: currentCard.exampleEn,
        unit: currentCard.unit,
        source: 'manual',
      });
    }
  };

  useStudyShortcuts({
    enabled: visibleDeck.length > 0 && Boolean(currentCard),
    onSpace: () => {
      if (!isFlyingRef.current) setIsFlipped((f) => !f);
    },
    onEnter: () => triggerFlyAction('mastered'),
    onNext: () => triggerFlyAction('mastered'),
    onPrev: () => triggerFlyAction('review'),
    onSelectOption: (idx) => {
      if (idx === 0) triggerFlyAction('review');
      if (idx === 1) triggerFlyAction('mastered');
    },
    onReplayAudio: () => {
      if (currentCard) speakEnglish(currentCard.word, 'en-US', 1);
    },
  });

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-indigo-100 bg-white p-5 text-center text-sm text-slate-500">
        Không tìm thấy từ vựng phù hợp với bộ lọc hiện tại.
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center gap-2">
      {visibleDeck.length === 0 || !currentCard ? (
        <div className="w-full rounded-3xl border border-emerald-200 bg-emerald-50/80 p-5 text-center">
          <Sparkles className="mx-auto mb-1.5 h-7 w-7 text-emerald-600" />
          <h3 className="text-base font-bold text-emerald-900">
            Bạn đã thuộc toàn bộ thẻ trong bộ này!
          </h3>
          <p className="mt-1 text-xs text-emerald-700">
            Tắt lọc &ldquo;Chưa thuộc&rdquo; hoặc chuyển sang Gõ từ / Quiz LMS để kiểm tra phản xạ.
          </p>
          <button
            type="button"
            onClick={() => setOnlyNeedReview(false)}
            className="mt-3 rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Xem lại toàn bộ thẻ
          </button>
        </div>
      ) : (
        <>
          {/* GPU-ACCELERATED LAYERED FLASHCARD DECK */}
          <div
            className="relative h-[clamp(220px,40vh,310px)] w-full select-none"
            style={{ perspective: 1200 }}
          >
            {/* Underneath Next-Card Layer (Blank deck backing scaling smoothly 0.94 -> 1 so text never bleeds through) */}
            {nextCard && (
              <motion.div
                style={{ scale: underScale, y: underY }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 rounded-3xl border-2 border-indigo-100 bg-[#F8FAFC] shadow-xs will-change-transform"
              />
            )}

            {/* Active Top Draggable + Diagonal Fly-Up Card */}
            <motion.div
              data-flashcard-top="true"
              style={{
                x: cardX,
                y: cardY,
                rotate: cardRotate,
                opacity: cardOpacity,
              }}
              drag="x"
              dragElastic={0.85}
              onDragStart={() => {
                didDragRef.current = false;
              }}
              onDrag={(_, info) => {
                if (Math.abs(info.offset.x) > 8) {
                  didDragRef.current = true;
                }
              }}
              onDragEnd={(_, info) => {
                if (isFlyingRef.current) return;
                if (info.offset.x > 65 || info.velocity.x > 280) {
                  triggerFlyAction('mastered');
                } else if (info.offset.x < -65 || info.velocity.x < -280) {
                  triggerFlyAction('review');
                } else {
                  snapBackToCenter();
                }
                window.setTimeout(() => {
                  didDragRef.current = false;
                }, 50);
              }}
              onClick={() => {
                if (didDragRef.current || isFlyingRef.current) return;
                setIsFlipped((f) => !f);
              }}
              className="absolute inset-0 z-10 cursor-grab will-change-transform active:cursor-grabbing"
            >
              {/* Live Drag & Fly Action Badges (Emerald Right / Orange Left) */}
              <motion.div
                style={{ opacity: rightBadgeOpacity }}
                className="pointer-events-none absolute top-3.5 right-4 z-30 rounded-xl border-2 border-emerald-500 bg-emerald-500 px-3 py-1 text-xs font-black tracking-wide text-white shadow-md"
              >
                {isCurrentCardXpClaimed ? 'ÔN LẠI • +0 XP ✓' : 'ĐÃ THUỘC +5 XP ✓'}
              </motion.div>
              <motion.div
                style={{ opacity: leftBadgeOpacity }}
                className="pointer-events-none absolute top-3.5 left-4 z-30 rounded-xl border-2 border-[#FB923C] bg-[#FB923C] px-3 py-1 text-xs font-black tracking-wide text-white shadow-md"
              >
                ↺ CẦN ÔN LẠI
              </motion.div>

              {/* 3D Flip Inner Wrapper */}
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.36, type: 'spring', stiffness: 280, damping: 25 }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative h-full w-full will-change-transform"
              >
                {/* FRONT FACE (100% opaque solid background) */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className={`absolute inset-0 flex flex-col justify-between rounded-3xl border-2 bg-white bg-gradient-to-br from-white via-white to-[#EEF2FF] px-5 py-4 shadow-md transition-colors sm:px-7 sm:py-5 ${
                    flashGlow === 'right'
                      ? 'border-emerald-500 ring-4 ring-emerald-200/80'
                      : flashGlow === 'left'
                        ? 'border-[#FB923C] ring-4 ring-orange-200/80'
                        : 'border-indigo-200/90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          currentCard.isCoreExamUnit
                            ? 'bg-indigo-600 text-white'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        Unit {currentCard.unit} {currentCard.isCoreExamUnit ? '★ Trọng tâm' : ''}
                      </span>
                      <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-extrabold text-[#C2410C]">
                        {currentCard.pos}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-emerald-700">
                        Thuộc {masteredInCurrentItems}/{items.length}
                      </span>
                      <button
                        type="button"
                        onClick={handleToggleSave}
                        title={isSaved ? 'Bỏ lưu khỏi Sổ từ' : 'Lưu vào Từ vựng của tôi'}
                        className={`rounded-xl p-1.5 transition ${
                          isSaved
                            ? 'bg-[#FFEDD5] text-[#EA580C]'
                            : 'bg-slate-100 text-slate-400 hover:bg-[#FFF7ED] hover:text-[#FB923C]'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#FB923C]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div className="my-auto text-center">
                    <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-4xl">
                      {currentCard.word}
                    </h2>
                    <p className="mt-1 font-mono text-xs text-indigo-600 sm:text-sm">
                      {currentCard.ipa}
                    </p>

                    {/* UK & US Pronunciation */}
                    <div className="mt-3 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakEnglish(currentCard.word, 'en-GB');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700 shadow-2xs transition hover:bg-indigo-50"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        UK
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakEnglish(currentCard.word, 'en-US');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1 text-xs font-bold text-white shadow-2xs transition hover:bg-indigo-700"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        US
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                    <span>Vuốt trái: Cần ôn • Vuốt phải: Đã thuộc</span>
                    <span className="font-bold text-indigo-600">Chạm lật mặt sau →</span>
                  </div>
                </div>

                {/* MINIMAL BACK FACE (100% opaque solid background) */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className="absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border-2 border-emerald-300 bg-white bg-gradient-to-br from-white via-[#ECFDF5] to-[#FFF7ED] px-5 py-4 shadow-md sm:px-7 sm:py-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-indigo-700 sm:text-base">
                        {currentCard.word}
                      </span>
                      <span className="rounded-full bg-[#FFF7ED] px-2 py-0.5 text-[11px] font-extrabold text-[#C2410C]">
                        {currentCard.pos}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakEnglish(currentCard.exampleEn, 'en-US', 0.95);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100"
                      >
                        <Volume2 className="h-3 w-3" />
                        Ví dụ
                      </button>
                      <button
                        type="button"
                        onClick={handleToggleSave}
                        className={`rounded-lg p-1.5 ${
                          isSaved
                            ? 'bg-[#FFEDD5] text-[#EA580C]'
                            : 'bg-slate-100 text-slate-400 hover:text-[#FB923C]'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#FB923C]' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div className="my-auto space-y-2 py-1 text-center">
                    <div className="rounded-2xl border border-emerald-200/90 bg-white/95 px-4 py-2 shadow-2xs">
                      <p className="text-base font-black leading-snug text-slate-900 sm:text-xl">
                        {currentCard.meaningVi}
                      </p>
                    </div>

                    <p className="mx-auto max-w-lg text-xs font-medium italic leading-relaxed text-slate-600 sm:text-[13px]">
                      &ldquo;{currentCard.exampleEn}&rdquo;
                    </p>

                    {showMoreDetails && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1 space-y-1 rounded-xl border border-indigo-100 bg-white/95 p-2 text-left text-[11px] text-slate-600 shadow-2xs"
                      >
                        <p>
                          <strong className="text-indigo-700">EN: </strong>
                          {currentCard.definitionEn}
                        </p>
                        {currentCard.exampleVi && (
                          <p>
                            <strong className="text-emerald-700">VI: </strong>
                            {currentCard.exampleVi}
                          </p>
                        )}
                        {currentCard.synonyms && currentCard.synonyms.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1 pt-0.5">
                            <strong className="text-slate-700">Synonyms:</strong>
                            {currentCard.synonyms.map((syn) => (
                              <span
                                key={syn}
                                className="rounded-full bg-indigo-50 px-2 py-0.2 text-[10px] font-semibold text-indigo-700"
                              >
                                {syn}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowMoreDetails((v) => !v);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-bold text-indigo-700 shadow-2xs hover:bg-indigo-50"
                    >
                      {showMoreDetails ? (
                        <>
                          <ChevronUp className="h-3 w-3" />
                          Ẩn chi tiết
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3 w-3" />
                          Xem thêm chi tiết
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openAiTutorWithPrompt(
                          `Giải thích sâu hơn cách dùng thuật ngữ "${currentCard.word}" (${currentCard.meaningVi}) trong bài thi CTD2 và cho thêm 2 câu ví dụ học thuật C1.`,
                          currentCard.exampleEn
                        );
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#EA580C] hover:underline"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      Hỏi Foxy AI
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* SNUG QUICK NAV BAR: ← Cần ôn | Lật thẻ | Đã thuộc → + Deck Tools */}
          <div className="flex w-full items-center justify-between gap-1.5 rounded-2xl border border-indigo-100 bg-white px-2 py-1.5 shadow-2xs sm:px-2.5">
            <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => triggerFlyAction('review')}
                className="inline-flex flex-1 max-w-[155px] items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-2 py-1.5 text-xs font-extrabold text-[#C2410C] transition hover:bg-[#FFEDD5] active:scale-95 sm:px-2.5"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">Ôn</span>
                <span className="hidden sm:inline">← Cần ôn</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isFlyingRef.current) setIsFlipped((f) => !f);
                }}
                className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-indigo-200 bg-indigo-50/80 px-2.5 py-1.5 text-xs font-extrabold text-indigo-700 transition hover:bg-indigo-100 active:scale-95 sm:px-3"
              >
                Lật thẻ
              </button>

              <button
                type="button"
                onClick={() => triggerFlyAction('mastered')}
                className="inline-flex flex-1 max-w-[175px] items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-emerald-600 px-2 py-1.5 text-xs font-extrabold text-white shadow-2xs transition hover:bg-emerald-700 active:scale-95 sm:px-2.5"
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">Thuộc</span>
                <span className="hidden sm:inline">Đã thuộc →</span>
                <span
                  className={`hidden rounded px-1.5 py-0.2 text-[10px] font-black sm:inline ${
                    isCurrentCardXpClaimed
                      ? 'bg-emerald-800/70 text-emerald-100'
                      : 'bg-[#FB923C] text-white'
                  }`}
                >
                  {isCurrentCardXpClaimed ? 'Ôn lại • +0 XP' : '+5 XP'}
                </span>
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setOnlyNeedReview((v) => !v);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                  setShowMoreDetails(false);
                }}
                title="Chỉ hiển thị thẻ chưa thuộc"
                className={`whitespace-nowrap rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  onlyNeedReview
                    ? 'bg-[#FB923C] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <span className="sm:hidden">{onlyNeedReview ? 'Lọc' : 'Chưa'}</span>
                <span className="hidden sm:inline">{onlyNeedReview ? 'Lọc' : 'Chưa thuộc'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMotionInstant();
                  setDeck(shuffleArray(items));
                  setCurrentIndex(0);
                  setIsFlipped(false);
                  setShowMoreDetails(false);
                }}
                title="Trộn thẻ ngẫu nhiên"
                className="shrink-0 rounded-lg bg-indigo-50 p-1.5 text-indigo-700 hover:bg-indigo-100"
              >
                <Shuffle className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <ShortcutHintBar
            items={[
              'Space: Lật thẻ',
              '←: Cần ôn',
              '→ / Enter: Đã thuộc (+5 XP)',
              'R: Nghe lại',
            ]}
          />
        </>
      )}
    </div>
  );
}
