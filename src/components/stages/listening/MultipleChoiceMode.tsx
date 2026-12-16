import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Quote,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { ListeningMcq } from './types';

interface MultipleChoiceModeProps {
  unit: 2 | 4 | 6;
  mcqs: ListeningMcq[];
  onRecordMistake: (payload: {
    unit: number;
    questionType: string;
    prompt: string;
    options: string[];
    userAnswer: string;
    correctAnswer: string;
    explanation: string;
  }) => void;
  onCompleteMcq: (scorePct: number, earnedXp: number) => void;
  onUnlockTranscript: () => void;
  onAskAi: (prompt: string, contextText?: string) => void;
}

export function MultipleChoiceMode({
  unit,
  mcqs,
  onRecordMistake,
  onCompleteMcq,
  onUnlockTranscript,
  onAskAi,
}: MultipleChoiceModeProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelected({});
    setSubmitted(false);
  }, [mcqs]);

  const handleSelect = (qId: string, optIdx: number) => {
    if (submitted) return;
    setSelected((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmit = () => {
    if (submitted) return;
    setSubmitted(true);

    let correctCount = 0;
    for (const q of mcqs) {
      const userIdx = selected[q.id];
      const isOk = userIdx === q.correctIndex;
      if (isOk) {
        correctCount++;
      } else {
        const userOpt =
          typeof userIdx === 'number' && q.options[userIdx]
            ? `${q.options[userIdx].label}. ${q.options[userIdx].text}`
            : '(Chưa chọn)';
        const corrOpt = `${q.options[q.correctIndex].label}. ${q.options[q.correctIndex].text}`;
        onRecordMistake({
          unit,
          questionType: 'Listening MCQ',
          prompt: q.question,
          options: q.options.map((o) => `${o.label}. ${o.text}`),
          userAnswer: userOpt,
          correctAnswer: corrOpt,
          explanation: q.explanationVi,
        });
      }
    }

    const pct = mcqs.length > 0 ? Math.round((correctCount / mcqs.length) * 100) : 100;
    onCompleteMcq(pct, Math.max(15, correctCount * 8));
    onUnlockTranscript();
  };

  const handleReset = () => {
    setSelected({});
    setSubmitted(false);
  };

  const answeredCount = Object.keys(selected).length;
  const correctCount = submitted
    ? mcqs.filter((q) => selected[q.id] === q.correctIndex).length
    : 0;

  return (
    <div className="space-y-4">
      {mcqs.map((q, qIdx) => {
        const userIdx = selected[q.id];
        const isCorrect = submitted && userIdx === q.correctIndex;

        return (
          <div
            key={q.id}
            className={`rounded-2xl bg-white p-5 border transition-all shadow-xs ${
              submitted
                ? isCorrect
                  ? 'border-emerald-300'
                  : 'border-rose-300'
                : 'border-sky-200/90'
            }`}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center rounded-lg bg-sky-100 text-sky-800 px-2.5 py-0.5 text-xs font-extrabold">
                    Câu {qIdx + 1}
                  </span>
                  {submitted &&
                    (isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" /> Chính xác
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600">
                        <XCircle className="w-4 h-4" /> Cần xem lại
                      </span>
                    ))}
                </div>
                <p className="text-sm sm:text-base font-bold text-slate-900 select-text">
                  {q.question}
                </p>
                {submitted && q.questionVi && (
                  <p className="text-xs text-slate-500 italic">{q.questionVi}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  onAskAi(
                    `Giải thích câu hỏi nghe hiểu Unit ${unit}: "${q.question}"`,
                    q.options.map((o) => `${o.label}. ${o.text}`).join('\n')
                  )
                }
                title="Hỏi AI Tutor về câu này"
                className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-600 hover:text-sky-800 px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Hỏi AI</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {q.options.map((opt, oIdx) => {
                const isChosen = userIdx === oIdx;
                const isRightOption = q.correctIndex === oIdx;

                let cardStyle =
                  'border-slate-200 bg-slate-50/50 hover:border-sky-300 hover:bg-sky-50/40 text-slate-800';
                if (!submitted && isChosen) {
                  cardStyle = 'border-sky-500 bg-sky-50 text-sky-950 ring-2 ring-sky-200';
                } else if (submitted) {
                  if (isRightOption) {
                    cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                  } else if (isChosen && !isRightOption) {
                    cardStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                  } else {
                    cardStyle = 'border-slate-200 bg-slate-50/30 text-slate-500 opacity-75';
                  }
                }

                return (
                  <button
                    key={opt.label}
                    type="button"
                    disabled={submitted}
                    onClick={() => handleSelect(q.id, oIdx)}
                    className={`w-full text-left flex items-start gap-3 rounded-xl border-2 px-3.5 py-2.5 text-sm transition-all cursor-pointer ${cardStyle}`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs font-extrabold shrink-0 mt-0.5 ${
                        submitted && isRightOption
                          ? 'bg-emerald-500 text-white'
                          : submitted && isChosen && !isRightOption
                          ? 'bg-rose-500 text-white'
                          : isChosen
                          ? 'bg-sky-600 text-white'
                          : 'bg-white border border-slate-300 text-slate-700'
                      }`}
                    >
                      {opt.label}
                    </span>
                    <div className="flex-1 select-text">
                      <div>{opt.text}</div>
                      {submitted && opt.textVi && (
                        <div className="text-xs text-slate-500 mt-0.5">{opt.textVi}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className="mt-3 rounded-xl bg-sky-50/70 border border-sky-200/80 px-3.5 py-2.5 text-xs text-slate-700 space-y-1 select-text">
                <p>
                  <strong className="text-sky-900">Giải thích:</strong> {q.explanationVi}
                </p>
                {q.evidenceQuote && (
                  <p className="flex items-start gap-1.5 text-sky-800 italic">
                    <Quote className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>Trích dẫn Audio: “{q.evidenceQuote}”</span>
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Submit & Score Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-sky-200 p-4 shadow-xs">
        {submitted ? (
          <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-100 border border-emerald-300 px-3.5 py-2 text-sm font-extrabold text-emerald-900">
            <Sparkles className="w-4 h-4" />
            <span>
              Đúng {correctCount}/{mcqs.length} câu (
              {Math.round((correctCount / Math.max(1, mcqs.length)) * 100)}%)
            </span>
          </div>
        ) : (
          <span className="text-xs font-semibold text-slate-500">
            Đã chọn {answeredCount}/{mcqs.length} câu hỏi
          </span>
        )}

        {submitted ? (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 text-xs font-bold shadow-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm lại trắc nghiệm</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 text-white px-5 py-2.5 text-xs sm:text-sm font-extrabold shadow-md shadow-sky-500/20 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Nộp bài &amp; Mở Transcript</span>
          </button>
        )}
      </div>
    </div>
  );
}
