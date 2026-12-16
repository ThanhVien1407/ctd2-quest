import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  HelpCircle,
  MoveHorizontal,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { VocabItem } from '../../../data/vocabData';
import { useApp } from '../../../context/AppContext';
import { shuffleArray, speakEnglish } from './speechUtils';

const MASTERY_STORAGE_KEY = 'ctd2_vocab_mastery_v1';

type MasteryStatus = 'mastered' | 'review';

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
  activeUnitNodeId?: string;
  deckLabel: string;
}

export function FlashcardMode({ items, activeUnitNodeId, deckLabel }: FlashcardModeProps) {
  const { savedWords, saveWord, removeSavedWord, addXp, completeNode, setMascot, openAiTutorWithPrompt } =
    useApp();

  const [masteryMap, setMasteryMap] = useState<Record<string, MasteryStatus>>(() => loadMasteryMap());
  const [onlyNeedReview, setOnlyNeedReview] = useState(false);
  const [deck, setDeck] = useState<VocabItem[]>(items);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);
  const didDragRef = useRef(false);

  useEffect(() => {
    setDeck(items);
    setCurrentIndex(0);
    setIsFlipped(false);
    setShowMoreDetails(false);
  }, [items]);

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

  const masteredInCurrentItems = useMemo(
    () => items.filter((item) => masteryMap[item.id] === 'mastered').length,
    [items, masteryMap]
  );
  const reviewInCurrentItems = useMemo(
    () => items.filter((item) => masteryMap[item.id] === 'review').length,
    [items, masteryMap]
  );

  const isSaved = useMemo(() => {
    if (!currentCard) return false;
    const lower = currentCard.word.toLowerCase();
    return savedWords.some((w) => w.word.trim().toLowerCase() === lower);
  }, [currentCard, savedWords]);

  const goNext = useCallback(() => {
    if (visibleDeck.length === 0) return;
    setSlideDir(1);
    setIsFlipped(false);
    setShowMoreDetails(false);
    setCurrentIndex((prev) => (prev + 1) % visibleDeck.length);
  }, [visibleDeck.length]);

  const goPrev = useCallback(() => {
    if (visibleDeck.length === 0) return;
    setSlideDir(-1);
    setIsFlipped(false);
    setShowMoreDetails(false);
    setCurrentIndex((prev) => (prev - 1 + visibleDeck.length) % visibleDeck.length);
  }, [visibleDeck.length]);

  const markStatus = useCallback(
    (status: MasteryStatus) => {
      if (!currentCard) return;
      const wasMastered = masteryMap[currentCard.id] === 'mastered';
      const nextMap = { ...masteryMap, [currentCard.id]: status };
      setMasteryMap(nextMap);

      if (status === 'mastered' && !wasMastered) {
        addXp(5, `Thuộc từ "${currentCard.word}"`);
        const newMasteredCount = items.filter((it) => nextMap[it.id] === 'mastered').length;
        if (activeUnitNodeId && newMasteredCount >= Math.min(10, Math.ceil(items.length * 0.5))) {
          completeNode(activeUnitNodeId, currentCard.isCoreExamUnit ? 60 : 50);
        } else if (newMasteredCount % 10 === 0) {
          setMascot('celebrate', `Tuyệt vời! Đã thuộc ${newMasteredCount} thuật ngữ trong bộ này!`);
          try {
            confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
          } catch {
            // Ignore confetti errors
          }
        }
      } else if (status === 'review') {
        setMascot('encourage', `Đã đánh dấu "${currentCard.word}" để ôn kỹ lại!`);
      }

      setShowMoreDetails(false);
      if (!onlyNeedReview || status !== 'mastered') {
        goNext();
      } else {
        setIsFlipped(false);
      }
    },
    [activeUnitNodeId, addXp, completeNode, currentCard, goNext, items, masteryMap, onlyNeedReview, setMascot]
  );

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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === '1') {
        e.preventDefault();
        markStatus('review');
      } else if (e.key === '2') {
        e.preventDefault();
        markStatus('mastered');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, markStatus]);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-indigo-100 bg-white p-6 text-center text-slate-500">
        Không tìm thấy từ vựng phù hợp với bộ lọc hiện tại.
      </div>
    );
  }

  const progressPct = Math.round((masteredInCurrentItems / items.length) * 100);

  return (
    <div className="flex flex-col gap-2.5">
      {/* TOP RAPID NAVIGATION & MASTERY BAR (Placed directly ABOVE the Flashcard for zero-scroll rapid clicking) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-100 bg-white px-3 py-2 shadow-2xs">
        {/* Left: Deck & Mastery Progress */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-bold text-indigo-700">
            {deckLabel}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            <strong>{masteredInCurrentItems}</strong>/{items.length} ({progressPct}%)
          </span>
          {reviewInCurrentItems > 0 && (
            <span className="rounded-md bg-[#FFF7ED] px-2 py-0.5 font-bold text-[#EA580C]">
              Cần ôn: {reviewInCurrentItems}
            </span>
          )}
        </div>

        {/* Center: Rapid Action Controls ABOVE Card */}
        {visibleDeck.length > 0 && currentCard && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              title="Thẻ trước (Phím ←)"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 active:scale-95"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Trước
            </button>

            <button
              type="button"
              onClick={() => markStatus('review')}
              title="Đánh dấu Cần ôn & qua thẻ tiếp (Phím 1)"
              className="inline-flex items-center gap-1 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-3 py-1.5 text-xs font-extrabold text-[#C2410C] transition hover:bg-[#FFEDD5] active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Cần ôn [1]
            </button>

            <button
              type="button"
              onClick={() => markStatus('mastered')}
              title="Đánh dấu Đã thuộc +5 XP & qua thẻ tiếp (Phím 2)"
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-2xs transition hover:bg-emerald-700 active:scale-95"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đã thuộc [2]
              <span className="rounded bg-[#FB923C] px-1.5 py-0.2 text-[10px] font-black text-white">
                +5 XP
              </span>
            </button>

            <button
              type="button"
              onClick={goNext}
              title="Thẻ tiếp theo (Phím →)"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 active:scale-95"
            >
              Tiếp
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Right: Filter & Shuffle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setOnlyNeedReview((v) => !v);
              setCurrentIndex(0);
              setIsFlipped(false);
              setShowMoreDetails(false);
            }}
            className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
              onlyNeedReview
                ? 'bg-[#FB923C] text-white shadow-2xs'
                : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {onlyNeedReview ? 'Lọc: Chưa thuộc' : 'Chưa thuộc'}
          </button>

          <button
            type="button"
            onClick={() => {
              setDeck(shuffleArray(items));
              setCurrentIndex(0);
              setIsFlipped(false);
              setShowMoreDetails(false);
            }}
            title="Trộn ngẫu nhiên bộ thẻ"
            className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50/70 px-2.5 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Trộn
          </button>
        </div>
      </div>

      {visibleDeck.length === 0 || !currentCard ? (
        <div className="mx-auto w-full max-w-2xl rounded-3xl border border-emerald-200 bg-emerald-50/80 p-7 text-center">
          <Sparkles className="mx-auto mb-2 h-8 w-8 text-emerald-600" />
          <h3 className="text-base font-bold text-emerald-900">
            Bạn đã thuộc toàn bộ thẻ trong bộ này!
          </h3>
          <p className="mt-1 text-xs text-emerald-700 sm:text-sm">
            Tắt bộ lọc &ldquo;Chưa thuộc&rdquo; hoặc chuyển sang Gõ từ / Trắc nghiệm LMS để kiểm tra phản xạ.
          </p>
          <button
            type="button"
            onClick={() => setOnlyNeedReview(false)}
            className="mt-3 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            Xem lại toàn bộ thẻ
          </button>
        </div>
      ) : (
        /* ZERO-SCROLL 100VH FLASHCARD STAGE WITH FLANKING ARROWS & DRAG-SWIPE */
        <div className="mx-auto flex w-full max-w-4xl items-center justify-center gap-3">
          {/* Desktop Left Flanking Button */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Thẻ trước"
            className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-100 bg-white text-slate-600 shadow-xs transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 md:inline-flex"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          {/* Draggable + 3D Flip Card Container */}
          <div className="w-full max-w-2xl" style={{ perspective: 1200 }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentCard.id}
                initial={{
                  opacity: 0,
                  x: slideDir === 0 ? 0 : slideDir > 0 ? 36 : -36,
                }}
                animate={{ opacity: 1, x: 0 }}
                exit={{
                  opacity: 0,
                  x: slideDir >= 0 ? -36 : 36,
                }}
                transition={{ duration: 0.16 }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.28}
                onDragStart={() => {
                  didDragRef.current = false;
                }}
                onDrag={(_, info) => {
                  if (Math.abs(info.offset.x) > 10) {
                    didDragRef.current = true;
                  }
                }}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -75 || info.velocity.x < -420) {
                    goNext();
                  } else if (info.offset.x > 75 || info.velocity.x > 420) {
                    goPrev();
                  }
                  window.setTimeout(() => {
                    didDragRef.current = false;
                  }, 60);
                }}
                onClick={() => {
                  if (didDragRef.current) return;
                  setIsFlipped((f) => !f);
                }}
                className="cursor-grab select-none active:cursor-grabbing"
              >
                <motion.div
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ duration: 0.42, type: 'spring', stiffness: 260, damping: 25 }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative h-[clamp(275px,50vh,380px)] w-full"
                >
                  {/* FRONT FACE */}
                  <div
                    style={{ backfaceVisibility: 'hidden' }}
                    className="absolute inset-0 flex flex-col justify-between rounded-3xl border-2 border-indigo-200/90 bg-gradient-to-br from-white via-white to-indigo-50/55 px-6 py-5 shadow-md sm:px-8 sm:py-6"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            currentCard.isCoreExamUnit
                              ? 'bg-indigo-600 text-white'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          Unit {currentCard.unit} {currentCard.isCoreExamUnit ? '★ Trọng tâm' : ''}
                        </span>
                        <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-xs font-extrabold text-[#C2410C]">
                          {currentCard.pos}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">
                          {safeIndex + 1} / {visibleDeck.length}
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
                          <Star className={`h-4 w-4 ${isSaved ? 'fill-[#FB923C]' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <div className="my-auto text-center">
                      <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-4xl">
                        {currentCard.word}
                      </h2>
                      <p className="mt-1.5 font-mono text-sm text-indigo-600 sm:text-base">
                        {currentCard.ipa}
                      </p>

                      {/* UK & US Pronunciation */}
                      <div className="mt-4 flex items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakEnglish(currentCard.word, 'en-GB');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-1.5 text-xs font-bold text-indigo-700 shadow-2xs transition hover:bg-indigo-50"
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
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-indigo-700"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          US
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MoveHorizontal className="h-3.5 w-3.5 text-[#FB923C]" />
                        Kéo ngang chuyển thẻ • Space: Lật • 1/2: Đánh dấu
                      </span>
                      <span className="font-bold text-indigo-600">Lật xem nghĩa →</span>
                    </div>
                  </div>

                  {/* MINIMAL BACK FACE (Decluttered: ONLY POS + Main Vietnamese Meaning + 1 Short Example Sentence + "Xem thêm chi tiết" toggle) */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className="absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-white via-emerald-50/45 to-[#FFF7ED]/60 px-6 py-5 shadow-md sm:px-8 sm:py-6"
                  >
                    {/* Minimal Back Header */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-indigo-700 sm:text-base">
                          {currentCard.word}
                        </span>
                        <span className="rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-xs font-extrabold text-[#C2410C]">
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
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          Nghe ví dụ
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
                          <Star className={`h-4 w-4 ${isSaved ? 'fill-[#FB923C]' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Core 3 Essentials: MeaningVi + POS + 1 Short Example Sentence */}
                    <div className="my-auto space-y-3 py-2 text-center">
                      <div className="rounded-2xl border border-emerald-200/90 bg-white/90 px-4 py-3.5 shadow-2xs">
                        <p className="text-lg font-black leading-snug text-slate-900 sm:text-2xl">
                          {currentCard.meaningVi}
                        </p>
                      </div>

                      <p className="mx-auto max-w-xl text-xs font-medium italic leading-relaxed text-slate-600 sm:text-sm">
                        &ldquo;{currentCard.exampleEn}&rdquo;
                      </p>

                      {/* Collapsible Extra Details Drawer */}
                      {showMoreDetails && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-2 space-y-1.5 rounded-2xl border border-indigo-100 bg-white/95 p-3 text-left text-xs text-slate-600 shadow-2xs"
                        >
                          <p>
                            <strong className="text-indigo-700">EN Definition: </strong>
                            {currentCard.definitionEn}
                          </p>
                          {currentCard.exampleVi && (
                            <p>
                              <strong className="text-emerald-700">Dịch ví dụ: </strong>
                              {currentCard.exampleVi}
                            </p>
                          )}
                          {currentCard.synonyms && currentCard.synonyms.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 pt-0.5">
                              <strong className="text-slate-700">Từ liên quan:</strong>
                              {currentCard.synonyms.map((syn) => (
                                <span
                                  key={syn}
                                  className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700"
                                >
                                  {syn}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Footer: Toggle "Xem thêm chi tiết" & Ask AI */}
                    <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowMoreDetails((v) => !v);
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700 shadow-2xs transition hover:bg-indigo-50"
                      >
                        {showMoreDetails ? (
                          <>
                            <ChevronUp className="h-3.5 w-3.5" />
                            Ẩn chi tiết
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-3.5 w-3.5" />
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
                        className="inline-flex items-center gap-1 font-bold text-[#EA580C] hover:underline"
                      >
                        <HelpCircle className="h-3.5 w-3.5" />
                        Hỏi AI C1
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Desktop Right Flanking Button */}
          <button
            type="button"
            onClick={goNext}
            aria-label="Thẻ tiếp theo"
            className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-100 bg-white text-slate-600 shadow-xs transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 md:inline-flex"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  );
}
