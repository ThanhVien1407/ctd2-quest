import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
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
import { shuffleArray, speakEnglish } from './speechUtils';

interface ContextQuizModeProps {
  questions: VocabContextQuestion[];
  fallbackItems: VocabItem[];
  activeUnitNodeId?: string;
  quizScopeLabel: string;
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
  activeUnitNodeId,
  quizScopeLabel,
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
  const [selectedOptIdx, setSelectedOptIdx] = useState<number | null>(null);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const startQuiz = useCallback(
    (limit: 10 | 20 | 999 = quizSize) => {
      const shuffled = shuffleArray(baseQuestions);
      const sliced = limit === 999 ? shuffled : shuffled.slice(0, Math.min(limit, shuffled.length));
      setQuizList(sliced);
      setCurrentIdx(0);
      setSelectedOptIdx(null);
      setCorrectTotal(0);
      setIsCompleted(false);
    },
    [baseQuestions, quizSize]
  );

  useEffect(() => {
    startQuiz(quizSize);
  }, [baseQuestions, quizSize, startQuiz]);

  const currentQ = quizList[currentIdx];

  const matchedVocabItem = useMemo(() => {
    if (!currentQ) return undefined;
    const key = (currentQ.targetWord || currentQ.correctAnswer).trim().toLowerCase();
    return VOCAB_ITEMS.find((v) => v.word.trim().toLowerCase() === key);
  }, [currentQ]);

  const wordToSave = matchedVocabItem?.word || currentQ?.targetWord || currentQ?.correctAnswer || '';

  const isSaved = useMemo(() => {
    if (!wordToSave) return false;
    return savedWords.some((w) => w.word.trim().toLowerCase() === wordToSave.toLowerCase());
  }, [savedWords, wordToSave]);

  if (baseQuestions.length === 0 || !currentQ) {
    return (
      <div className="rounded-2xl border border-indigo-100 bg-white p-8 text-center text-slate-500">
        Chưa có câu hỏi ngữ cảnh cho bộ lọc hiện tại.
      </div>
    );
  }

  const handleChoose = (optIdx: number) => {
    if (selectedOptIdx !== null) return;
    setSelectedOptIdx(optIdx);

    const isRight = optIdx === currentQ.correctIndex;
    if (isRight) {
      setCorrectTotal((c) => c + 1);
      addXp(8, `Đúng câu ngữ cảnh Unit ${currentQ.unit}`);
      if ((correctTotal + 1) % 4 === 0) {
        setMascot('celebrate', 'Phản xạ ngữ cảnh học thuật quá đỉnh!');
      }
    } else {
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
      setMascot('encourage', 'Đã lưu câu sai vào Ngân hàng lỗi sai để bạn ôn lại chắc điểm A+!');
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= quizList.length) {
      setIsCompleted(true);
      const finalRatio = quizList.length > 0 ? correctTotal / quizList.length : 0;
      if (finalRatio >= 0.7) {
        if (activeUnitNodeId) {
          completeNode(activeUnitNodeId, currentQ.isCoreExamUnit ? 60 : 50);
        } else {
          addXp(25, 'Hoàn thành bài Trắc nghiệm Ngữ cảnh CTD2');
        }
        try {
          confetti({ particleCount: 75, spread: 70, origin: { y: 0.65 } });
        } catch {
          // Ignore confetti errors
        }
      }
      return;
    }
    setCurrentIdx((i) => i + 1);
    setSelectedOptIdx(null);
  };

  if (isCompleted) {
    const pct = Math.round((correctTotal / quizList.length) * 100);
    return (
      <div className="mx-auto max-w-xl rounded-3xl border-2 border-indigo-200 bg-white p-7 text-center shadow-sm">
        <Award className="mx-auto h-12 w-12 text-indigo-600" />
        <h3 className="mt-3 text-2xl font-extrabold text-slate-900">
          Kết quả: {correctTotal}/{quizList.length} câu ({pct}%)
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">
          {pct >= 80
            ? 'Xuất sắc! Bạn đã nắm rất chắc từ vựng Part 2 KTHP của chặng này.'
            : 'Mọi câu trả lời chưa đúng đã được tự động lưu vào Ngân hàng lỗi sai để ôn tập lại.'}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => startQuiz(quizSize)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
          >
            <RotateCcw className="h-4 w-4" />
            Làm đề ngẫu nhiên mới
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Quiz controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-100 bg-white p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-indigo-700">
            <BookOpenCheck className="h-3.5 w-3.5" />
            {quizScopeLabel}
          </span>
          <span className="text-slate-600">
            Câu <strong>{currentIdx + 1}</strong>/{quizList.length}
          </span>
          <span className="text-emerald-700">
            Đúng: <strong>{correctTotal}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {([10, 20, 999] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setQuizSize(sz)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                quizSize === sz
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {sz === 999 ? `Tất cả (${baseQuestions.length})` : `${sz} câu`}
            </button>
          ))}
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-indigo-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                currentQ.isCoreExamUnit
                  ? 'bg-indigo-600 text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              Unit {currentQ.unit} {currentQ.isCoreExamUnit ? '★ Trọng tâm' : ''}
            </span>
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              Nguồn: {currentQ.source}
            </span>
          </div>

          <button
            type="button"
            onClick={() => speakEnglish(currentQ.prompt.replace(/______/g, 'blank'), 'en-US', 0.95)}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Nghe câu hỏi
          </button>
        </div>

        {/* Stem */}
        <h3 className="mt-4 text-base font-extrabold leading-relaxed text-slate-900 sm:text-lg">
          {currentQ.prompt}
        </h3>

        {/* 4 Options */}
        <div className="mt-5 space-y-2.5">
          {currentQ.options.map((opt, idx) => {
            const isAnswered = selectedOptIdx !== null;
            const isRight = idx === currentQ.correctIndex;
            const isPicked = idx === selectedOptIdx;

            let btnClass =
              'border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-indigo-50/50 text-slate-800';
            if (isAnswered) {
              if (isRight) {
                btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-200';
              } else if (isPicked) {
                btnClass = 'border-rose-400 bg-rose-50 text-rose-900';
              } else {
                btnClass = 'border-slate-200 bg-white text-slate-400 opacity-75';
              }
            }

            return (
              <button
                key={`${currentQ.id}-${idx}`}
                type="button"
                disabled={isAnswered}
                onClick={() => handleChoose(idx)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition ${btnClass}`}
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-extrabold text-indigo-700 shadow-2xs">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </div>
                {isAnswered && isRight && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />}
                {isAnswered && isPicked && !isRight && (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation Box */}
        {selectedOptIdx !== null && (
          <div className="mt-5 space-y-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`text-sm font-extrabold ${
                  selectedOptIdx === currentQ.correctIndex ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {selectedOptIdx === currentQ.correctIndex
                  ? '✓ Chính xác! +8 XP'
                  : `✗ Đáp án đúng: ${currentQ.correctAnswer}`}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => speakEnglish(currentQ.correctAnswer, 'en-US')}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-indigo-700 shadow-2xs hover:bg-indigo-50"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Phát âm đáp án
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
                        source: selectedOptIdx === currentQ.correctIndex ? 'manual' : 'mistake',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100"
                  >
                    <Star className="h-3.5 w-3.5" />
                    Lưu vào Sổ từ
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
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-indigo-600" />
                  Hỏi AI
                </button>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
              <strong>Giải thích: </strong>
              {currentQ.explanationVi}
            </p>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-indigo-700"
              >
                {currentIdx + 1 >= quizList.length ? 'Xem tổng kết điểm' : 'Câu tiếp theo'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
