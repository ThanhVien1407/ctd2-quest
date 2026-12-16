import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  LocateFixed,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  isBlankAnswerCorrect,
  READING_MODE_META,
  type ReadingMcqQuestion,
  type ReadingModeId,
  type ReadingPassage,
  type ReadingTfngQuestion,
  type ReadingVocabQuestion,
  type SummaryBlankItem,
  type TfngValue,
} from '../../../data/readingData';
import type { SavedWord } from '../../../types/app';

export interface PassageAttemptState {
  mcqAnswers: Record<string, number>;
  summaryAnswers: Record<string, string>;
  tfngAnswers: Record<string, TfngValue>;
  vocabAnswers: Record<string, number>;
  submittedModes: Partial<Record<ReadingModeId, { correct: number; total: number }>>;
}

export function createEmptyAttemptState(): PassageAttemptState {
  return {
    mcqAnswers: {},
    summaryAnswers: {},
    tfngAnswers: {},
    vocabAnswers: {},
    submittedModes: {},
  };
}

interface QuestionsWorkspacePaneProps {
  passage: ReadingPassage;
  activeMode: ReadingModeId;
  onChangeMode: (mode: ReadingModeId) => void;
  attempt: PassageAttemptState;
  onSelectMcq: (questionId: string, optionIndex: number) => void;
  onChangeBlank: (blankId: string, value: string) => void;
  onSelectTfng: (questionId: string, value: TfngValue) => void;
  onSelectVocab: (questionId: string, optionIndex: number) => void;
  onSubmitMode: (mode: ReadingModeId) => void;
  onResetMode: (mode: ReadingModeId) => void;
  onLocateEvidence: (paragraphRef: string, quote?: string, label?: string) => void;
  onAskAi: (prompt: string, contextText?: string) => void;
  savedWords: SavedWord[];
  onSaveWord: (word: Omit<SavedWord, 'id' | 'addedAt'>) => void;
}

const MODE_ORDER: ReadingModeId[] = ['mcq', 'summary', 'tfng', 'vocab'];
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
const TFNG_OPTIONS: TfngValue[] = ['TRUE', 'FALSE', 'NOT GIVEN'];

export function QuestionsWorkspacePane({
  passage,
  activeMode,
  onChangeMode,
  attempt,
  onSelectMcq,
  onChangeBlank,
  onSelectTfng,
  onSelectVocab,
  onSubmitMode,
  onResetMode,
  onLocateEvidence,
  onAskAi,
  savedWords,
  onSaveWord,
}: QuestionsWorkspacePaneProps) {
  const [showWordBank, setShowWordBank] = useState(false);
  const [focusedBlankId, setFocusedBlankId] = useState<string | null>(null);

  const isSubmitted = Boolean(attempt.submittedModes[activeMode]);
  const submittedScore = attempt.submittedModes[activeMode];

  const modeCounts = useMemo(() => {
    return {
      mcq: {
        answered: passage.mcqQuestions.filter((q) => attempt.mcqAnswers[q.id] !== undefined).length,
        total: passage.mcqQuestions.length,
      },
      summary: {
        answered: passage.summaryTask.blanks.filter(
          (b) => (attempt.summaryAnswers[b.blankId] || '').trim().length > 0
        ).length,
        total: passage.summaryTask.blanks.length,
      },
      tfng: {
        answered: passage.tfngQuestions.filter((q) => attempt.tfngAnswers[q.id] !== undefined)
          .length,
        total: passage.tfngQuestions.length,
      },
      vocab: {
        answered: passage.vocabQuestions.filter((q) => attempt.vocabAnswers[q.id] !== undefined)
          .length,
        total: passage.vocabQuestions.length,
      },
    };
  }, [attempt, passage]);

  const currentCounts = modeCounts[activeMode];

  const blankById = useMemo(() => {
    const map = new Map<string, SummaryBlankItem>();
    for (const b of passage.summaryTask.blanks) {
      map.set(b.blankId, b);
    }
    return map;
  }, [passage.summaryTask.blanks]);

  const getParagraphContext = (paraRef: string): string => {
    const found = passage.paragraphs.find((p) => p.id === paraRef);
    return found
      ? `[Paragraph ${found.id}] ${found.text}`
      : passage.paragraphs.map((p) => `[${p.id}] ${p.text}`).join('\n');
  };

  const handleInsertWordChip = (word: string) => {
    if (isSubmitted) return;
    let targetId = focusedBlankId;
    if (!targetId || !blankById.has(targetId)) {
      const firstEmpty = passage.summaryTask.blanks.find(
        (b) => !(attempt.summaryAnswers[b.blankId] || '').trim()
      );
      targetId = firstEmpty ? firstEmpty.blankId : passage.summaryTask.blanks[0]?.blankId || null;
    }
    if (!targetId) return;
    onChangeBlank(targetId, word);

    // Advance focus target to next empty blank
    const nextEmpty = passage.summaryTask.blanks.find(
      (b) => b.blankId !== targetId && !(attempt.summaryAnswers[b.blankId] || '').trim()
    );
    setFocusedBlankId(nextEmpty ? nextEmpty.blankId : null);
  };

  const nextMode = useMemo(() => {
    const idx = MODE_ORDER.indexOf(activeMode);
    return MODE_ORDER[(idx + 1) % MODE_ORDER.length];
  }, [activeMode]);

  const renderTemplateWithBlanks = (templateText: string) => {
    const parts = templateText.split(/(\{\d+\})/g);
    return parts.map((part, idx) => {
      const match = /^\{(\d+)\}$/.exec(part);
      if (!match) {
        return <React.Fragment key={`txt-${idx}`}>{part}</React.Fragment>;
      }
      const blankId = match[1];
      const blank = blankById.get(blankId);
      if (!blank) return null;

      const userVal = attempt.summaryAnswers[blankId] || '';
      const correct = isSubmitted ? isBlankAnswerCorrect(userVal, blank) : false;
      const isFocused = focusedBlankId === blankId;

      return (
        <span key={`blank-${blankId}`} className="inline-flex items-center gap-1 mx-1 my-0.5 align-baseline">
          <span className="inline-flex items-center justify-center rounded-md bg-emerald-100 px-1.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
            ({blankId})
          </span>
          <input
            type="text"
            value={userVal}
            disabled={isSubmitted}
            onFocus={() => setFocusedBlankId(blankId)}
            onChange={(e) => onChangeBlank(blankId, e.target.value)}
            placeholder="Điền từ..."
            aria-label={`Chỗ trống ${blankId}`}
            className={`w-36 sm:w-42 rounded-xl border px-2.5 py-1 text-xs sm:text-sm font-bold transition-all outline-none ${
              isSubmitted
                ? correct
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                  : 'border-rose-400 bg-rose-50 text-rose-800 line-through'
                : isFocused
                ? 'border-emerald-500 bg-white ring-2 ring-emerald-200 text-slate-900'
                : 'border-slate-300 bg-white hover:border-emerald-400 text-slate-900'
            }`}
          />
          {isSubmitted && !correct && (
            <span className="inline-flex items-center rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-extrabold text-white">
              {blank.displayAnswer}
            </span>
          )}
        </span>
      );
    });
  };

  return (
    <section className="flex flex-col rounded-3xl bg-white border border-emerald-200/90 shadow-md shadow-emerald-950/5 overflow-hidden lg:h-[calc(100vh-180px)] lg:min-h-[620px]">
      {/* Top 4-Mode Filter Tabs */}
      <div className="border-b border-emerald-100 bg-gradient-to-r from-white via-emerald-50/50 to-white px-3.5 pt-3 pb-2.5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="tablist">
          {MODE_ORDER.map((modeId) => {
            const meta = READING_MODE_META[modeId];
            const counts = modeCounts[modeId];
            const sub = attempt.submittedModes[modeId];
            const isActive = activeMode === modeId;

            return (
              <button
                key={modeId}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeMode(modeId)}
                className={`flex flex-col items-start rounded-2xl px-3 py-2 text-left border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-900/15'
                    : sub
                    ? 'bg-emerald-50/80 text-emerald-900 border-emerald-200 hover:border-emerald-400'
                    : 'bg-slate-50/80 text-slate-700 border-slate-200/90 hover:bg-emerald-50/40 hover:border-emerald-300'
                }`}
              >
                <div className="flex items-center justify-between w-full gap-1">
                  <span className="text-xs font-extrabold truncate">{meta.shortLabel}</span>
                  {sub ? (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold shrink-0 ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {sub.correct}/{sub.total}
                    </span>
                  ) : (
                    <span
                      className={`text-[10px] font-bold shrink-0 ${
                        isActive ? 'text-emerald-100' : 'text-slate-400'
                      }`}
                    >
                      {counts.answered}/{counts.total}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 px-1 text-[11px] text-slate-500">
          <span className="font-semibold text-emerald-800">
            {READING_MODE_META[activeMode].fullLabel} —{' '}
            <span className="font-normal text-slate-500">
              {READING_MODE_META[activeMode].examSkillVi}
            </span>
          </span>
        </div>
      </div>

      {/* Scrollable Questions Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5 space-y-4 bg-slate-50/40">
        {/* MODE 1: READING COMPREHENSION MCQ */}
        {activeMode === 'mcq' &&
          passage.mcqQuestions.map((q: ReadingMcqQuestion, qIdx: number) => {
            const selectedIdx = attempt.mcqAnswers[q.id];
            const isCorrect = isSubmitted && selectedIdx === q.correctIndex;
            const isWrong = isSubmitted && selectedIdx !== q.correctIndex;

            return (
              <div
                key={q.id}
                className={`rounded-2xl bg-white p-4 border transition-all ${
                  isSubmitted
                    ? isCorrect
                      ? 'border-emerald-300 ring-1 ring-emerald-200'
                      : 'border-rose-300 ring-1 ring-rose-100'
                    : 'border-slate-200/90 hover:border-emerald-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-extrabold text-white">
                      Q{qIdx + 1}
                    </span>
                    {q.tag && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                        {q.tag}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onLocateEvidence(
                          q.paragraphRef,
                          isSubmitted ? q.evidenceQuote : undefined,
                          `Q${qIdx + 1} • Đoạn [${q.paragraphRef}]`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 text-[11px] font-bold text-emerald-700 transition-colors cursor-pointer"
                    >
                      <LocateFixed className="w-3 h-3" />
                      <span>Đoạn [{q.paragraphRef}]</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onAskAi(
                          `Giải thích chi tiết câu hỏi đọc hiểu: "${q.prompt}" (Các lựa chọn: ${q.options
                            .map((o, i) => `${OPTION_LETTERS[i]}. ${o}`)
                            .join(' | ')}). Chỉ rõ từ khóa đồng nghĩa trong Đoạn [${
                            q.paragraphRef
                          }] và lý do loại trừ các đáp án nhiễu.`,
                          getParagraphContext(q.paragraphRef)
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-1 text-[11px] font-bold text-amber-800 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-amber-600" />
                      <span>Hỏi AI</span>
                    </button>
                  </div>
                </div>

                <p className="text-sm font-bold text-slate-900 mb-3 leading-relaxed">{q.prompt}</p>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = selectedIdx === optIdx;
                    const isTrueOpt = q.correctIndex === optIdx;

                    let cardStyle =
                      'border-slate-200 bg-slate-50/50 hover:bg-emerald-50/50 hover:border-emerald-300 text-slate-800';
                    if (!isSubmitted && isPicked) {
                      cardStyle =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400';
                    } else if (isSubmitted) {
                      if (isTrueOpt) {
                        cardStyle =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400';
                      } else if (isPicked) {
                        cardStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else {
                        cardStyle = 'border-slate-100 bg-slate-50/40 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => onSelectMcq(q.id, optIdx)}
                        className={`w-full flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs sm:text-sm font-medium transition-all ${
                          isSubmitted ? 'cursor-default' : 'cursor-pointer'
                        } ${cardStyle}`}
                      >
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-extrabold mt-0.5 ${
                            !isSubmitted && isPicked
                              ? 'bg-emerald-600 text-white'
                              : isSubmitted && isTrueOpt
                              ? 'bg-emerald-600 text-white'
                              : isSubmitted && isPicked
                              ? 'bg-rose-500 text-white'
                              : 'bg-white border border-slate-300 text-slate-600'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="flex-1 leading-relaxed">{opt}</span>
                        {isSubmitted && isTrueOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                        {isSubmitted && isPicked && !isTrueOpt && (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <div
                    className={`mt-3 rounded-xl p-3 text-xs space-y-1.5 border ${
                      isWrong
                        ? 'bg-rose-50/60 border-rose-200'
                        : 'bg-emerald-50/70 border-emerald-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900">
                        Đáp án đúng: {OPTION_LETTERS[q.correctIndex]}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onLocateEvidence(
                            q.paragraphRef,
                            q.evidenceQuote,
                            `Dẫn chứng Q${qIdx + 1} [${q.paragraphRef}]`
                          )
                        }
                        className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline cursor-pointer"
                      >
                        <LocateFixed className="w-3 h-3" />
                        <span>Soi câu dẫn chứng [{q.paragraphRef}]</span>
                      </button>
                    </div>
                    <p className="italic text-slate-600 bg-white/80 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                      “{q.evidenceQuote}”
                    </p>
                    <p className="text-slate-700 leading-relaxed">{q.explanationVi}</p>
                  </div>
                )}
              </div>
            );
          })}

        {/* MODE 2: SUMMARY / TABLE COMPLETION */}
        {activeMode === 'summary' && (
          <div className="space-y-4">
            {/* Instruction Header + Optional Word Bank Drawer */}
            <div className="rounded-2xl bg-white p-4 border border-emerald-200 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center rounded-lg bg-amber-100 border border-amber-300 px-2 py-0.5 text-[11px] font-extrabold text-amber-900 mb-1">
                    {passage.summaryTask.wordLimitNote}
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                    {passage.summaryTask.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">{passage.summaryTask.instruction}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowWordBank((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1.5 text-xs font-bold text-emerald-800 transition-colors cursor-pointer"
                  >
                    {showWordBank ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showWordBank ? 'Ẩn Word Bank' : 'Gợi ý Word Bank'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onAskAi(
                        `Hướng dẫn chiến thuật xác định từ loại (danh từ, tính từ, động từ) và từ khóa đồng nghĩa để làm bài "${passage.summaryTask.title}" (${passage.summaryTask.wordLimitNote}).`,
                        passage.paragraphs.map((p) => `[${p.id}] ${p.text}`).join('\n')
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1.5 text-xs font-bold text-amber-800 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Hỏi AI</span>
                  </button>
                </div>
              </div>

              {showWordBank && (
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3">
                  <p className="text-[11px] font-bold text-emerald-800 mb-2">
                    Word Bank hỗ trợ ôn tập (Nhấn vào ô trống rồi nhấn từ để điền nhanh):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {passage.summaryTask.wordBank.map((word) => {
                      const isUsed = Object.values(attempt.summaryAnswers).some(
                        (val) => val.trim().toLowerCase() === word.toLowerCase()
                      );
                      return (
                        <button
                          key={word}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => handleInsertWordChip(word)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition-all ${
                            isSubmitted
                              ? 'opacity-50 cursor-default bg-white border-slate-200 text-slate-500'
                              : isUsed
                              ? 'bg-emerald-200/70 border-emerald-300 text-emerald-900 cursor-pointer'
                              : 'bg-white hover:bg-emerald-600 hover:text-white border-emerald-300 text-emerald-900 shadow-2xs cursor-pointer'
                          }`}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Paragraph Summary Format */}
            {passage.summaryTask.format === 'paragraph' && passage.summaryTask.paragraphs && (
              <div className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200 space-y-3.5 text-sm leading-[2.1] text-slate-800">
                {passage.summaryTask.paragraphs.map((pText, idx) => (
                  <p key={idx}>{renderTemplateWithBlanks(pText)}</p>
                ))}
              </div>
            )}

            {/* Structured Academic Table Completion Format (e.g. 5 Principles of Lean!) */}
            {passage.summaryTask.format === 'table' && passage.summaryTask.tableRows && (
              <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                <div className="grid grid-cols-12 bg-emerald-700 text-white text-xs font-extrabold px-4 py-2.5">
                  <div className="col-span-4 sm:col-span-4 pr-2">Section / Principle</div>
                  <div className="col-span-8 sm:col-span-8">Key Ideas & Summary Notes</div>
                </div>
                <div className="divide-y divide-slate-200">
                  {passage.summaryTask.tableRows.map((row, rIdx) => (
                    <div
                      key={rIdx}
                      className="grid grid-cols-12 px-4 py-3.5 gap-3 items-start hover:bg-emerald-50/30 transition-colors"
                    >
                      <div className="col-span-12 sm:col-span-4">
                        <div className="text-xs sm:text-sm font-extrabold text-emerald-900">
                          {row.sectionTitle}
                        </div>
                        {row.sectionSubtitleVi && (
                          <div className="text-[11px] font-medium text-slate-500 mt-0.5">
                            {row.sectionSubtitleVi}
                          </div>
                        )}
                      </div>
                      <div className="col-span-12 sm:col-span-8 text-xs sm:text-sm leading-[2.05] text-slate-800">
                        {renderTemplateWithBlanks(row.templateText)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Post-Submit Detailed Blank-by-Blank Explanation & Evidence Locator */}
            {isSubmitted && (
              <div className="rounded-2xl bg-white p-4 border border-emerald-200 space-y-2.5">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                  Giải thích chi tiết & Định vị dẫn chứng từng vị trí
                </h4>
                <div className="space-y-2">
                  {passage.summaryTask.blanks.map((b) => {
                    const userVal = attempt.summaryAnswers[b.blankId] || '';
                    const ok = isBlankAnswerCorrect(userVal, b);
                    return (
                      <div
                        key={b.blankId}
                        className={`rounded-xl p-3 text-xs border ${
                          ok
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-rose-50/60 border-rose-200'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`inline-flex items-center justify-center rounded-md px-1.5 py-0.5 font-extrabold text-white ${
                                ok ? 'bg-emerald-600' : 'bg-rose-500'
                              }`}
                            >
                              ({b.blankId})
                            </span>
                            <span className="font-extrabold text-slate-900">
                              Đáp án: {b.displayAnswer}
                            </span>
                            {!ok && (
                              <span className="text-rose-700 font-semibold">
                                (Bạn điền: “{userVal.trim() || 'Chưa điền'}”)
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onLocateEvidence(
                                  b.paragraphRef,
                                  b.evidenceQuote,
                                  `Ô (${b.blankId}) • Đoạn [${b.paragraphRef}]`
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-white hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 font-bold text-emerald-700 cursor-pointer"
                            >
                              <LocateFixed className="w-3 h-3" />
                              <span>Đoạn [{b.paragraphRef}]</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onAskAi(
                                  `Giải thích vì sao chỗ trống (${b.blankId}) trong bài "${passage.summaryTask.title}" điền "${b.displayAnswer}" (câu trả lời của tôi: "${userVal || 'trống'}").`,
                                  getParagraphContext(b.paragraphRef)
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-0.5 font-bold text-amber-800 cursor-pointer"
                            >
                              <HelpCircle className="w-3 h-3" />
                              <span>AI</span>
                            </button>
                          </div>
                        </div>
                        <p className="italic text-slate-600 mb-1">“{b.evidenceQuote}”</p>
                        <p className="text-slate-700">{b.explanationVi}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODE 3: TRUE / FALSE / NOT GIVEN */}
        {activeMode === 'tfng' && (
          <div className="space-y-3.5">
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-950 flex flex-wrap gap-x-4 gap-y-1">
              <span>
                <strong>TRUE:</strong> Khớp thông tin bài đọc
              </span>
              <span>
                <strong>FALSE:</strong> Trái ngược thông tin bài đọc
              </span>
              <span>
                <strong>NOT GIVEN:</strong> Không đủ cơ sở kết luận trong bài
              </span>
            </div>

            {passage.tfngQuestions.map((q: ReadingTfngQuestion, idx: number) => {
              const userChoice = attempt.tfngAnswers[q.id];
              const isCorrect = isSubmitted && userChoice === q.answer;

              return (
                <div
                  key={q.id}
                  className={`rounded-2xl bg-white p-4 border transition-all ${
                    isSubmitted
                      ? isCorrect
                        ? 'border-emerald-300 ring-1 ring-emerald-200'
                        : 'border-rose-300 ring-1 ring-rose-100'
                      : 'border-slate-200/90 hover:border-emerald-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-2 py-0.5 text-xs font-extrabold text-white">
                      Statement {idx + 1}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onLocateEvidence(
                            q.paragraphRef,
                            isSubmitted ? q.evidenceQuote : undefined,
                            `T/F/NG ${idx + 1} • Đoạn [${q.paragraphRef}]`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 text-[11px] font-bold text-emerald-700 cursor-pointer"
                      >
                        <LocateFixed className="w-3 h-3" />
                        <span>Đoạn [{q.paragraphRef}]</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onAskAi(
                            `Phân tích kỹ sự khác biệt giữa FALSE và NOT GIVEN cho nhận định sau: "${q.statement}" dựa trên Đoạn [${q.paragraphRef}].`,
                            getParagraphContext(q.paragraphRef)
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-1 text-[11px] font-bold text-amber-800 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3 text-amber-600" />
                        <span>Hỏi AI</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-bold text-slate-900 mb-3 leading-relaxed">
                    {q.statement}
                  </p>

                  {/* 3-Button Toggle Pills */}
                  <div className="grid grid-cols-3 gap-2">
                    {TFNG_OPTIONS.map((pill) => {
                      const picked = userChoice === pill;
                      const isTrueAns = q.answer === pill;

                      let pillClass =
                        'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50';
                      if (!isSubmitted && picked) {
                        pillClass =
                          pill === 'TRUE'
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                            : pill === 'FALSE'
                            ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                            : 'bg-amber-500 border-amber-500 text-white shadow-2xs';
                      } else if (isSubmitted) {
                        if (isTrueAns) {
                          pillClass =
                            'bg-emerald-600 border-emerald-600 text-white ring-2 ring-emerald-300';
                        } else if (picked) {
                          pillClass = 'bg-rose-100 border-rose-400 text-rose-800 line-through';
                        } else {
                          pillClass = 'bg-slate-50 border-slate-100 text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={pill}
                          type="button"
                          disabled={isSubmitted}
                          onClick={() => onSelectTfng(q.id, pill)}
                          className={`rounded-xl border py-2 px-2 text-xs font-extrabold tracking-wide transition-all ${
                            isSubmitted ? 'cursor-default' : 'cursor-pointer'
                          } ${pillClass}`}
                        >
                          {pill}
                        </button>
                      );
                    })}
                  </div>

                  {isSubmitted && (
                    <div
                      className={`mt-3 rounded-xl p-3 text-xs space-y-1.5 border ${
                        isCorrect
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-rose-50/60 border-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-slate-900">Đáp án: {q.answer}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onLocateEvidence(
                              q.paragraphRef,
                              q.evidenceQuote,
                              `Dẫn chứng Statement ${idx + 1} [${q.paragraphRef}]`
                            )
                          }
                          className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline cursor-pointer"
                        >
                          <LocateFixed className="w-3 h-3" />
                          <span>Soi dẫn chứng [{q.paragraphRef}]</span>
                        </button>
                      </div>
                      <p className="italic text-slate-600 bg-white/80 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                        “{q.evidenceQuote}”
                      </p>
                      <p className="text-slate-700 leading-relaxed">{q.explanationVi}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* MODE 4: SYNONYM & VOCABULARY-IN-CONTEXT FINDER */}
        {activeMode === 'vocab' &&
          passage.vocabQuestions.map((q: ReadingVocabQuestion, idx: number) => {
            const selectedIdx = attempt.vocabAnswers[q.id];
            const isCorrect = isSubmitted && selectedIdx === q.correctIndex;
            const isAlreadySaved = savedWords.some(
              (w) => w.word.trim().toLowerCase() === q.targetWord.trim().toLowerCase()
            );

            return (
              <div
                key={q.id}
                className={`rounded-2xl bg-white p-4 border transition-all ${
                  isSubmitted
                    ? isCorrect
                      ? 'border-emerald-300 ring-1 ring-emerald-200'
                      : 'border-rose-300 ring-1 ring-rose-100'
                    : 'border-slate-200/90 hover:border-emerald-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-2 py-0.5 text-xs font-extrabold text-white">
                      Vocab {idx + 1}
                    </span>
                    <span className="rounded-lg bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
                      “{q.targetWord}”
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        onLocateEvidence(
                          q.paragraphRef,
                          q.contextExcerpt,
                          `Từ "${q.targetWord}" • Đoạn [${q.paragraphRef}]`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 text-[11px] font-bold text-emerald-700 cursor-pointer"
                    >
                      <LocateFixed className="w-3 h-3" />
                      <span>Đoạn [{q.paragraphRef}]</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onAskAi(
                          `Giải thích sâu sắc thái nghĩa học thuật, collocations và cách dùng từ "${q.targetWord}" trong câu: "${q.contextExcerpt}", kèm ví dụ viết luận Argumentative C1.`,
                          getParagraphContext(q.paragraphRef)
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-1 text-[11px] font-bold text-amber-800 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-amber-600" />
                      <span>Hỏi AI</span>
                    </button>
                  </div>
                </div>

                {/* Context Sentence Box */}
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 mb-3 text-xs italic text-slate-600 leading-relaxed">
                  “{q.contextExcerpt}”
                </div>

                <p className="text-sm font-bold text-slate-900 mb-2.5">{q.prompt}</p>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = selectedIdx === optIdx;
                    const isTrueOpt = q.correctIndex === optIdx;

                    let cardStyle =
                      'border-slate-200 bg-slate-50/50 hover:bg-emerald-50/50 hover:border-emerald-300 text-slate-800';
                    if (!isSubmitted && isPicked) {
                      cardStyle =
                        'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400';
                    } else if (isSubmitted) {
                      if (isTrueOpt) {
                        cardStyle =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-400';
                      } else if (isPicked) {
                        cardStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                      } else {
                        cardStyle = 'border-slate-100 bg-slate-50/40 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => onSelectVocab(q.id, optIdx)}
                        className={`w-full flex items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs sm:text-sm font-medium transition-all ${
                          isSubmitted ? 'cursor-default' : 'cursor-pointer'
                        } ${cardStyle}`}
                      >
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-extrabold mt-0.5 ${
                            !isSubmitted && isPicked
                              ? 'bg-emerald-600 text-white'
                              : isSubmitted && isTrueOpt
                              ? 'bg-emerald-600 text-white'
                              : isSubmitted && isPicked
                              ? 'bg-rose-500 text-white'
                              : 'bg-white border border-slate-300 text-slate-600'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="flex-1">{opt}</span>
                        {isSubmitted && isTrueOpt && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        )}
                        {isSubmitted && isPicked && !isTrueOpt && (
                          <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isSubmitted && (
                  <div className="mt-3 rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 text-xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-extrabold text-emerald-950">{q.targetWord}: </span>
                        <span className="font-semibold text-emerald-800">{q.meaningVi}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onSaveWord({
                            word: q.targetWord,
                            meaningVi: q.meaningVi,
                            example: q.contextExcerpt,
                            unit: passage.unit,
                            source: 'manual',
                          })
                        }
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer ${
                          isAlreadySaved
                            ? 'bg-emerald-200/80 text-emerald-900'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {isAlreadySaved ? (
                          <>
                            <BookmarkCheck className="w-3.5 h-3.5" />
                            <span>Đã lưu sổ từ</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus className="w-3.5 h-3.5" />
                            <span>Lưu vào Sổ từ</span>
                          </>
                        )}
                      </button>
                    </div>

                    {q.synonyms.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-slate-600">Synonyms C1:</span>
                        {q.synonyms.map((syn) => (
                          <span
                            key={syn}
                            className="rounded-md bg-white border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800"
                          >
                            ≈ {syn}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-slate-700 leading-relaxed">{q.explanationVi}</p>
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {/* Sticky Submit & Score Bar */}
      <div className="border-t border-emerald-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {isSubmitted && submittedScore ? (
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-extrabold ${
                  submittedScore.correct / Math.max(1, submittedScore.total) >= 0.7
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'bg-amber-100 text-amber-900 border border-amber-300'
                }`}
              >
                <span>
                  Kết quả: {submittedScore.correct}/{submittedScore.total} đúng (
                  {Math.round(
                    (submittedScore.correct / Math.max(1, submittedScore.total)) * 100
                  )}
                  %)
                </span>
              </span>
            </div>
          ) : (
            <div className="text-xs sm:text-sm font-bold text-slate-700">
              Đã làm:{' '}
              <span className="text-emerald-700 font-extrabold">
                {currentCounts.answered}/{currentCounts.total}
              </span>{' '}
              câu
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isSubmitted ? (
            <>
              <button
                type="button"
                onClick={() => onResetMode(activeMode)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-extrabold text-slate-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Làm lại</span>
              </button>

              <button
                type="button"
                onClick={() => onChangeMode(nextMode)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition-colors cursor-pointer"
              >
                <span>Sang {READING_MODE_META[nextMode].shortLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => onSubmitMode(activeMode)}
              disabled={currentCounts.answered === 0}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-extrabold transition-all ${
                currentCounts.answered === 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shadow-emerald-900/15 cursor-pointer'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Nộp bài & Giải thích</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
