import React from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Flag,
  HelpCircle,
  Quote,
  XCircle,
} from 'lucide-react';
import type { MockClozeBlank, MockObjectiveQuestion } from '../../../data/mockTests';
import {
  isBlankCorrect,
  makeClozeKey,
  type ExamAnswersState,
  type GradedQuestionResult,
} from './mockGrading';

interface MockQuestionCardProps {
  question: MockObjectiveQuestion;
  answers: ExamAnswersState;
  isCurrent?: boolean;
  showReview: boolean;
  gradedResult?: GradedQuestionResult;
  allowInstantCheck?: boolean;
  isInstantChecked?: boolean;
  onInstantCheck?: (questionId: string) => void;
  onSelectMcq: (questionId: string, optionIdx: number) => void;
  onChangeCloze: (questionId: string, blankId: string, value: string) => void;
  onToggleFlag: (questionId: string) => void;
  onAskAi: (prompt: string, contextText?: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function MockQuestionCard({
  question,
  answers,
  isCurrent = false,
  showReview,
  gradedResult,
  allowInstantCheck = false,
  isInstantChecked = false,
  onInstantCheck,
  onSelectMcq,
  onChangeCloze,
  onToggleFlag,
  onAskAi,
}: MockQuestionCardProps) {
  const isFlagged = Boolean(answers.flaggedIds[question.id]);
  const revealFeedback = showReview || isInstantChecked;

  const renderClozeBullet = (line: string, lineIdx: number, blanks: MockClozeBlank[], wordLimit?: number) => {
    const tokens = line.split(/(\{\{[^}]+\}\})/g);
    const blankMap = new Map(blanks.map((b) => [b.blankId, b]));

    return (
      <li key={lineIdx} className="leading-8 text-sm text-slate-800">
        {tokens.map((tok, idx) => {
          const match = tok.match(/^\{\{([^}]+)\}\}$/);
          if (!match) {
            return <span key={idx}>{tok}</span>;
          }
          const blankId = match[1];
          const blankMeta = blankMap.get(blankId);
          if (!blankMeta) return null;

          const key = makeClozeKey(question.id, blankId);
          const rawVal = answers.clozeAnswers[key] ?? '';
          const wordCount = rawVal.trim() ? rawVal.trim().split(/\s+/).length : 0;
          const overLimit = Boolean(wordLimit && wordCount > wordLimit);
          const ok = isBlankCorrect(rawVal, blankMeta.acceptedAnswers);

          return (
            <span key={idx} className="mx-1 inline-flex flex-wrap items-center gap-1 align-baseline">
              <span className="text-xs font-bold text-rose-600">{blankMeta.numberLabel}</span>
              <input
                type="text"
                disabled={showReview}
                value={rawVal}
                onChange={(e) => onChangeCloze(question.id, blankId, e.target.value)}
                placeholder="..."
                className={`w-32 sm:w-36 rounded-lg border px-2.5 py-0.5 text-sm font-semibold outline-none transition ${
                  revealFeedback
                    ? ok
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-rose-400 bg-rose-50 text-rose-800'
                    : overLimit
                      ? 'border-amber-400 bg-amber-50 text-amber-900 focus:ring-2 focus:ring-amber-300'
                      : 'border-slate-300 bg-white text-slate-900 focus:border-rose-500 focus:ring-2 focus:ring-rose-200'
                }`}
              />
              {!revealFeedback && overLimit && (
                <span className="inline-flex items-center gap-0.5 rounded-md bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-800">
                  <AlertTriangle className="h-3 w-3" />
                  Tối đa {wordLimit} từ!
                </span>
              )}
              {revealFeedback && !ok && (
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                  ✓ {blankMeta.acceptedAnswers[0]}
                </span>
              )}
            </span>
          );
        })}
      </li>
    );
  };

  const handleAskAiQuestion = () => {
    if (question.type !== 'cloze') {
      const selectedIdx = answers.mcqAnswers[question.id];
      const userAns =
        typeof selectedIdx === 'number' ? question.options[selectedIdx] : 'Chưa chọn';
      const correctAns = question.options[question.correctIndex];
      onAskAi(
        `Giải thích chi tiết Câu ${question.lmsNumber} (${question.category || 'CTD2 Mock Exam'}): "${question.prompt}"`,
        `Các lựa chọn: ${question.options.join(' | ')}. Em chọn: "${userAns}". Đáp án đúng: "${correctAns}". Giải thích ngắn: ${question.explanationVi}`
      );
    } else {
      const summary = question.blanks
        .map((b) => `${b.numberLabel}: ${b.acceptedAnswers[0]}`)
        .join(', ');
      onAskAi(
        `Giải thích từ vựng & ngữ pháp các chỗ trống trong Câu ${question.lmsNumber} (${question.title || question.instruction})`,
        `Nội dung bài điền từ:\n${question.bullets.join('\n')}\nĐáp án chuẩn: ${summary}`
      );
    }
  };

  return (
    <div
      id={`mock-q-${question.id}`}
      className={`rounded-2xl border bg-white p-4 sm:p-5 shadow-xs transition ${
        isCurrent
          ? 'border-rose-400 ring-2 ring-rose-100'
          : isFlagged
            ? 'border-amber-300'
            : 'border-slate-200/90 hover:border-slate-300'
      }`}
    >
      {/* Question Header Bar (Moodle-inspired clean academic header) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-xl bg-rose-500 px-3 py-1 text-xs font-extrabold text-white shadow-2xs">
            Câu Hỏi {question.lmsNumber}
          </span>
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            Đạt điểm {question.points.toFixed(2).replace('.', ',')}
          </span>
          {question.category && (
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              {question.category}
            </span>
          )}
          {revealFeedback && gradedResult && (
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                gradedResult.isFullyCorrect
                  ? 'bg-emerald-100 text-emerald-800'
                  : gradedResult.earnedPoints > 0
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
              }`}
            >
              {gradedResult.isFullyCorrect ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              {gradedResult.earnedPoints}/{gradedResult.maxPoints}đ
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleFlag(question.id)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold transition cursor-pointer ${
            isFlagged
              ? 'border-amber-300 bg-amber-100 text-amber-800'
              : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-300 hover:text-amber-700'
          }`}
        >
          <Flag className={`h-3.5 w-3.5 ${isFlagged ? 'fill-amber-500 text-amber-600' : ''}`} />
          <span>{isFlagged ? 'Đã gắn cờ' : 'Đặt cờ'}</span>
        </button>
      </div>

      {/* Question Body */}
      <div className="mt-3.5">
        {question.instruction && (
          <p className="mb-2 text-xs font-semibold italic text-rose-600">{question.instruction}</p>
        )}

        {(question.type === 'mcq' || question.type === 'tfng') && (
          <>
            {question.originalSentence && (
              <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800">
                <span className="font-bold text-amber-800">Original Sentence: </span>
                <span className="italic">“{question.originalSentence}”</span>
              </div>
            )}

            <p className="text-sm sm:text-base font-bold leading-relaxed text-slate-900">
              {question.prompt}
            </p>

            <div className="mt-3.5 grid gap-2">
              {question.options.map((opt, idx) => {
                const isSelected = answers.mcqAnswers[question.id] === idx;
                const isCorrectOption = question.correctIndex === idx;

                let optionStyle =
                  'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-rose-300 hover:bg-rose-50/40';
                if (!revealFeedback && isSelected) {
                  optionStyle =
                    'border-rose-500 bg-rose-50/90 text-rose-950 ring-1 ring-rose-300';
                } else if (revealFeedback) {
                  if (isCorrectOption) {
                    optionStyle =
                      'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-300';
                  } else if (isSelected && !isCorrectOption) {
                    optionStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                  } else {
                    optionStyle = 'border-slate-200 bg-white text-slate-500 opacity-80';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={showReview}
                    onClick={() => onSelectMcq(question.id, idx)}
                    className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition cursor-pointer disabled:cursor-default ${optionStyle}`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                        !revealFeedback && isSelected
                          ? 'bg-rose-500 text-white'
                          : revealFeedback && isCorrectOption
                            ? 'bg-emerald-600 text-white'
                            : revealFeedback && isSelected && !isCorrectOption
                              ? 'bg-rose-500 text-white'
                              : 'bg-white text-slate-600 border border-slate-200'
                      }`}
                    >
                      {OPTION_LETTERS[idx] || idx + 1}
                    </span>
                    <span className="flex-1 font-medium leading-relaxed">{opt}</span>
                    {revealFeedback && isCorrectOption && (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                    {revealFeedback && isSelected && !isCorrectOption && (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {question.type === 'cloze' && (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              {question.title && (
                <h4 className="text-sm sm:text-base font-extrabold text-rose-600">
                  {question.title}
                </h4>
              )}
              {question.wordLimitLabel && (
                <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-800">
                  Quy tắc: {question.wordLimitLabel}
                </span>
              )}
            </div>

            <div className="rounded-xl border border-slate-300 bg-slate-50/70 p-4">
              <ul className="list-disc space-y-2.5 pl-5">
                {question.bullets.map((line, idx) =>
                  renderClozeBullet(line, idx, question.blanks, question.wordLimit)
                )}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Instant Check Button for Untimed Part Practice */}
      {allowInstantCheck && !showReview && onInstantCheck && (
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={() => onInstantCheck(question.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-700 cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>{isInstantChecked ? 'Cập nhật chấm câu này' : 'Kiểm tra đáp án ngay'}</span>
          </button>
        </div>
      )}

      {/* Explanation & AI Tutor Assist on Review */}
      {revealFeedback && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
          {(question.type === 'mcq' || question.type === 'tfng') && (
            <>
              {question.evidenceQuote && (
                <div className="mb-2 flex items-start gap-2 rounded-lg bg-white/90 p-2.5 text-xs text-slate-700 border border-emerald-100">
                  <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>
                    <strong className="text-emerald-800"> Dẫn chứng bài đọc: </strong>“
                    {question.evidenceQuote}”
                  </span>
                </div>
              )}
              <p className="text-xs sm:text-sm leading-relaxed text-slate-800">
                <strong className="text-emerald-800">Giải thích: </strong>
                {question.explanationVi}
              </p>
            </>
          )}

          {question.type === 'cloze' && (
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-emerald-800">
                Đáp án & Giải thích từng chỗ trống:
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {question.blanks.map((b) => (
                  <div
                    key={b.blankId}
                    className="rounded-lg border border-emerald-100 bg-white/90 px-2.5 py-1.5 text-xs text-slate-700"
                  >
                    <span className="font-bold text-rose-600">{b.numberLabel} </span>
                    <span className="font-extrabold text-emerald-700">
                      {b.acceptedAnswers.join(' / ')}
                    </span>
                    <span className="text-slate-600"> — {b.explanationVi}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={handleAskAiQuestion}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5" />
              <span>Hỏi AI Tutor giải thích sâu hơn</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
