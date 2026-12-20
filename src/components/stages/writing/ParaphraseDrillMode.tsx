import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Plus,
  RefreshCw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { MascotMood } from '../../../types/app';
import {
  PARAPHRASE_DRILLS,
  type ParaphraseTechnique,
} from '../../../data/writingData';

const PARAPHRASE_STORAGE_KEY = 'ctd2_paraphrase_drills_v1';

interface SavedParaphraseState {
  answers: Record<string, string>;
  checkedIds: string[];
}

interface ParaphraseDrillModeProps {
  onNotifyMascot?: (mood: MascotMood, message?: string) => void;
}

const TECHNIQUE_FILTERS: { id: 'all' | ParaphraseTechnique; label: string }[] = [
  { id: 'all', label: 'Tất cả (14)' },
  { id: 'synonym', label: 'Synonym Replacement' },
  { id: 'nominalization', label: 'Word Form / Nominalization' },
  { id: 'voice', label: 'Active ↔ Passive Voice' },
  { id: 'restructuring', label: 'Clause Restructuring' },
  { id: 'combined', label: 'Combining Techniques C1' },
];

function tokenizeWords(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

function computeOverlapRatio(original: string, candidate: string): number {
  const origSet = new Set(tokenizeWords(original));
  const candTokens = tokenizeWords(candidate);
  if (!origSet.size || !candTokens.length) return 0;
  let shared = 0;
  for (const t of candTokens) {
    if (origSet.has(t)) shared++;
  }
  return Math.round((shared / candTokens.length) * 100);
}

function highlightTargets(text: string, targets: string[], badgeClass: string): React.ReactNode {
  const valid = targets.map((t) => t.replace(/\.\.\./g, '').trim()).filter((t) => t.length >= 3);
  if (!valid.length) return text;
  const sorted = [...valid].sort((a, b) => b.length - a.length);
  const pattern = sorted.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const regex = new RegExp(`(${pattern})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    const matched = sorted.some((p) => p.toLowerCase() === part.toLowerCase());
    if (matched) {
      return (
        <mark key={idx} className={`rounded px-1 py-0.5 font-semibold ${badgeClass}`}>
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function ParaphraseDrillMode({ onNotifyMascot }: ParaphraseDrillModeProps) {
  const { addXp, hasClaimedXp, completeNode, completedNodes, setMascot, openAiTutorWithPrompt } =
    useApp();

  const [techFilter, setTechFilter] = useState<'all' | ParaphraseTechnique>('all');
  const [activeDrillId, setActiveDrillId] = useState<string>(PARAPHRASE_DRILLS[0].id);
  const [showHints, setShowHints] = useState<boolean>(true);
  const [justChecked, setJustChecked] = useState<boolean>(false);

  const [savedState, setSavedState] = useState<SavedParaphraseState>(() => {
    if (typeof window === 'undefined') return { answers: {}, checkedIds: [] };
    try {
      const raw = window.localStorage.getItem(PARAPHRASE_STORAGE_KEY);
      if (!raw) return { answers: {}, checkedIds: [] };
      const parsed = JSON.parse(raw) as Partial<SavedParaphraseState>;
      return {
        answers: parsed.answers ?? {},
        checkedIds: Array.isArray(parsed.checkedIds) ? parsed.checkedIds : [],
      };
    } catch {
      return { answers: {}, checkedIds: [] };
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(PARAPHRASE_STORAGE_KEY, JSON.stringify(savedState));
    } catch {
      // Ignore quota errors
    }
  }, [savedState]);

  const notify = (mood: MascotMood, msg: string) => {
    setMascot(mood, msg);
    onNotifyMascot?.(mood, msg);
  };

  const filteredDrills = useMemo(() => {
    if (techFilter === 'all') return PARAPHRASE_DRILLS;
    return PARAPHRASE_DRILLS.filter((d) => d.technique === techFilter);
  }, [techFilter]);

  const activeDrill = useMemo(
    () => filteredDrills.find((d) => d.id === activeDrillId) || filteredDrills[0] || PARAPHRASE_DRILLS[0],
    [filteredDrills, activeDrillId]
  );

  const activeIdx = filteredDrills.findIndex((d) => d.id === activeDrill.id);
  const userText = savedState.answers[activeDrill.id] ?? '';
  const isChecked = savedState.checkedIds.includes(activeDrill.id) || justChecked;

  useEffect(() => {
    setJustChecked(false);
  }, [activeDrill.id]);

  const handleUpdateAnswer = (val: string) => {
    setSavedState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [activeDrill.id]: val,
      },
    }));
  };

  const handleInsertHint = (hint: string) => {
    const sep = userText && !/\s$/.test(userText) ? ' ' : '';
    handleUpdateAnswer(userText + sep + hint);
  };

  const analysis = useMemo(() => {
    const words = userText.trim() ? userText.trim().split(/\s+/).length : 0;
    const overlap = computeOverlapRatio(activeDrill.original, userText);
    const matchedHints = (activeDrill.bracketHints ?? []).filter((h) =>
      userText.toLowerCase().includes(h.toLowerCase())
    );
    return { words, overlap, matchedHints };
  }, [userText, activeDrill]);

  const handleCheck = () => {
    if (analysis.words < 5) {
      notify('encourage', 'Hãy viết câu paraphrase hoàn chỉnh (ít nhất 5 từ) trước khi đối chiếu nhé!');
      return;
    }
    setJustChecked(true);
    const alreadyDone = savedState.checkedIds.includes(activeDrill.id);
    const xpKey = `writing:paraphrase:${activeDrill.id}`;
    const alreadyClaimed = hasClaimedXp(xpKey);
    if (!alreadyDone) {
      const nextChecked = [...savedState.checkedIds, activeDrill.id];
      setSavedState((prev) => ({
        ...prev,
        checkedIds: nextChecked,
      }));
      if (nextChecked.length >= 5 && !completedNodes.includes('write-paraphrase')) {
        completeNode('write-paraphrase', 60);
      }
      addXp(15, `Hoàn thành câu Paraphrase (${activeDrill.unitLabel})`, xpKey, {
        silentDuplicate: true,
      });
    } else if (!alreadyClaimed) {
      addXp(15, `Hoàn thành câu Paraphrase (${activeDrill.unitLabel})`, xpKey);
    } else {
      notify('cheer', 'Ôn lại • +0 XP • Đã cập nhật bản đối chiếu Paraphrase C1!');
    }
  };

  const handleAskAiFeedback = () => {
    if (!userText.trim()) {
      notify('encourage', 'Hãy nhập câu paraphrase của bạn trước khi nhờ AI góp ý nhé!');
      return;
    }
    const promptForAi = `Hãy nhận xét và nâng cấp câu Paraphrase chuẩn học thuật C1 (môn Tiếng Anh CTD2 - UEH):

- Kỹ thuật mục tiêu: ${activeDrill.techniqueLabelVi}
- Câu gốc (Original): "${activeDrill.original}"
- Đáp án mẫu C1 tham khảo: "${activeDrill.modelC1}"
- Câu Paraphrase của sinh viên: "${userText}"

Hãy đánh giá ngắn gọn:
1. Câu của mình đã giữ đúng 100% nghĩa gốc và áp dụng đúng kỹ thuật (${activeDrill.techniqueLabelVi}) chưa?
2. Có lỗi ngữ pháp, từ loại hoặc lặp từ gốc nào cần sửa không?
3. Đề xuất 1 bản nâng cấp mượt mà hơn từ chính câu của mình.`;

    openAiTutorWithPrompt(promptForAi, userText);
  };

  const goPrev = () => {
    if (activeIdx > 0) {
      setActiveDrillId(filteredDrills[activeIdx - 1].id);
    }
  };

  const goNext = () => {
    if (activeIdx < filteredDrills.length - 1) {
      setActiveDrillId(filteredDrills[activeIdx + 1].id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Progress & Technique Filter Card */}
      <div className="rounded-2xl bg-white border border-amber-200/80 p-4 shadow-sm space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
              <Wand2 className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-800">
                Phòng Luyện Paraphrase Học Thuật C1
              </h3>
              <p className="text-xs text-slate-500">
                14 câu gốc từ Types of paraphrasing.docx, Writing U3 & Đề LMS (Hoàn thành ≥ 5 câu để mở khóa mốc +60 XP)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800">
              Đã luyện: {savedState.checkedIds.length} / {PARAPHRASE_DRILLS.length} câu
            </span>
          </div>
        </div>

        {/* Technique Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {TECHNIQUE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setTechFilter(f.id);
                const list =
                  f.id === 'all'
                    ? PARAPHRASE_DRILLS
                    : PARAPHRASE_DRILLS.filter((d) => d.technique === f.id);
                if (list.length && !list.some((d) => d.id === activeDrillId)) {
                  setActiveDrillId(list[0].id);
                }
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                techFilter === f.id
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-amber-50 border border-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Drill Number Pills */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {filteredDrills.map((d, idx) => {
            const done = savedState.checkedIds.includes(d.id);
            const current = d.id === activeDrill.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setActiveDrillId(d.id)}
                className={`h-8 min-w-8 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  current
                    ? 'bg-slate-800 text-white shadow-xs scale-105'
                    : done
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-amber-300'
                }`}
              >
                #{idx + 1}
                {done && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Paraphrase Drill Workspace */}
      <div className="rounded-2xl bg-white border border-emerald-200/80 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-gradient-to-r from-amber-50/80 via-white to-emerald-50/60 border-b border-amber-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-bold text-white">
              {activeDrill.techniqueLabelVi}
            </span>
            <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-800">
              {activeDrill.unitLabel}
            </span>
            <span className="text-xs text-slate-500">Nguồn: {activeDrill.sourceLabel}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              disabled={activeIdx <= 0}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              title="Câu trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-600 px-1">
              {activeIdx + 1} / {filteredDrills.length}
            </span>
            <button
              type="button"
              onClick={goNext}
              disabled={activeIdx >= filteredDrills.length - 1}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              title="Câu tiếp theo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Original Sentence Box */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/90 p-4 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Original Sentence (Câu gốc cần viết lại):
            </span>
            <p className="text-sm sm:text-base font-medium text-slate-800 leading-relaxed">
              “
              {isChecked
                ? highlightTargets(
                    activeDrill.original,
                    activeDrill.transformations.map((t) => t.from),
                    'bg-amber-100 text-amber-950'
                  )
                : activeDrill.original}
              ”
            </p>
          </div>

          {/* Bracketed Cues / Target Vocabulary Hints */}
          {activeDrill.bracketHints && activeDrill.bracketHints.length > 0 && (
            <div className="rounded-xl bg-amber-50/60 border border-amber-200/80 p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                  Từ khóa gợi ý trong ngoặc (Chạm để chèn vào ô trả lời):
                </span>
                <button
                  type="button"
                  onClick={() => setShowHints((v) => !v)}
                  className="text-[11px] font-semibold text-amber-700 hover:underline cursor-pointer"
                >
                  {showHints ? 'Ẩn gợi ý' : 'Hiện gợi ý'}
                </button>
              </div>
              {showHints && (
                <div className="flex flex-wrap gap-1.5">
                  {activeDrill.bracketHints.map((hint) => {
                    const used = userText.toLowerCase().includes(hint.toLowerCase());
                    return (
                      <button
                        key={hint}
                        type="button"
                        onClick={() => handleInsertHint(hint)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors cursor-pointer ${
                          used
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                            : 'bg-white hover:bg-amber-100 border-amber-300 text-amber-900'
                        }`}
                      >
                        {used ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Plus className="w-3 h-3 text-amber-600" />
                        )}
                        {hint}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* User Input Area */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                Câu Paraphrase của bạn (Áp dụng: {activeDrill.techniqueLabelVi}):
              </label>
              <span className="text-[11px] text-slate-500">
                {analysis.words} từ
                {analysis.words >= 5 && ` • Trùng từ gốc: ${analysis.overlap}%`}
              </span>
            </div>

            <textarea
              value={userText}
              onChange={(e) => handleUpdateAnswer(e.target.value)}
              rows={3}
              placeholder="Nhập câu viết lại bằng ngôn từ & cấu trúc học thuật C1 của bạn..."
              className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-800 leading-relaxed focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200 transition-all"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCheck}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Kiểm tra & Đối chiếu C1
            </button>

            <button
              type="button"
              onClick={handleAskAiFeedback}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Nhờ AI góp ý câu Paraphrase này
            </button>

            {userText.trim() && (
              <button
                type="button"
                onClick={() => {
                  handleUpdateAnswer('');
                  setJustChecked(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Viết lại
              </button>
            )}
          </div>

          {/* Side-by-Side Comparison & Highlighted Transformations */}
          <AnimatePresence>
            {isChecked && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="pt-2 space-y-4"
              >
                {/* Quick local diagnostic banner */}
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs border flex flex-wrap items-center justify-between gap-2 ${
                    analysis.overlap > 78
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  }`}
                >
                  <span>
                    {analysis.overlap > 78
                      ? `⚠️ Câu của bạn đang trùng ${analysis.overlap}% từ vựng gốc — hãy thử thay thêm từ đồng nghĩa hoặc đổi cấu trúc bị động/danh từ hóa như mẫu bên dưới nhé!`
                      : `✅ Độ biến đổi từ vựng rất tốt (chỉ giữ ${analysis.overlap}% thuật ngữ cốt lõi)${
                          activeDrill.bracketHints
                            ? ` • Đã dùng ${analysis.matchedHints.length}/${activeDrill.bracketHints.length} cụm gợi ý C1.`
                            : '.'
                        }`}
                  </span>
                </div>

                {/* Side-by-side comparison grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5">
                    <span className="inline-block rounded-md bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                      Câu Paraphrase của bạn
                    </span>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {userText.trim() || '(Chưa nhập nội dung)'}
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-300 bg-emerald-50/50 p-3.5 space-y-1.5">
                    <span className="inline-block rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      Đáp án mẫu chuẩn C1 / UEH LMS
                    </span>
                    <p className="text-sm font-medium text-slate-900 leading-relaxed">
                      “
                      {highlightTargets(
                        activeDrill.modelC1,
                        activeDrill.transformations.map((t) => t.to),
                        'bg-emerald-200/80 text-emerald-950'
                      )}
                      ”
                    </p>
                    {activeDrill.altModel && (
                      <p className="pt-1.5 text-xs text-slate-600 italic border-t border-emerald-200/70">
                        {activeDrill.altModel}
                      </p>
                    )}
                  </div>
                </div>

                {/* Highlighted Key Transformations Table */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/30 p-4 space-y-2.5">
                  <p className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                    Phân tích các điểm biến đổi ăn điểm C1 (Key Transformations):
                  </p>
                  <div className="space-y-2">
                    {activeDrill.transformations.map((tr, i) => (
                      <div
                        key={i}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 rounded-lg bg-white p-2.5 border border-amber-200/70 text-xs"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700 line-through decoration-slate-400">
                            {tr.from}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="rounded bg-emerald-100 px-2 py-0.5 font-bold text-emerald-900">
                            {tr.to}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium text-amber-800 shrink-0">
                          {tr.note}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed pt-1">
                    <strong>Giải thích chuyên sâu:</strong> {activeDrill.explanationVi}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
