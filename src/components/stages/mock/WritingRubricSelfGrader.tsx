import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Bot,
  CheckCircle2,
  CheckSquare,
  FileCheck2,
  PenTool,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  CTD2_WRITING_RUBRIC,
  type MockWritingTask,
} from '../../../data/mockTests';
import { countWords } from './mockGrading';

interface WritingRubricSelfGraderProps {
  task: MockWritingTask;
  essayText: string;
  onChangeEssay: (text: string) => void;
  isSubmitted: boolean;
  rubricScores: Record<string, number>;
  onChangeRubricScore: (criterionId: string, points: number) => void;
  onSaveSelfScore?: (total30: number) => void;
  onAskAi: (prompt: string, contextText?: string) => void;
}

const HEDGING_AND_CONNECTORS = [
  'however',
  'in contrast',
  'furthermore',
  'moreover',
  'additionally',
  'therefore',
  'consequently',
  'in conclusion',
  'for example',
  'for instance',
  'might',
  'could',
  'may',
  'arguably',
  'potential',
  'admittedly',
  'while',
  'despite',
];

export function WritingRubricSelfGrader({
  task,
  essayText,
  onChangeEssay,
  isSubmitted,
  rubricScores,
  onChangeRubricScore,
  onSaveSelfScore,
  onAskAi,
}: WritingRubricSelfGraderProps) {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [savedNotice, setSavedNotice] = useState(false);

  const wordCount = useMemo(() => countWords(essayText), [essayText]);
  const paragraphCount = useMemo(() => {
    const trimmed = essayText.trim();
    if (!trimmed) return 0;
    return trimmed
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean).length;
  }, [essayText]);

  const detectedMarkers = useMemo(() => {
    const lower = essayText.toLowerCase();
    return HEDGING_AND_CONNECTORS.filter((m) => lower.includes(m));
  }, [essayText]);

  const totalWritingScore30 = useMemo(() => {
    return CTD2_WRITING_RUBRIC.reduce((sum, crit) => {
      const val = rubricScores[crit.id] ?? crit.defaultPoints;
      return sum + Math.max(0, Math.min(crit.maxPoints, val));
    }, 0);
  }, [rubricScores]);

  const isInWordRange = wordCount >= task.wordRange.min && wordCount <= task.wordRange.max;

  const toggleChecklist = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAskAiGrade = () => {
    const draft = essayText.trim();
    onAskAi(
      `Chấm thử bài luận Part 4 Writing CTD2 theo Rubric 30 điểm của UEH (9đ Nội dung & Phản đề + 6đ Bố cục + 6đ Từ vựng + 6đ Ngữ pháp + 3đ Chính tả) và gợi ý nâng cấp C1.`,
      `Đề bài: ${task.topicPrompt}\nYêu cầu: ${task.wordRange.min}–${task.wordRange.max} từ.\nBài làm của em (${wordCount} từ):\n${
        draft || '(Em chưa viết xong, hãy gợi ý dàn ý chi tiết 4 đoạn và câu Thesis Statement mẫu C1 cho đề này!)'
      }`
    );
  };

  return (
    <div className="space-y-5">
      {/* 2-Column Writing Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Column: Official Prompt, Structure & Requirements */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3 py-1 text-xs font-extrabold text-white">
                <PenTool className="h-3.5 w-3.5" />
                Part 4 • Writing ({task.points} marks)
              </span>
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 border border-amber-200">
                {task.wordRange.min}–{task.wordRange.max} words • ~{task.durationMinutes} phút
              </span>
            </div>

            <h3 className="mt-3 text-base font-extrabold text-slate-900">{task.title}</h3>
            {task.sourceReference && (
              <p className="mt-1 text-[11px] text-slate-500 break-words">{task.sourceReference}</p>
            )}

            <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700">
                Topic / Argumentative Prompt
              </div>
              {task.contextIntro && (
                <p className="mt-1 text-xs text-slate-600">{task.contextIntro}</p>
              )}
              <p className="mt-1.5 text-sm font-bold leading-relaxed text-slate-900">
                {task.topicPrompt}
              </p>
            </div>

            <div className="mt-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Required Structure (Bố cục chuẩn LMS)
              </div>
              <div className="mt-2 space-y-2">
                {task.structureGuide.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs"
                  >
                    <span className="font-extrabold text-emerald-700">{item.part}: </span>
                    <span className="text-slate-700">{item.detail}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Requirements
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600">
                {task.requirements.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column: Live Word-Count Essay Editor */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-xl border px-3 py-1 text-xs font-extrabold ${
                  isInWordRange
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : wordCount === 0
                      ? 'border-slate-200 bg-slate-50 text-slate-600'
                      : 'border-amber-300 bg-amber-50 text-amber-800'
                }`}
              >
                {wordCount} / {task.wordRange.min}–{task.wordRange.max} từ
              </span>
              <span className="rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                {paragraphCount} đoạn văn
              </span>
              <span className="rounded-xl bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                {detectedMarkers.length} từ nối / hedging
              </span>
            </div>

            <button
              type="button"
              onClick={handleAskAiGrade}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5" />
              <span>Nhờ AI chấm theo Rubric 30đ</span>
            </button>
          </div>

          <textarea
            value={essayText}
            onChange={(e) => onChangeEssay(e.target.value)}
            rows={14}
            placeholder={`Write your argumentative essay (${task.wordRange.min}–${task.wordRange.max} words) here...\n\nGợi ý mở đoạn:\n• Introduction: Hook + Background + Thesis statement\n• Body 1: Main supporting argument + Explanation + Concrete example\n• Body 2: Counterargument ("Admittedly, some critics argue that...") + Refutation ("However,...")\n• Conclusion: Restate thesis + Final recommendation`}
            className="mt-3 w-full flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50/40 p-4 text-sm leading-relaxed text-slate-900 outline-none transition focus:border-rose-400 focus:bg-white focus:ring-2 focus:ring-rose-100"
          />

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              {isInWordRange
                ? '✓ Độ dài bài luận đạt chuẩn 200–250 từ của đề thi KTHP.'
                : wordCount < task.wordRange.min
                  ? `Cần thêm khoảng ${task.wordRange.min - wordCount} từ để đạt ngưỡng tối thiểu ${task.wordRange.min} từ.`
                  : `Đang vượt ${wordCount - task.wordRange.max} từ so với khung khuyến nghị ${task.wordRange.max} từ.`}
            </span>
            {detectedMarkers.length > 0 && (
              <span className="text-emerald-700 font-medium">
                Đã dùng: {detectedMarkers.slice(0, 5).join(', ')}
                {detectedMarkers.length > 5 ? '…' : ''}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Post-Submission Unlocked Model Essay & Official 30-Point Rubric Self-Grader */}
      {isSubmitted && (
        <div className="space-y-5 rounded-3xl border-2 border-emerald-300/80 bg-gradient-to-br from-emerald-50/90 via-white to-rose-50/50 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200/70 pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
                <BookOpenCheck className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  Mở khóa sau khi nộp bài • Sample test_CTD2 [Writing]
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Bài Mẫu Chính Thức & Tự Chấm Điểm Theo Rubric UEH (0–30 điểm)
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-white px-4 py-2 shadow-2xs">
              <span className="text-xs font-bold text-slate-600">Điểm tự chấm Writing:</span>
              <span className="text-2xl font-black text-rose-600">{totalWritingScore30}/30</span>
            </div>
          </div>

          {/* Model Answer Card */}
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                <h4 className="text-sm sm:text-base font-extrabold text-emerald-900">
                  {task.suggestedAnswerTitle || 'Suggested Model Answer'}
                </h4>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                {task.suggestedAnswerWordCount} words
              </span>
            </div>

            <div className="mt-3 space-y-3 whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800">
              {task.suggestedAnswer}
            </div>

            {task.suggestedAnswerNotesVi && task.suggestedAnswerNotesVi.length > 0 && (
              <div className="mt-3 rounded-xl bg-emerald-50/80 p-3.5">
                <div className="text-xs font-extrabold text-emerald-800">
                  Điểm sáng học thuật cần học hỏi từ bài mẫu:
                </div>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700">
                  {task.suggestedAnswerNotesVi.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Interactive 5-Criterion Rubric Sliders + Student Checklist */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                Bảng Rubric Tự Đánh Giá (Trích nguyên bản Rubric_for_Writing_CTD2.docx)
              </h4>
              {onSaveSelfScore && (
                <button
                  type="button"
                  onClick={() => {
                    onSaveSelfScore(totalWritingScore30);
                    setSavedNotice(true);
                    window.setTimeout(() => setSavedNotice(false), 3000);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-rose-600 cursor-pointer"
                >
                  <FileCheck2 className="h-4 w-4" />
                  <span>Cập nhật tổng điểm /100 vào Lịch sử thi</span>
                </button>
              )}
            </div>

            {savedNotice && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-100 px-3.5 py-2 text-xs font-bold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                <span>Đã cập nhật điểm Writing ({totalWritingScore30}/30) vào kết quả thi thử!</span>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              {CTD2_WRITING_RUBRIC.map((crit) => {
                const currentVal = rubricScores[crit.id] ?? crit.defaultPoints;
                const activeBand =
                  crit.bands.find((b) => currentVal >= b.min && currentVal <= b.max) ??
                  crit.bands[0];

                return (
                  <div
                    key={crit.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold text-rose-600">
                            Tiêu chí {crit.number} • {crit.titleEn}
                          </div>
                          <h5 className="text-sm font-extrabold text-slate-900">{crit.titleVi}</h5>
                        </div>
                        <span className="rounded-xl bg-rose-50 px-3 py-1 text-sm font-black text-rose-600 border border-rose-200">
                          {currentVal} / {crit.maxPoints}đ
                        </span>
                      </div>

                      <input
                        type="range"
                        min={0}
                        max={crit.maxPoints}
                        step={1}
                        value={currentVal}
                        onChange={(e) => onChangeRubricScore(crit.id, Number(e.target.value))}
                        className="mt-3 h-2 w-full cursor-pointer accent-rose-500"
                      />

                      {/* Band Quick Pills */}
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {crit.bands.map((band) => {
                          const isSelectedBand = currentVal >= band.min && currentVal <= band.max;
                          return (
                            <button
                              key={band.label}
                              type="button"
                              onClick={() => onChangeRubricScore(crit.id, band.max)}
                              className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold transition cursor-pointer ${
                                isSelectedBand
                                  ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                              }`}
                            >
                              {band.label} ({band.rangeLabel})
                            </button>
                          );
                        })}
                      </div>

                      {activeBand && (
                        <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                          <strong>{activeBand.label}:</strong> {activeBand.descriptionVi}
                        </p>
                      )}
                    </div>

                    {/* Student Checklist items */}
                    <div className="mt-3 border-t border-slate-100 pt-2.5">
                      <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Student Checklist
                      </div>
                      <div className="space-y-1">
                        {crit.checklistEn.map((item, idx) => {
                          const ckKey = `${crit.id}-${idx}`;
                          const isChecked = Boolean(checkedItems[ckKey]);
                          return (
                            <button
                              key={ckKey}
                              type="button"
                              onClick={() => toggleChecklist(ckKey)}
                              className="flex w-full items-start gap-2 rounded-lg px-1.5 py-1 text-left text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              {isChecked ? (
                                <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              ) : (
                                <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                              )}
                              <span className={isChecked ? 'text-emerald-900 font-medium' : ''}>
                                {item}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
