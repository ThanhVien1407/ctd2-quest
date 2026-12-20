import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Lightbulb,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { MascotMood } from '../../../types/app';
import {
  ACADEMIC_CONNECTOR_TERMS,
  B2_C1_LEVEL_OVERVIEW,
  B2_VS_C1_COMPARISON,
  ESSAY_STRUCTURE_GUIDE,
  HEDGING_DETECTION_TERMS,
  HEDGING_LANGUAGE_BANK,
  INFORMAL_WARNING_TERMS,
  PARAPHRASE_TYPES_GUIDE,
  SELF_REFLECTION_PROMPTS,
  WRITING_PROMPTS,
  WRITING_RUBRIC_CRITERIA,
  WRITING_STUDENT_CHECKLIST,
} from '../../../data/writingData';

const DRAFTS_STORAGE_KEY = 'ctd2_writing_drafts_v1';
const RUBRIC_STORAGE_KEY = 'ctd2_writing_self_rubric_v1';

interface SavedRubricState {
  scores: Record<string, number>;
  checks: Record<string, boolean>;
  reflections: Record<string, string>;
}

type PromptFilter = 'all' | 'lms' | 'u1-u2' | 'u3-u4' | 'u5-u6';
type TipsTab = 'b2c1' | 'paraphrase' | 'hedging' | 'structure';

interface WritingStudioModeProps {
  onNotifyMascot?: (mood: MascotMood, message?: string) => void;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function countParagraphs(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed
    .split(/\n\s*\n+|\r\n\s*\r\n+/)
    .map((p) => p.trim())
    .filter(Boolean).length;
}

function detectTerms(text: string, terms: string[]): string[] {
  if (!text.trim()) return [];
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const term of terms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(lower)) {
      found.push(term);
    }
  }
  return found;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function highlightPhrases(text: string, phrases: string[]): React.ReactNode {
  if (!phrases.length) return text;
  const sorted = [...phrases].sort((a, b) => b.length - a.length);
  const pattern = sorted.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const regex = new RegExp(`(${pattern})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, idx) => {
    const isMatch = sorted.some((p) => p.toLowerCase() === part.toLowerCase());
    if (isMatch) {
      return (
        <mark
          key={idx}
          className="rounded bg-amber-100/90 px-1 py-0.5 font-semibold text-amber-900 ring-1 ring-amber-300/60"
        >
          {part}
        </mark>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function WritingStudioMode({ onNotifyMascot }: WritingStudioModeProps) {
  const { completeNode, addXp, hasClaimedXp, setMascot, openAiTutorWithPrompt, completedNodes } =
    useApp();

  const [promptFilter, setPromptFilter] = useState<PromptFilter>('all');
  const [selectedPromptId, setSelectedPromptId] = useState<string>(WRITING_PROMPTS[0].id);
  const [showOutline, setShowOutline] = useState<boolean>(true);
  const [showSample, setShowSample] = useState<boolean>(false);
  const [useSecondarySample, setUseSecondarySample] = useState<boolean>(false);
  const [activeTipsTab, setActiveTipsTab] = useState<TipsTab>('b2c1');

  // Drafts persisted per prompt
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(DRAFTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  // Self-assessment rubric & checklist persisted per prompt
  const [rubricMap, setRubricMap] = useState<Record<string, SavedRubricState>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = window.localStorage.getItem(RUBRIC_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, SavedRubricState>) : {};
    } catch {
      return {};
    }
  });

  const [rubricSubTab, setRubricSubTab] = useState<'bands' | 'checklist'>('bands');
  const [copiedFlag, setCopiedFlag] = useState<boolean>(false);

  // Timer state: countdown (40 mins = 2400s) or stopwatch
  const [timerMode, setTimerMode] = useState<'countdown' | 'stopwatch'>('countdown');
  const [timerSeconds, setTimerSeconds] = useState<number>(40 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);

  const notify = (mood: MascotMood, msg: string) => {
    setMascot(mood, msg);
    onNotifyMascot?.(mood, msg);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore quota errors
    }
  }, [drafts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RUBRIC_STORAGE_KEY, JSON.stringify(rubricMap));
    } catch {
      // Ignore quota errors
    }
  }, [rubricMap]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (timerMode === 'countdown') {
          if (prev <= 1) {
            setTimerRunning(false);
            return 0;
          }
          return prev - 1;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerMode]);

  const filteredPrompts = useMemo(() => {
    if (promptFilter === 'all') return WRITING_PROMPTS;
    return WRITING_PROMPTS.filter((p) => p.category === promptFilter);
  }, [promptFilter]);

  const activePrompt = useMemo(
    () => WRITING_PROMPTS.find((p) => p.id === selectedPromptId) || WRITING_PROMPTS[0],
    [selectedPromptId]
  );

  useEffect(() => {
    setUseSecondarySample(false);
    setShowSample(false);
  }, [activePrompt.id]);

  const currentDraft = drafts[activePrompt.id] ?? '';

  const updateDraft = (nextText: string) => {
    setDrafts((prev) => ({
      ...prev,
      [activePrompt.id]: nextText,
    }));
  };

  const insertSnippetAtCursor = (snippet: string) => {
    const el = editorRef.current;
    if (!el) {
      const sep = currentDraft && !currentDraft.endsWith(' ') && !currentDraft.endsWith('\n') ? ' ' : '';
      updateDraft(currentDraft + sep + snippet);
      notify('cheer', `Đã chèn "${snippet.slice(0, 28)}..." vào khung soạn thảo!`);
      return;
    }
    const start = el.selectionStart ?? currentDraft.length;
    const end = el.selectionEnd ?? currentDraft.length;
    const before = currentDraft.slice(0, start);
    const after = currentDraft.slice(end);
    const needsSpaceBefore = before.length > 0 && !/\s$/.test(before);
    const inserted = `${needsSpaceBefore ? ' ' : ''}${snippet}`;
    const updated = before + inserted + after;
    updateDraft(updated);
    notify('cheer', `Đã chèn mẫu học thuật C1 vào vị trí con trỏ!`);
    window.requestAnimationFrame(() => {
      el.focus();
      const pos = start + inserted.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleInsertSkeleton = () => {
    if (activePrompt.taskType !== 'full-essay') {
      const starter =
        activePrompt.taskType === 'conclusion-paragraph'
          ? 'In conclusion, \n'
          : 'In recent years, \n';
      if (!currentDraft.trim()) {
        updateDraft(starter);
      } else {
        insertSnippetAtCursor(starter);
      }
      return;
    }
    const skeleton = [
      'In recent years, [background context]. While some argue that [opposing view], I contend that [your thesis statement].',
      'To begin with, one compelling reason is that [supporting idea 1]. For instance, [concrete example / evidence]. Consequently, [link back to thesis].',
      'Furthermore, [supporting idea 2]. Specifically, [explanation & real-world impact].',
      'Admittedly, some critics claim that [counterargument]. Nevertheless, this perspective overlooks the fact that [refutation & practical solution].',
      'In conclusion, despite concerns regarding [drawback], the advantages of [your position] remain undeniable. Ultimately, [closing recommendation / future outlook].',
    ].join('\n\n');

    if (!currentDraft.trim()) {
      updateDraft(skeleton);
      notify('think', 'Đã tạo khung 5 đoạn chuẩn Rubric 30đ! Hãy thay các phần [...] bằng ý của bạn nhé.');
    } else {
      insertSnippetAtCursor('\n\n' + skeleton);
    }
  };

  // Live essay metrics
  const metrics = useMemo(() => {
    const words = countWords(currentDraft);
    const paragraphs = countParagraphs(currentDraft);
    const hedgings = detectTerms(currentDraft, HEDGING_DETECTION_TERMS);
    const connectors = detectTerms(currentDraft, ACADEMIC_CONNECTOR_TERMS);
    const warnings = INFORMAL_WARNING_TERMS.filter((w) => {
      w.pattern.lastIndex = 0;
      return w.pattern.test(currentDraft);
    });

    const { minWords, maxWords } = activePrompt;
    let wordState: 'empty' | 'under' | 'optimal' | 'over' = 'empty';
    if (words === 0) wordState = 'empty';
    else if (words < minWords) wordState = 'under';
    else if (words <= maxWords + 15) wordState = 'optimal';
    else wordState = 'over';

    return { words, paragraphs, hedgings, connectors, warnings, wordState };
  }, [currentDraft, activePrompt]);

  // Active prompt rubric state
  const currentRubric: SavedRubricState = useMemo(() => {
    const saved = rubricMap[activePrompt.id];
    if (saved) return saved;
    const defaultScores: Record<string, number> = {};
    for (const c of WRITING_RUBRIC_CRITERIA) {
      defaultScores[c.id] = c.bands[1]?.defaultScore ?? c.maxPoints;
    }
    return {
      scores: defaultScores,
      checks: {},
      reflections: {},
    };
  }, [rubricMap, activePrompt.id]);

  const totalRubricScore = useMemo(() => {
    return WRITING_RUBRIC_CRITERIA.reduce(
      (acc, c) => acc + (currentRubric.scores[c.id] ?? 0),
      0
    );
  }, [currentRubric]);

  const totalChecklistCount = useMemo(
    () => WRITING_STUDENT_CHECKLIST.reduce((acc, g) => acc + g.items.length, 0),
    []
  );

  const checkedCount = useMemo(
    () => Object.values(currentRubric.checks).filter(Boolean).length,
    [currentRubric.checks]
  );

  const setCriterionScore = (criterionId: string, score: number) => {
    setRubricMap((prev) => ({
      ...prev,
      [activePrompt.id]: {
        ...currentRubric,
        scores: {
          ...currentRubric.scores,
          [criterionId]: score,
        },
      },
    }));
  };

  const toggleChecklist = (itemId: string) => {
    setRubricMap((prev) => ({
      ...prev,
      [activePrompt.id]: {
        ...currentRubric,
        checks: {
          ...currentRubric.checks,
          [itemId]: !currentRubric.checks[itemId],
        },
      },
    }));
  };

  const setReflectionText = (id: string, val: string) => {
    setRubricMap((prev) => ({
      ...prev,
      [activePrompt.id]: {
        ...currentRubric,
        reflections: {
          ...currentRubric.reflections,
          [id]: val,
        },
      },
    }));
  };

  const handleAskAiGrade = () => {
    if (metrics.words < 20) {
      notify('encourage', 'Hãy viết ít nhất 20 từ trước khi gửi AI Tutor chấm theo Rubric nhé!');
      editorRef.current?.focus();
      return;
    }

    const rubricLines = WRITING_RUBRIC_CRITERIA.map(
      (c) => `- ${c.titleVi} (${c.titleEn}): tối đa ${c.maxPoints} điểm`
    ).join('\n');

    const promptForAi = `Hãy chấm chi tiết bài viết Tiếng Anh Chuyên ngành CTD2 (UEH) sau đây theo đúng Rubric 30 điểm chính thức:

[ĐỀ BÀI - ${activePrompt.unitLabel}]
${activePrompt.contextText ? `Context: ${activePrompt.contextText}\n` : ''}Task: ${activePrompt.promptText}
Yêu cầu độ dài: ${activePrompt.minWords}–${activePrompt.maxWords} từ (Bài làm hiện tại: ${metrics.words} từ, ${metrics.paragraphs} đoạn).

[5 TIÊU CHÍ RUBRIC CTD2 (TỔNG 30 ĐIỂM)]
${rubricLines}

Yêu cầu phản hồi ngắn gọn, rõ ràng:
1. Điểm từng tiêu chí và Tổng điểm ước tính /30 (kèm mức CEFR B2 / C1).
2. Nhận xét cấu trúc (Hook, Thesis, PEEL, Counterargument & Refutation, Conclusion).
3. Chỉ ra các lỗi ngữ pháp/từ vựng/viết tắt (nếu có) và gợi ý nâng cấp 2 câu trong bài từ mức B2 lên chuẩn C1 Academic (dùng Hedging & Nominalization).`;

    openAiTutorWithPrompt(promptForAi, currentDraft);
    const aiXpKey = `writing:studio:ai:${activePrompt.id}`;
    if (!completedNodes.includes('write-studio') && metrics.words >= Math.floor(activePrompt.minWords * 0.7)) {
      completeNode('write-studio', 80);
      addXp(15, 'Gửi bài luận chấm theo Rubric CTD2', aiXpKey, { silentDuplicate: true });
    } else {
      addXp(15, 'Gửi bài luận chấm theo Rubric CTD2', aiXpKey);
    }
  };

  const handleMarkStudioComplete = () => {
    const minRequired = Math.floor(activePrompt.minWords * 0.75);
    if (metrics.words < minRequired) {
      notify(
        'encourage',
        `Cố lên! Hãy viết tối thiểu ${minRequired} từ (mục tiêu ${activePrompt.minWords}–${activePrompt.maxWords} từ) để hoàn thành chặng Studio nhé.`
      );
      return;
    }
    const completeXpKey = `writing:studio:complete:${activePrompt.id}`;
    if (!completedNodes.includes('write-studio')) {
      completeNode('write-studio', 80);
      addXp(25, `Hoàn thành bài viết ${activePrompt.unitLabel}`, completeXpKey, {
        silent: true,
      });
    } else {
      addXp(25, `Hoàn thành bài viết ${activePrompt.unitLabel}`, completeXpKey);
    }
  };

  const handleCopyEssay = async () => {
    if (!currentDraft.trim()) return;
    try {
      await navigator.clipboard.writeText(currentDraft);
      setCopiedFlag(true);
      window.setTimeout(() => setCopiedFlag(false), 2000);
      notify('cheer', 'Đã sao chép bài viết vào bộ nhớ tạm!');
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleSwitchTimerMode = (mode: 'countdown' | 'stopwatch') => {
    setTimerRunning(false);
    setTimerMode(mode);
    setTimerSeconds(mode === 'countdown' ? 40 * 60 : 0);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerSeconds(timerMode === 'countdown' ? 40 * 60 : 0);
  };

  const displayedSampleText =
    useSecondarySample && activePrompt.secondarySample
      ? activePrompt.secondarySample.text
      : activePrompt.sampleEssay;

  const displayedSampleWords =
    useSecondarySample && activePrompt.secondarySample
      ? activePrompt.secondarySample.wordCount
      : activePrompt.sampleWordCount;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* =====================================================================
          LEFT COLUMN: PROMPT SELECTOR + QUICK REFERENCE C1 TIPS TABS
         ===================================================================== */}
      <div className="lg:col-span-5 space-y-5">
        {/* PROMPT SELECTOR CARD */}
        <div className="rounded-2xl bg-white border border-amber-200/80 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-amber-50 via-amber-50/60 to-emerald-50/50 px-4 py-3.5 border-b border-amber-100">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white shadow-xs">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Ngân hàng Đề Writing CTD2</h3>
                  <p className="text-[11px] text-slate-500">15 đề chuẩn UEH LMS & Chủ đề Units 1–6</p>
                </div>
              </div>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                {activePrompt.marks} marks
              </span>
            </div>

            {/* Category filter pills */}
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {(
                [
                  { id: 'all', label: 'Tất cả (15)' },
                  { id: 'lms', label: 'Đề LMS (5)' },
                  { id: 'u1-u2', label: 'Unit 1–2 (4)' },
                  { id: 'u3-u4', label: 'Unit 3–4 (3)' },
                  { id: 'u5-u6', label: 'Unit 5–6 (3)' },
                ] as { id: PromptFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setPromptFilter(tab.id);
                    const nextList =
                      tab.id === 'all'
                        ? WRITING_PROMPTS
                        : WRITING_PROMPTS.filter((p) => p.category === tab.id);
                    if (nextList.length && !nextList.some((p) => p.id === selectedPromptId)) {
                      setSelectedPromptId(nextList[0].id);
                    }
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    promptFilter === tab.id
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-white/90 text-slate-600 hover:bg-amber-100/60 border border-amber-200/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Select dropdown */}
            <select
              value={activePrompt.id}
              onChange={(e) => setSelectedPromptId(e.target.value)}
              aria-label="Chọn đề bài Writing"
              className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200 cursor-pointer"
            >
              {filteredPrompts.map((p) => {
                const hasSaved = Boolean(drafts[p.id]?.trim());
                return (
                  <option key={p.id} value={p.id}>
                    {hasSaved ? '✍️ ' : ''}
                    [{p.unitLabel}] {p.title} ({p.minWords}–{p.maxWords}w)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Active Prompt Details */}
          <div className="p-4 space-y-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                {activePrompt.badge}
              </span>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                {activePrompt.unitLabel}
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                Target: {activePrompt.minWords}–{activePrompt.maxWords} words
              </span>
            </div>

            {activePrompt.contextText && (
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs italic text-slate-600 leading-relaxed">
                {activePrompt.contextText}
              </div>
            )}

            <div className="rounded-xl bg-amber-50/50 border border-amber-200/80 p-3.5">
              <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-relaxed">
                {activePrompt.promptText}
              </p>

              {activePrompt.bulletNotes && (
                <ul className="mt-2.5 space-y-1 text-xs text-slate-700 list-disc pl-4">
                  {activePrompt.bulletNotes.map((note, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {note}
                    </li>
                  ))}
                </ul>
              )}

              {activePrompt.lmsMarkBreakdown && (
                <div className="mt-3 pt-2.5 border-t border-amber-200/70">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800 mb-1">
                    Khung điểm chuẩn UEH LMS (30 marks):
                  </p>
                  <ul className="space-y-0.5 text-[11px] text-slate-700">
                    {activePrompt.lmsMarkBreakdown.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Key Topic Vocabulary Chips (Click to insert) */}
            <div>
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                Từ vựng ăn điểm C1 (Chạm để chèn vào bài):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {activePrompt.keyVocab.map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => insertSnippetAtCursor(kw)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50/80 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 text-[11px] font-medium text-emerald-800 transition-colors cursor-pointer"
                    title="Chèn cụm từ này vào vị trí con trỏ"
                  >
                    <Plus className="w-3 h-3 text-emerald-600" />
                    {kw}
                  </button>
                ))}
              </div>
            </div>

            {/* Collapsible Thesis & Outline Hints */}
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowOutline((v) => !v)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100/80 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                  Gợi ý Thesis & Dàn ý triển khai
                </span>
                {showOutline ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <AnimatePresence initial={false}>
                {showOutline && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-3.5 space-y-2.5 bg-white text-xs">
                      <div className="rounded-lg bg-amber-50/70 border border-amber-200/70 p-2.5">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-amber-900">Gợi ý Thesis chuẩn C1:</span>
                          <button
                            type="button"
                            onClick={() => insertSnippetAtCursor(activePrompt.thesisSuggestion)}
                            className="text-[11px] font-semibold text-amber-700 hover:text-amber-900 underline cursor-pointer"
                          >
                            + Chèn câu này
                          </button>
                        </div>
                        <p className="text-slate-700 italic leading-relaxed">
                          “{activePrompt.thesisSuggestion}”
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        {activePrompt.outlineHints.map((item, idx) => (
                          <div key={idx} className="flex gap-2 leading-relaxed">
                            <span className="font-bold text-emerald-700 shrink-0">{item.section}:</span>
                            <span className="text-slate-600">{item.detail}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Collapsible C1 / LMS Suggested Sample Essay */}
            <div className="rounded-xl border border-emerald-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowSample((v) => !v)}
                className="w-full flex items-center justify-between px-3.5 py-2.5 bg-emerald-50/70 hover:bg-emerald-100/60 text-xs font-bold text-emerald-900 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  {showSample ? (
                    <EyeOff className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                  {showSample ? 'Ẩn Bài mẫu gợi ý' : 'Xem Bài mẫu chuẩn C1 / Đáp án gợi ý LMS'}
                </span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  {displayedSampleWords} words
                </span>
              </button>

              <AnimatePresence initial={false}>
                {showSample && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-3.5 space-y-2.5 bg-white text-xs">
                      {activePrompt.secondarySample && (
                        <div className="flex flex-wrap gap-1.5 pb-1">
                          <button
                            type="button"
                            onClick={() => setUseSecondarySample(false)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                              !useSecondarySample
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            Đáp án gốc LMS ({activePrompt.sampleWordCount}w)
                          </button>
                          <button
                            type="button"
                            onClick={() => setUseSecondarySample(true)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                              useSecondarySample
                                ? 'bg-amber-500 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {activePrompt.secondarySample.label}
                          </button>
                        </div>
                      )}

                      {activePrompt.sampleTitle && !useSecondarySample && (
                        <p className="font-bold text-slate-800 text-center">{activePrompt.sampleTitle}</p>
                      )}

                      <div className="max-h-72 overflow-y-auto pr-1 space-y-2.5 text-slate-700 leading-relaxed whitespace-pre-line">
                        {displayedSampleText}
                      </div>

                      <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/70 p-2.5 space-y-1">
                        {activePrompt.sampleNotes.map((n, i) => (
                          <p key={i} className="text-[11px] text-emerald-900 leading-relaxed">
                            • {n}
                          </p>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* QUICK REFERENCE TABS (TIPS FOR ESSAY) */}
        <div className="rounded-2xl bg-white border border-emerald-200/80 shadow-sm overflow-hidden">
          <div className="px-4 pt-3.5 pb-2 bg-gradient-to-r from-emerald-50/80 to-amber-50/50 border-b border-emerald-100">
            <div className="flex items-center gap-2 mb-2.5">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-800">Cẩm nang Nâng cấp C1 (Quick Tips)</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'b2c1', label: 'B2 vs C1' },
                  { id: 'paraphrase', label: 'Paraphrasing' },
                  { id: 'hedging', label: 'Hedging Bank' },
                  { id: 'structure', label: 'Cấu trúc & Mẫu' },
                ] as { id: TipsTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTipsTab(t.id)}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    activeTipsTab === t.id
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-emerald-50 border border-emerald-200/70'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 max-h-[520px] overflow-y-auto space-y-3 text-xs">
            {/* TAB A: B2 VS C1 COMPARISON TABLE */}
            {activeTipsTab === 'b2c1' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
                  <p className="font-bold text-slate-800">
                    Đề đối chiếu: “{B2_C1_LEVEL_OVERVIEW.topicPrompt}”
                  </p>
                  <p className="text-[11px] text-slate-600">• {B2_C1_LEVEL_OVERVIEW.b2Summary}</p>
                  <p className="text-[11px] text-emerald-800 font-medium">
                    • {B2_C1_LEVEL_OVERVIEW.c1Summary}
                  </p>
                </div>

                {B2_VS_C1_COMPARISON.map((row, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 overflow-hidden bg-white"
                  >
                    <div className="bg-slate-100/80 px-3 py-1.5 font-bold text-slate-800 border-b border-slate-200">
                      {row.section}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                      <div className="p-2.5 space-y-1">
                        <span className="inline-block rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                          B2 (~IELTS 5.5–6.5)
                        </span>
                        <p className="text-slate-600 leading-relaxed">{row.b2Text}</p>
                      </div>
                      <div className="p-2.5 space-y-1 bg-emerald-50/30">
                        <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          C1 (~IELTS 7.0–8.0)
                        </span>
                        <p className="text-slate-800 leading-relaxed">
                          {highlightPhrases(row.c1Text, row.c1Highlights)}
                        </p>
                      </div>
                    </div>
                    <div className="bg-amber-50/60 px-3 py-2 text-[11px] text-amber-950 border-t border-amber-100">
                      <strong>Điểm khác biệt:</strong> {row.differencesVi}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB B: TYPES OF PARAPHRASING */}
            {activeTipsTab === 'paraphrase' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-amber-50/70 border border-amber-200 p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-amber-800">
                    Câu gốc (Original Sentence – Unit 5 Agentic AI):
                  </span>
                  <p className="mt-1 font-medium text-slate-800 leading-relaxed">
                    “{PARAPHRASE_TYPES_GUIDE.originalSentence}”
                  </p>
                </div>

                {PARAPHRASE_TYPES_GUIDE.types.map((t) => (
                  <div key={t.id} className="rounded-xl border border-slate-200 p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-emerald-800">{t.typeEn}</span>
                      <span className="text-[11px] font-medium text-slate-500">{t.typeVi}</span>
                    </div>
                    <p className="text-slate-800 leading-relaxed">
                      “{highlightPhrases(t.paraphrased, t.changedHighlights)}”
                    </p>
                    <p className="text-[11px] text-slate-500">💡 {t.tipVi}</p>
                  </div>
                ))}

                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 space-y-2">
                  <p className="font-bold text-emerald-900">Công thức Paraphrase 4 bước chuẩn CTD2:</p>
                  {PARAPHRASE_TYPES_GUIDE.fourSteps.map((s, i) => (
                    <div key={i} className="text-[11px] leading-relaxed">
                      <strong className="text-emerald-800">{s.step}:</strong>{' '}
                      <span className="text-slate-700">{s.detailVi}</span>{' '}
                      <span className="italic text-slate-500">({s.example})</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-emerald-200/80">
                    <span className="text-[10px] font-bold uppercase text-emerald-800">
                      Bản kết hợp hoàn chỉnh (Final C1 Combined):
                    </span>
                    <p className="mt-0.5 font-semibold text-slate-800 leading-relaxed">
                      “{PARAPHRASE_TYPES_GUIDE.finalCombined}”
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TAB C: HEDGING LANGUAGE BANK */}
            {activeTipsTab === 'hedging' && (
              <div className="space-y-3">
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Chạm vào bất kỳ mẫu <strong>Hedging</strong> nào để chèn nhanh vào vị trí con trỏ trong bài luận:
                </p>
                {HEDGING_LANGUAGE_BANK.map((cat) => (
                  <div key={cat.id} className="rounded-xl border border-slate-200 p-3 space-y-2">
                    <div>
                      <p className="font-bold text-slate-800">
                        {cat.titleEn} • <span className="text-emerald-700">{cat.titleVi}</span>
                      </p>
                      <p className="text-[11px] text-slate-500">{cat.usageVi}</p>
                    </div>
                    <div className="space-y-1.5">
                      {cat.phrases.map((p, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg bg-slate-50 border border-slate-200/80 p-2 flex flex-col gap-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                insertSnippetAtCursor(p.text.replace(/\.\.\./g, '').trim())
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-amber-100/80 hover:bg-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-900 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              {p.text}
                            </button>
                          </div>
                          <p className="text-[11px] text-slate-600 italic">VD: “{p.example}”</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB D: ARGUMENTATIVE ESSAY STRUCTURE & TEMPLATES */}
            {activeTipsTab === 'structure' && (
              <div className="space-y-3">
                <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 space-y-2">
                  <p className="font-bold text-emerald-900">
                    Công thức Thân bài PEEL (Kahoot & Rubric CTD2):
                  </p>
                  {ESSAY_STRUCTURE_GUIDE.peelSteps.map((step) => (
                    <div key={step.letter} className="flex gap-2 items-start">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-600 text-[11px] font-black text-white">
                        {step.letter}
                      </span>
                      <div className="text-[11px] leading-relaxed">
                        <strong className="text-slate-800">{step.name}:</strong>{' '}
                        <span className="text-slate-600">{step.meaningVi}</span>
                        <p className="italic text-emerald-800">“{step.example}”</p>
                      </div>
                    </div>
                  ))}
                </div>

                {[
                  {
                    title: 'Khung Mở bài (Introduction Templates)',
                    items: ESSAY_STRUCTURE_GUIDE.introTemplates,
                  },
                  {
                    title: 'Khung Phản đề & Bác bỏ (Counterargument & Refutation – 7đ LMS!)',
                    items: ESSAY_STRUCTURE_GUIDE.counterTemplates,
                  },
                  {
                    title: 'Cụm Dẫn chứng Học thuật (Academic Evidence Phrases)',
                    items: ESSAY_STRUCTURE_GUIDE.evidencePhrases,
                  },
                  {
                    title: 'Khung Kết bài (Conclusion Templates)',
                    items: ESSAY_STRUCTURE_GUIDE.conclusionTemplates,
                  },
                ].map((group, gIdx) => (
                  <div key={gIdx} className="rounded-xl border border-slate-200 p-3 space-y-1.5">
                    <p className="font-bold text-slate-800">{group.title}</p>
                    {group.items.map((tpl, idx) => (
                      <div
                        key={idx}
                        className="group flex items-start justify-between gap-2 rounded-lg bg-slate-50 hover:bg-amber-50/60 p-2 border border-slate-200/70 transition-colors"
                      >
                        <p className="text-[11px] text-slate-700 leading-relaxed">{tpl}</p>
                        <button
                          type="button"
                          onClick={() => insertSnippetAtCursor(tpl)}
                          className="shrink-0 rounded-md bg-white border border-amber-300 px-2 py-0.5 text-[10px] font-bold text-amber-800 hover:bg-amber-500 hover:text-white transition-colors cursor-pointer"
                        >
                          + Chèn
                        </button>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          RIGHT COLUMN: CLEAN ESSAY EDITOR + LIVE ANALYTICS + AI TUTOR + RUBRIC
         ===================================================================== */}
      <div className="lg:col-span-7 space-y-5">
        {/* EDITOR CARD */}
        <div className="rounded-2xl bg-white border border-amber-200/90 shadow-sm overflow-hidden">
          {/* Top Toolbar: Timer + Utility Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-gradient-to-r from-amber-50/80 via-white to-emerald-50/60 border-b border-amber-100">
            {/* Timer Widget */}
            <div className="flex items-center gap-1.5 rounded-xl bg-white border border-amber-200 px-2.5 py-1.5 shadow-2xs">
              <Clock
                className={`w-4 h-4 ${
                  timerRunning ? 'text-amber-600 animate-pulse' : 'text-slate-500'
                }`}
              />
              <span
                className={`font-mono text-sm font-bold ${
                  timerMode === 'countdown' && timerSeconds <= 300
                    ? 'text-rose-600'
                    : 'text-slate-800'
                }`}
              >
                {formatSeconds(timerSeconds)}
              </span>

              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="rounded-lg bg-amber-500 hover:bg-amber-600 p-1 text-white transition-colors cursor-pointer"
                title={timerRunning ? 'Tạm dừng' : 'Bắt đầu tính giờ'}
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={handleResetTimer}
                className="rounded-lg bg-slate-100 hover:bg-slate-200 p-1 text-slate-600 transition-colors cursor-pointer"
                title="Đặt lại đồng hồ"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <div className="ml-1 flex rounded-lg bg-slate-100 p-0.5 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => handleSwitchTimerMode('countdown')}
                  className={`rounded-md px-1.5 py-0.5 transition-colors cursor-pointer ${
                    timerMode === 'countdown'
                      ? 'bg-white text-amber-800 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  40p
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchTimerMode('stopwatch')}
                  className={`rounded-md px-1.5 py-0.5 transition-colors cursor-pointer ${
                    timerMode === 'stopwatch'
                      ? 'bg-white text-emerald-800 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  Đếm tiến
                </button>
              </div>
            </div>

            {/* Utility buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleInsertSkeleton}
                className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1.5 text-xs font-semibold text-amber-900 transition-colors cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5 text-amber-600" />
                Khung dàn ý
              </button>

              <button
                type="button"
                onClick={handleCopyEssay}
                disabled={!currentDraft.trim()}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-50 hover:bg-slate-100 disabled:opacity-40 border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                {copiedFlag ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Đã chép
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Sao chép
                  </>
                )}
              </button>

              {currentDraft.trim() && (
                <button
                  type="button"
                  onClick={() => updateDraft('')}
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
                  title="Xóa bản nháp của đề này"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Essay Textarea */}
          <div className="p-4">
            <textarea
              ref={editorRef}
              value={currentDraft}
              onChange={(e) => updateDraft(e.target.value)}
              rows={13}
              placeholder={`Viết bài cho đề "${activePrompt.title}" (${activePrompt.minWords}–${activePrompt.maxWords} từ)...\n\nMẹo C1: Mở bài nêu rõ Thesis → Thân bài theo PEEL → Có đoạn Counterargument & Refutation → Dùng Hedging (may, tend to, arguably) & không dùng viết tắt (don't, can't).`}
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/40 focus:bg-white p-4 text-sm text-slate-800 leading-relaxed placeholder:text-slate-400 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-200/70 transition-all"
            />

            {/* Live Analytics Strip */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                {/* Word count badge */}
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold border ${
                    metrics.wordState === 'optimal'
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : metrics.wordState === 'over'
                      ? 'bg-rose-50 text-rose-800 border-rose-300'
                      : metrics.wordState === 'under'
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {metrics.words} / {activePrompt.minWords}–{activePrompt.maxWords} từ
                  {metrics.wordState === 'optimal' && ' ✓ Chuẩn'}
                  {metrics.wordState === 'over' && ' (Hơi dài)'}
                </span>

                {/* Paragraph count */}
                <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  {metrics.paragraphs} đoạn
                </span>

                {/* Hedging count */}
                <span
                  title={
                    metrics.hedgings.length
                      ? `Đã dùng: ${metrics.hedgings.join(', ')}`
                      : 'Chưa phát hiện cụm Hedging (may, might, could, tend to, arguably...)'
                  }
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                    metrics.hedgings.length >= 2
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-amber-50/70 text-amber-800 border-amber-200'
                  }`}
                >
                  Hedging: {metrics.hedgings.length}
                </span>

                {/* Academic connectors count */}
                <span
                  title={
                    metrics.connectors.length
                      ? `Từ nối đã dùng: ${metrics.connectors.join(', ')}`
                      : 'Hãy thêm từ nối học thuật (However, Furthermore, Consequently, Admittedly...)'
                  }
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold border ${
                    metrics.connectors.length >= 3
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  Từ nối C1: {metrics.connectors.length}
                </span>
              </div>

              <span className="text-[11px] font-medium text-emerald-700">
                ● Đã lưu tự động
              </span>
            </div>

            {/* Detected Hedging & Connectors chips or Informal Warnings */}
            {(metrics.hedgings.length > 0 ||
              metrics.connectors.length > 0 ||
              metrics.warnings.length > 0) && (
              <div className="mt-2.5 space-y-1.5">
                {(metrics.hedgings.length > 0 || metrics.connectors.length > 0) && (
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {metrics.hedgings.length > 0 && (
                      <span className="mr-3">
                        <strong className="text-emerald-700">Hedging phát hiện:</strong>{' '}
                        {metrics.hedgings.join(', ')}
                      </span>
                    )}
                    {metrics.connectors.length > 0 && (
                      <span>
                        <strong className="text-amber-700">Từ nối phát hiện:</strong>{' '}
                        {metrics.connectors.join(', ')}
                      </span>
                    )}
                  </p>
                )}

                {metrics.warnings.map((w, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-1.5 text-[11px] text-amber-900"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Lưu ý C1 ({w.label}):</strong> {w.tip}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Primary CTA Row: AI Tutor Rubric Grading + Complete Studio Milestone */}
            <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={handleAskAiGrade}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-amber-500/20 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Nhờ AI Tutor chấm theo Rubric (30đ)
              </button>

              <button
                type="button"
                onClick={handleMarkStudioComplete}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {completedNodes.includes('write-studio')
                  ? hasClaimedXp(`writing:studio:complete:${activePrompt.id}`)
                    ? 'Lưu kết quả (Ôn lại • +0 XP)'
                    : 'Lưu kết quả (+25 XP)'
                  : 'Hoàn thành Studio (+80 XP)'}
              </button>
            </div>
          </div>
        </div>

        {/* =====================================================================
            OFFICIAL CTD2 SELF-ASSESSMENT RUBRIC & 21-ITEM CHECKLIST (30 POINTS)
           ===================================================================== */}
        <div className="rounded-2xl bg-white border border-emerald-200/90 shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 bg-gradient-to-r from-emerald-50 via-white to-amber-50/60 border-b border-emerald-100">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                <ClipboardCheck className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Rubric Tự Đánh Giá Chính Thức UEH CTD2
                </h3>
                <p className="text-[11px] text-slate-500">
                  Trích nguyên bản Rubric_for_Writing_CTD2.docx • Thang điểm 30
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="rounded-xl bg-amber-100/90 border border-amber-300 px-3 py-1 text-right">
                <span className="text-[10px] font-bold uppercase text-amber-800 block">
                  Điểm tự chấm
                </span>
                <span className="text-sm font-black text-amber-950">
                  {totalRubricScore} / 30đ
                </span>
              </div>
            </div>
          </div>

          {/* Sub-tabs: 5 Rubric Criteria vs 21 Student Checklist Items */}
          <div className="flex border-b border-slate-200 bg-slate-50/70 px-4 pt-2 gap-2">
            <button
              type="button"
              onClick={() => setRubricSubTab('bands')}
              className={`rounded-t-xl px-3.5 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                rubricSubTab === 'bands'
                  ? 'border-amber-500 bg-white text-amber-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Phần 1: Chấm điểm 5 Tiêu chí ({totalRubricScore}/30đ)
            </button>
            <button
              type="button"
              onClick={() => setRubricSubTab('checklist')}
              className={`rounded-t-xl px-3.5 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                rubricSubTab === 'checklist'
                  ? 'border-emerald-600 bg-white text-emerald-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Phần 2 & 3: Student Checklist ({checkedCount}/{totalChecklistCount})
            </button>
          </div>

          <div className="p-4 space-y-4">
            {rubricSubTab === 'bands' ? (
              <>
                {WRITING_RUBRIC_CRITERIA.map((criterion) => {
                  const selectedScore = currentRubric.scores[criterion.id] ?? 0;
                  return (
                    <div
                      key={criterion.id}
                      className="rounded-xl border border-slate-200 p-3.5 space-y-2.5 bg-slate-50/30"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-bold text-slate-800">
                            {criterion.titleVi}
                          </h4>
                          <p className="text-[11px] text-slate-500">{criterion.titleEn}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: criterion.maxPoints + 1 }, (_, pt) => pt).map(
                            (pt) => (
                              <button
                                key={pt}
                                type="button"
                                onClick={() => setCriterionScore(criterion.id, pt)}
                                className={`h-6 w-6 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                                  selectedScore === pt
                                    ? 'bg-amber-500 text-white shadow-xs scale-105'
                                    : 'bg-white border border-slate-200 text-slate-600 hover:border-amber-300'
                                }`}
                              >
                                {pt}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {criterion.bands.map((band) => {
                          const isBandActive =
                            selectedScore >= band.minScore && selectedScore <= band.maxScore;
                          return (
                            <button
                              key={band.label}
                              type="button"
                              onClick={() => setCriterionScore(criterion.id, band.defaultScore)}
                              className={`text-left rounded-xl p-2.5 border transition-all cursor-pointer ${
                                isBandActive
                                  ? 'bg-amber-50/90 border-amber-400 ring-1 ring-amber-300'
                                  : 'bg-white border-slate-200/80 hover:border-amber-200'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span
                                  className={`text-xs font-bold ${
                                    isBandActive ? 'text-amber-900' : 'text-slate-700'
                                  }`}
                                >
                                  {band.label}
                                </span>
                                <span
                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                    isBandActive
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {band.rangeLabel}đ
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600 leading-relaxed">
                                {band.description}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-emerald-50 to-amber-50 border border-emerald-200 p-3.5">
                  <div className="flex items-center gap-2.5">
                    <Award className="w-6 h-6 text-amber-600 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">
                        Tổng điểm Tự đánh giá: {totalRubricScore} / 30 điểm (
                        {Math.round((totalRubricScore / 30) * 100)}%)
                      </p>
                      <p className="text-[11px] text-slate-600">
                        {totalRubricScore >= 25
                          ? 'Mức Xuất sắc (Chuẩn C1 / A+ KTHP) — Đủ lập luận sâu, ví dụ mạnh & phản biện sắc bén!'
                          : totalRubricScore >= 20
                          ? 'Mức Tốt (B2+ / C1-) — Hãy rà lại từ vựng học thuật và độ sâu phần Refutation để bứt phá 25+.'
                          : 'Hãy bổ sung đủ 4–5 đoạn, thêm ví dụ thực tế và đoạn Counterargument + Refutation nhé!'}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                {WRITING_STUDENT_CHECKLIST.map((group) => (
                  <div
                    key={group.criterionId}
                    className="rounded-xl border border-slate-200 overflow-hidden"
                  >
                    <div className="bg-slate-50 px-3.5 py-2 border-b border-slate-200 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">{group.titleEn}</span>
                      <span className="text-[11px] font-semibold text-emerald-700">
                        {group.points} pts
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {group.items.map((item) => {
                        const checked = Boolean(currentRubric.checks[item.id]);
                        return (
                          <label
                            key={item.id}
                            onClick={() => toggleChecklist(item.id)}
                            className={`flex items-start gap-2.5 px-3.5 py-2.5 cursor-pointer transition-colors ${
                              checked ? 'bg-emerald-50/50' : 'hover:bg-slate-50'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                checked
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'bg-white border-slate-300'
                              }`}
                            >
                              {checked && <Check className="w-3 h-3" />}
                            </span>
                            <div className="text-xs leading-relaxed">
                              <p
                                className={`font-semibold ${
                                  checked ? 'text-emerald-950' : 'text-slate-800'
                                }`}
                              >
                                {item.questionEn}
                              </p>
                              <p className="text-[11px] text-slate-500">{item.hintVi}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Part 3: Final Step Self-Reflection */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 space-y-3">
                  <p className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                    Phần 3: Final Step – Self-Reflection
                  </p>
                  {SELF_REFLECTION_PROMPTS.map((rp) => (
                    <div key={rp.id} className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-800">
                        {rp.questionEn}
                      </label>
                      <input
                        type="text"
                        value={currentRubric.reflections[rp.id] ?? ''}
                        onChange={(e) => setReflectionText(rp.id, e.target.value)}
                        placeholder={rp.placeholderVi}
                        className="w-full rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
