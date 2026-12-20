import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  createClozeSentence,
  VOCAB_ITEMS,
  type VocabContextQuestion,
  type VocabItem,
} from '../../../data/vocabData';
import { useApp } from '../../../context/AppContext';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import { shuffleArray, speakEnglish } from './speechUtils';

interface ContextQuizModeProps {
  questions: VocabContextQuestion[];
  fallbackItems: VocabItem[];
  deckResetKey: string;
  activeUnitNodeId?: string;
  onProgressChange?: (current: number, total: number) => void;
}

function buildDynamicQuestionsFromItems(items: VocabItem[]): VocabContextQuestion[] {
  return items.map((item, idx) => {
    const distractors = shuffleArray(
      VOCAB_ITEMS.filter(
        (v) => v.word.toLowerCase() !== item.word.toLowerCase() && v.unit === item.unit
      )
    );
    const backupDistractors = shuffleArray(
      VOCAB_ITEMS.filter((v) => v.word.toLowerCase() !== item.word.toLowerCase())
    );
    const wrongWords = [...distractors, ...backupDistractors]
      .map((v) => v.word)
      .filter((w, i, arr) => arr.indexOf(w) === i)
      .slice(0, 3);

    const options = shuffleArray([item.word, ...wrongWords]);
    const correctIndex = options.indexOf(item.word);

    return {
      id: `dyn-wb-${item.id}-${idx}`,
      unit: item.unit,
      isCoreExamUnit: Boolean(item.isCoreExamUnit),
      source: 'LMS Cloze',
      questionType: 'fill-blank',
      prompt: createClozeSentence(item.exampleEn, item.word),
      options,
      correctIndex,
      correctAnswer: item.word,
      explanationVi: `${item.word} (${item.pos}): ${item.meaningVi}. Định nghĩa: ${item.definitionEn}`,
      targetWord: item.word,
    };
  });
}

export function ContextQuizMode({
  questions,
  fallbackItems,
  deckResetKey,
  activeUnitNodeId,
  onProgressChange,
}: ContextQuizModeProps) {
  const {
    addXp,
    completeNode,
    recordMistake,
    saveWord,
    savedWords,
    setMascot,
    openAiTutorWithPrompt,
  } = useApp();

  const baseQuestions = useMemo(() => {
    if (questions.length > 0) return questions;
    return buildDynamicQuestionsFromItems(fallbackItems);
  }, [fallbackItems, questions]);

  const [quizSize, setQuizSize] = useState<10 | 20 | 999>(10);
  const [quizList, setQuizList] = useState<VocabContextQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [draftOptIdx, setDraftOptIdx] = useState<number | null>(null);
  const [focusedOptionIndex, setFocusedOptionIndex] = useState<number | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [lastXpAwarded, setLastXpAwarded] = useState<boolean>(false);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const startQuiz = useCallback(
    (limit: 10 | 20 | 999 = quizSize) => {
      const shuffled = shuffleArray(baseQuestions);
      const sliced = limit === 999 ? shuffled : shuffled.slice(0, Math.min(limit, shuffled.length));
      setQuizList(sliced);
      setCurrentIdx(0);
      setDraftOptIdx(null);
      setFocusedOptionIndex(null);
      setIsChecked(false);
      setLastXpAwarded(false);
      setCorrectTotal(0);
      setIsCompleted(false);
    },
    [baseQuestions, quizSize]
  );

  useEffect(() => {
    startQuiz(quizSize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckResetKey, quizSize]);

  useEffect(() => {
    onProgressChange?.(
      quizList.length > 0 ? Math.min(currentIdx + 1, quizList.length) : 0,
      quizList.length
    );
  }, [currentIdx, onProgressChange, quizList.length]);

  const currentQ = quizList[currentIdx];

  const matchedVocabItem = useMemo(() => {
    if (!currentQ) return undefined;
    const key = (currentQ.targetWord || currentQ.correctAnswer).trim().toLowerCase();
    return VOCAB_ITEMS.find((v) => v.word.trim().toLowerCase() === key);
  }, [currentQ]);

  const wordToSave =
    matchedVocabItem?.word || currentQ?.targetWord || currentQ?.correctAnswer || '';

  const isSaved = useMemo(() => {
    if (!wordToSave) return false;
    return savedWords.some((w) => w.word.trim().toLowerCase() === wordToSave.toLowerCase());
  }, [savedWords, wordToSave]);

  const commitAnswer = useCallback(
    (optIdx: number | null = draftOptIdx) => {
      if (!currentQ || isChecked || optIdx === null) return;
      setDraftOptIdx(optIdx);
      setIsChecked(true);

      const isRight = optIdx === currentQ.correctIndex;
      if (isRight) {
        setCorrectTotal((c) => c + 1);
        const xpKey = currentQ.id.startsWith('dyn-wb-')
          ? `vocab:context:wb:${(currentQ.targetWord || currentQ.correctAnswer).trim().toLowerCase()}`
          : `vocab:context:${currentQ.id}`;
        const awarded = addXp(8, `Đúng câu ngữ cảnh Unit ${currentQ.unit}`, xpKey);
        setLastXpAwarded(awarded);
        if (awarded && (correctTotal + 1) % 4 === 0) {
          setMascot('celebrate', 'Phản xạ ngữ cảnh học thuật quá đỉnh!');
        }
      } else {
        setLastXpAwarded(false);
        const pickedText = currentQ.options[optIdx];
        recordMistake({
          stage: 'vocab',
          unit: currentQ.unit,
          questionType: `Vocab Context (${currentQ.source})`,
          prompt: currentQ.prompt,
          options: currentQ.options,
          userAnswer: pickedText,
          correctAnswer: currentQ.correctAnswer,
          explanation: currentQ.explanationVi,
        });
        setMascot('encourage', 'Đã lưu câu sai vào Ngân hàng lỗi sai để ôn lại!');
      }
    },
    [addXp, correctTotal, currentQ, draftOptIdx, isChecked, recordMistake, setMascot]
  );

  const handleNext = useCallback(() => {
    if (!currentQ) return;
    if (currentIdx + 1 >= quizList.length) {
      setIsCompleted(true);
      const finalRatio = quizList.length > 0 ? correctTotal / quizList.length : 0;
      if (finalRatio >= 0.7) {
        if (activeUnitNodeId) {
          completeNode(activeUnitNodeId, currentQ.isCoreExamUnit ? 60 : 50);
        } else {
          addXp(
            25,
            'Hoàn thành Trắc nghiệm Ngữ cảnh CTD2',
            `vocab:context-complete:${deckResetKey}`
          );
        }
        try {
          confetti({ particleCount: 70, spread: 68, origin: { y: 0.65 } });
        } catch {
          // Ignore confetti errors
        }
      }
      return;
    }
    setCurrentIdx((i) => i + 1);
    setDraftOptIdx(null);
    setFocusedOptionIndex(null);
    setIsChecked(false);
    setLastXpAwarded(false);
  }, [activeUnitNodeId, addXp, completeNode, correctTotal, currentIdx, currentQ, deckResetKey, quizList.length]);

  useStudyShortcuts({
    enabled: baseQuestions.length > 0,
    optionNavigation: {
      count: currentQ ? currentQ.options.length : 0,
      layout: 'grid-2x2',
      focusedIndex: focusedOptionIndex,
      onFocusChange: setFocusedOptionIndex,
      locked: isCompleted || isChecked,
    },
    onSelectOption: (optIdx) => {
      if (isCompleted || isChecked || !currentQ || optIdx < 0 || optIdx >= currentQ.options.length) {
        return;
      }
      setFocusedOptionIndex(optIdx);
      setDraftOptIdx(optIdx);
    },
    onEnter: () => {
      if (isCompleted) {
        startQuiz(quizSize);
        return;
      }
      if (!isChecked) {
        const target = focusedOptionIndex ?? draftOptIdx;
        if (target !== null) commitAnswer(target);
      } else {
        handleNext();
      }
    },
    onSpace: () => {
      if (!currentQ || isCompleted) return;
      if (!isChecked) {
        const target = focusedOptionIndex ?? draftOptIdx;
        if (target !== null) {
          commitAnswer(target);
        } else {
          speakEnglish(currentQ.prompt.replace(/______/g, 'blank'), 'en-US', 0.95);
        }
      } else {
        speakEnglish(currentQ.correctAnswer, 'en-US');
      }
    },
    onReplayAudio: () => {
      if (!currentQ) return;
      if (isChecked) {
        speakEnglish(currentQ.correctAnswer, 'en-US');
      } else {
        speakEnglish(currentQ.prompt.replace(/______/g, 'blank'), 'en-US', 0.95);
      }
    },
  });

  if (baseQuestions.length === 0 || (!currentQ && !isCompleted)) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-indigo-100 bg-white p-5 text-center text-sm text-slate-500">
        Chưa có câu hỏi ngữ cảnh cho bộ lọc hiện tại.
      </div>
    );
  }

  if (isCompleted) {
    const pct = Math.round((correctTotal / quizList.length) * 100);
    return (
      <div className="mx-auto max-w-xl rounded-3xl border-2 border-indigo-200 bg-white p-6 text-center shadow-sm">
        <Award className="mx-auto h-10 w-10 text-indigo-600" />
        <h3 className="mt-2 text-xl font-extrabold text-slate-900">
          Kết quả: {correctTotal}/{quizList.length} câu ({pct}%)
        </h3>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          {pct >= 80
            ? 'Xuất sắc! Bạn đã nắm rất chắc từ vựng Part 2 KTHP của chặng này.'
            : 'Các câu chưa đúng đã lưu vào Ngân hàng lỗi sai để bạn ôn tập lại.'}
        </p>
        <button
          type="button"
          onClick={() => startQuiz(quizSize)}
          className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-indigo-600 px-5 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-700 sm:text-sm"
        >
          <RotateCcw className="h-4 w-4" />
          Làm đề ngẫu nhiên mới [Enter]
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col justify-center gap-2.5">
      <div className="rounded-3xl border border-indigo-200 bg-white p-4 shadow-sm sm:p-5">
        {/* Compact Quiz Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span
              className={`rounded-full px-2.5 py-0.5 font-bold ${
                currentQ.isCoreExamUnit
                  ? 'bg-indigo-600 text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              U{currentQ.unit} {currentQ.isCoreExamUnit ? '★' : ''}
            </span>
            <span className="rounded-full bg-[#FFF7ED] px-2 py-0.5 font-bold text-[#C2410C]">
              {currentQ.source}
            </span>
            <span className="font-bold text-emerald-700">Đúng: {correctTotal}</span>
          </div>

          <div className="flex items-center gap-1">
            {([10, 20, 999] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setQuizSize(sz)}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-bold transition ${
                  quizSize === sz
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {sz === 999 ? `All (${baseQuestions.length})` : `${sz}`}
              </button>
            ))}

            <button
              type="button"
              onClick={() =>
                speakEnglish(currentQ.prompt.replace(/______/g, 'blank'), 'en-US', 0.95)
              }
              title="Nghe câu hỏi (R)"
              className="ml-1 rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <Volume2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Question Stem */}
        <h3 className="mt-2.5 text-sm font-extrabold leading-snug text-slate-900 sm:text-base">
          {currentQ.prompt}
        </h3>

        {/* 2x2 Options Grid */}
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {currentQ.options.map((opt, idx) => {
            const isRight = idx === currentQ.correctIndex;
            const isPicked = idx === draftOptIdx;
            const isFocused = !isChecked && idx === focusedOptionIndex;

            let btnClass =
              'border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-800';
            if (isChecked) {
              if (isRight) {
                btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200';
              } else if (isPicked) {
                btnClass = 'border-rose-400 bg-rose-50 text-rose-900';
              } else {
                btnClass = 'border-slate-200 bg-white text-slate-400 opacity-75';
              }
            } else if (isPicked) {
              btnClass = isFocused
                ? 'border-indigo-600 bg-indigo-50/90 text-indigo-950 ring-2 ring-[#FB923C] ring-offset-1'
                : 'border-indigo-600 bg-indigo-50/90 text-indigo-950 ring-2 ring-indigo-200';
            } else if (isFocused) {
              btnClass = 'border-[#FB923C] bg-[#FFF7ED]/70 text-slate-900 ring-2 ring-[#FB923C] ring-offset-1';
            }

            return (
              <button
                key={`${currentQ.id}-${idx}`}
                type="button"
                disabled={isChecked}
                onClick={() => {
                  if (isChecked) return;
                  setFocusedOptionIndex(idx);
                  if (draftOptIdx === idx) {
                    commitAnswer(idx);
                  } else {
                    setDraftOptIdx(idx);
                  }
                }}
                className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2.5 text-left text-xs font-bold transition sm:text-sm ${btnClass}`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-indigo-700 shadow-2xs">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </div>
                {isChecked && isRight && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                )}
                {isChecked && isPicked && !isRight && (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                )}
              </button>
            );
          })}
        </div>

        {/* Inline Check / Explanation / Next Bar */}
        <div className="mt-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5">
          {!isChecked ? (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">
                {(draftOptIdx ?? focusedOptionIndex) !== null
                  ? `Đang chọn ${String.fromCharCode(65 + (draftOptIdx ?? focusedOptionIndex ?? 0))} — Nhấn Enter để xác nhận`
                  : 'Dùng ↑↓←→ di chuyển hoặc A–D / 1–4 để chọn'}
              </span>
              <button
                type="button"
                disabled={(draftOptIdx ?? focusedOptionIndex) === null}
                onClick={() => commitAnswer(draftOptIdx ?? focusedOptionIndex)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-extrabold text-white shadow-2xs transition hover:bg-indigo-700 disabled:opacity-45"
              >
                Kiểm tra
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span
                  className={`text-xs font-extrabold sm:text-sm ${
                    draftOptIdx === currentQ.correctIndex ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {draftOptIdx === currentQ.correctIndex
                    ? lastXpAwarded
                      ? '✓ Chính xác! +8 XP'
                      : '✓ Chính xác! • Ôn lại • +0 XP'
                    : `✗ Đáp án: ${currentQ.correctAnswer}`}
                </span>

                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => speakEnglish(currentQ.correctAnswer, 'en-US')}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-indigo-700 shadow-2xs hover:bg-indigo-50"
                  >
                    <Volume2 className="h-3 w-3" />
                    Nghe
                  </button>

                  {!isSaved && wordToSave && (
                    <button
                      type="button"
                      onClick={() =>
                        saveWord({
                          word: wordToSave,
                          ipa: matchedVocabItem?.ipa,
                          pos: matchedVocabItem?.pos,
                          meaningVi: matchedVocabItem?.meaningVi || currentQ.explanationVi,
                          example: currentQ.prompt.replace('______', currentQ.correctAnswer),
                          unit: currentQ.unit,
                          source: draftOptIdx === currentQ.correctIndex ? 'manual' : 'mistake',
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#FDBA74] bg-[#FFF7ED] px-2 py-1 text-[11px] font-bold text-[#C2410C] hover:bg-[#FFEDD5]"
                    >
                      <Star className="h-3 w-3" />
                      Lưu
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      openAiTutorWithPrompt(
                        `Giải thích chi tiết câu trắc nghiệm từ vựng CTD2 sau và phân biệt cả 4 đáp án A, B, C, D:\nCâu hỏi: ${currentQ.prompt}\nCác lựa chọn: ${currentQ.options.join(' | ')}\nĐáp án đúng: ${currentQ.correctAnswer}`,
                        currentQ.prompt
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-bold text-slate-700 shadow-2xs hover:bg-slate-50"
                  >
                    <HelpCircle className="h-3 w-3 text-indigo-600" />
                    Foxy AI
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white shadow-2xs hover:bg-emerald-700"
                  >
                    {currentIdx + 1 >= quizList.length ? 'Tổng kết' : 'Tiếp'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <p className="max-h-16 overflow-y-auto text-[11px] leading-relaxed text-slate-700 sm:text-xs">
                <strong>Giải thích: </strong>
                {currentQ.explanationVi}
              </p>
            </div>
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
