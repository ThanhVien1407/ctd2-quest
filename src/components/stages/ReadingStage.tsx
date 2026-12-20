import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  FileCheck2,
  Sparkles,
  SplitSquareHorizontal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  isBlankAnswerCorrect,
  READING_MODE_META,
  READING_PASSAGES,
  resolveReadingPassageId,
  type ReadingModeId,
  type ReadingPassage,
  type TfngValue,
} from '../../data/readingData';
import type { MascotMood, StageProps, XpClaimItem } from '../../types/app';
import { PassageReaderPane, type EvidenceTarget } from './reading/PassageReaderPane';
import {
  createEmptyAttemptState,
  QuestionsWorkspacePane,
  type PassageAttemptState,
} from './reading/QuestionsWorkspacePane';

const ATTEMPTS_STORAGE_KEY = 'ctd2_reading_attempts_v1';
const CORE_READING_NODE_IDS = ['read-u1', 'read-u3', 'read-u5', 'read-lean'];
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function loadStoredAttempts(): Record<string, PassageAttemptState> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, PassageAttemptState>)
      : {};
  } catch {
    return {};
  }
}

export function ReadingStage({ initialNodeId, onBackToRoadmap, onMascotMood }: StageProps) {
  const {
    completedNodes,
    savedWords,
    claimXpItems,
    completeNode,
    saveWord,
    recordMistake,
    setMascot,
    openAiTutorWithPrompt,
  } = useApp();

  const [selectedPassageId, setSelectedPassageId] = useState<string>(() =>
    resolveReadingPassageId(initialNodeId)
  );
  const [activeMode, setActiveMode] = useState<ReadingModeId>(() =>
    initialNodeId === 'read-lean' ? 'summary' : 'mcq'
  );
  const [attemptsByPassage, setAttemptsByPassage] = useState<Record<string, PassageAttemptState>>(
    () => loadStoredAttempts()
  );
  const [activeEvidence, setActiveEvidence] = useState<EvidenceTarget | null>(null);
  const [mobilePane, setMobilePane] = useState<'reader' | 'questions'>('reader');

  useEffect(() => {
    if (!initialNodeId) return;
    const resolved = resolveReadingPassageId(initialNodeId);
    setSelectedPassageId(resolved);
    setActiveMode(initialNodeId === 'read-lean' ? 'summary' : 'mcq');
    setActiveEvidence(null);
  }, [initialNodeId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(attemptsByPassage));
    } catch {
      // Ignore storage quota errors
    }
  }, [attemptsByPassage]);

  const activePassage: ReadingPassage = useMemo(() => {
    return (
      READING_PASSAGES.find((p) => p.id === selectedPassageId) || READING_PASSAGES[0]
    );
  }, [selectedPassageId]);

  const currentAttempt: PassageAttemptState = useMemo(() => {
    return attemptsByPassage[activePassage.id] || createEmptyAttemptState();
  }, [activePassage.id, attemptsByPassage]);

  const completedCoreCount = useMemo(
    () => CORE_READING_NODE_IDS.filter((id) => completedNodes.includes(id)).length,
    [completedNodes]
  );

  const notifyMascot = useCallback(
    (mood: MascotMood, message: string) => {
      setMascot(mood, message);
      onMascotMood?.(mood, message);
    },
    [onMascotMood, setMascot]
  );

  const handleSelectPassage = (passage: ReadingPassage) => {
    setSelectedPassageId(passage.id);
    setActiveEvidence(null);
    if (passage.id === 'read-lean') {
      setActiveMode('summary');
    } else {
      setActiveMode('mcq');
    }
  };

  const updateCurrentAttempt = useCallback(
    (updater: (prev: PassageAttemptState) => PassageAttemptState) => {
      setAttemptsByPassage((prev) => {
        const existing = prev[activePassage.id] || createEmptyAttemptState();
        return {
          ...prev,
          [activePassage.id]: updater(existing),
        };
      });
    },
    [activePassage.id]
  );

  const handleSelectMcq = useCallback(
    (questionId: string, optionIndex: number) => {
      updateCurrentAttempt((prev) => ({
        ...prev,
        mcqAnswers: { ...prev.mcqAnswers, [questionId]: optionIndex },
      }));
    },
    [updateCurrentAttempt]
  );

  const handleChangeBlank = useCallback(
    (blankId: string, value: string) => {
      updateCurrentAttempt((prev) => ({
        ...prev,
        summaryAnswers: { ...prev.summaryAnswers, [blankId]: value },
      }));
    },
    [updateCurrentAttempt]
  );

  const handleSelectTfng = useCallback(
    (questionId: string, value: TfngValue) => {
      updateCurrentAttempt((prev) => ({
        ...prev,
        tfngAnswers: { ...prev.tfngAnswers, [questionId]: value },
      }));
    },
    [updateCurrentAttempt]
  );

  const handleSelectVocab = useCallback(
    (questionId: string, optionIndex: number) => {
      updateCurrentAttempt((prev) => ({
        ...prev,
        vocabAnswers: { ...prev.vocabAnswers, [questionId]: optionIndex },
      }));
    },
    [updateCurrentAttempt]
  );

  const handleLocateEvidence = useCallback(
    (paragraphRef: string, quote?: string, label?: string) => {
      setActiveEvidence({
        paragraphRef,
        quote,
        label,
        nonce: Date.now(),
      });
      setMobilePane('reader');
    },
    []
  );

  const handleResetMode = useCallback(
    (mode: ReadingModeId) => {
      updateCurrentAttempt((prev) => {
        const nextSubmitted = { ...prev.submittedModes };
        delete nextSubmitted[mode];
        if (mode === 'mcq') {
          return { ...prev, mcqAnswers: {}, submittedModes: nextSubmitted };
        }
        if (mode === 'summary') {
          return { ...prev, summaryAnswers: {}, submittedModes: nextSubmitted };
        }
        if (mode === 'tfng') {
          return { ...prev, tfngAnswers: {}, submittedModes: nextSubmitted };
        }
        return { ...prev, vocabAnswers: {}, submittedModes: nextSubmitted };
      });
      setActiveEvidence(null);
    },
    [updateCurrentAttempt]
  );

  const handleSubmitMode = useCallback(
    (mode: ReadingModeId) => {
      let correct = 0;
      let total = 0;
      const claimItems: XpClaimItem[] = [];

      if (mode === 'mcq') {
        total = activePassage.mcqQuestions.length;
        for (const q of activePassage.mcqQuestions) {
          const picked = currentAttempt.mcqAnswers[q.id];
          if (picked === q.correctIndex) {
            correct += 1;
            claimItems.push({
              xpKey: `reading:${activePassage.unit}:${activePassage.id}:mcq:${q.id}`,
              amount: 5,
            });
          } else {
            recordMistake({
              stage: 'reading',
              unit: activePassage.unit,
              questionType: 'Reading MCQ',
              prompt: `[${activePassage.title}] ${q.prompt}`,
              options: q.options.map((o, idx) => `${OPTION_LETTERS[idx]}. ${o}`),
              userAnswer:
                picked !== undefined
                  ? `${OPTION_LETTERS[picked]}. ${q.options[picked]}`
                  : 'Chưa chọn',
              correctAnswer: `${OPTION_LETTERS[q.correctIndex]}. ${q.options[q.correctIndex]}`,
              explanation: `Đoạn [${q.paragraphRef}]: "${q.evidenceQuote}" — ${q.explanationVi}`,
            });
          }
        }
      } else if (mode === 'summary') {
        total = activePassage.summaryTask.blanks.length;
        for (const b of activePassage.summaryTask.blanks) {
          const userVal = (currentAttempt.summaryAnswers[b.blankId] || '').trim();
          if (isBlankAnswerCorrect(userVal, b)) {
            correct += 1;
            claimItems.push({
              xpKey: `reading:${activePassage.unit}:${activePassage.id}:summary:${b.blankId}`,
              amount: 5,
            });
          } else {
            recordMistake({
              stage: 'reading',
              unit: activePassage.unit,
              questionType: 'Reading Summary/Table Completion',
              prompt: `[${activePassage.summaryTask.title}] Chỗ trống (${b.blankId}) — Đoạn [${b.paragraphRef}]`,
              userAnswer: userVal || 'Chưa điền',
              correctAnswer: b.displayAnswer,
              explanation: `Dẫn chứng [${b.paragraphRef}]: "${b.evidenceQuote}" — ${b.explanationVi}`,
            });
          }
        }
      } else if (mode === 'tfng') {
        total = activePassage.tfngQuestions.length;
        for (const q of activePassage.tfngQuestions) {
          const picked = currentAttempt.tfngAnswers[q.id];
          if (picked === q.answer) {
            correct += 1;
            claimItems.push({
              xpKey: `reading:${activePassage.unit}:${activePassage.id}:tfng:${q.id}`,
              amount: 5,
            });
          } else {
            recordMistake({
              stage: 'reading',
              unit: activePassage.unit,
              questionType: 'Reading True/False/Not Given',
              prompt: `[${activePassage.title}] ${q.statement}`,
              options: ['TRUE', 'FALSE', 'NOT GIVEN'],
              userAnswer: picked || 'Chưa chọn',
              correctAnswer: q.answer,
              explanation: `Đoạn [${q.paragraphRef}]: "${q.evidenceQuote}" — ${q.explanationVi}`,
            });
          }
        }
      } else if (mode === 'vocab') {
        total = activePassage.vocabQuestions.length;
        for (const q of activePassage.vocabQuestions) {
          const picked = currentAttempt.vocabAnswers[q.id];
          if (picked === q.correctIndex) {
            correct += 1;
            claimItems.push({
              xpKey: `reading:${activePassage.unit}:${activePassage.id}:vocab:${q.id}`,
              amount: 5,
            });
          } else {
            recordMistake({
              stage: 'reading',
              unit: activePassage.unit,
              questionType: 'Reading Synonym & Vocab-in-Context',
              prompt: `[${activePassage.title}] ${q.prompt} ("${q.contextExcerpt}")`,
              options: q.options.map((o, idx) => `${OPTION_LETTERS[idx]}. ${o}`),
              userAnswer:
                picked !== undefined
                  ? `${OPTION_LETTERS[picked]}. ${q.options[picked]}`
                  : 'Chưa chọn',
              correctAnswer: `${OPTION_LETTERS[q.correctIndex]}. ${q.options[q.correctIndex]}`,
              explanation: `${q.targetWord} (${q.meaningVi}) — ${q.explanationVi}`,
            });
          }
        }
      }

      const ratio = total > 0 ? correct / total : 0;
      const modeName = READING_MODE_META[mode].shortLabel;
      const earnedXp = claimXpItems(claimItems, `${modeName} (${correct}/${total})`, {
        silentDuplicate: true,
      });

      updateCurrentAttempt((prev) => ({
        ...prev,
        submittedModes: {
          ...prev.submittedModes,
          [mode]: { correct, total, xpEarned: earnedXp },
        },
      }));

      const xpTag = earnedXp > 0 ? `+${earnedXp} XP` : 'Ôn lại • +0 XP';

      if (
        activePassage.isCoreRoadmapNode &&
        !completedNodes.includes(activePassage.nodeId) &&
        ratio >= 0.5
      ) {
        completeNode(activePassage.nodeId, activePassage.xpReward);
        onMascotMood?.(
          'celebrate',
          `Đạt ${correct}/${total} (${modeName}) • Mở khóa sao vàng ${activePassage.code}!`
        );
      } else if (ratio >= 0.8) {
        notifyMascot(
          'celebrate',
          `Xuất sắc! ${correct}/${total} câu đúng ở ${modeName} (${xpTag})!`
        );
      } else if (correct > 0) {
        notifyMascot(
          ratio >= 0.5 ? 'cheer' : 'encourage',
          `Đúng ${correct}/${total} câu (${xpTag})! Nhấn "Đoạn [A-F]" để soi dẫn chứng những câu sai nhé!`
        );
      } else {
        notifyMascot(
          'encourage',
          'Chưa trúng câu nào rồi — xem kỹ dẫn chứng từng đoạn và thử sức lại nhé!'
        );
      }
    },
    [
      activePassage,
      claimXpItems,
      completeNode,
      completedNodes,
      currentAttempt,
      notifyMascot,
      onMascotMood,
      recordMistake,
      updateCurrentAttempt,
    ]
  );

  const corePassages = useMemo(
    () => READING_PASSAGES.filter((p) => p.isCoreRoadmapNode),
    []
  );
  const bonusPassages = useMemo(
    () => READING_PASSAGES.filter((p) => !p.isCoreRoadmapNode),
    []
  );

  return (
    <div className="max-w-[1440px] w-[96%] mx-auto py-1.5 space-y-1.5 pb-2 lg:pb-1.5">
      {/* Compact Single-Bar Stage Header & Passage Switcher */}
      <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-emerald-200 shadow-2xs px-3 py-1.5 flex items-center gap-2">
        <button
          type="button"
          onClick={onBackToRoadmap}
          className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 text-xs font-extrabold text-emerald-800 transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Lộ trình</span>
        </button>

        <div className="hidden xl:flex items-center gap-1.5 shrink-0 pr-1 border-r border-slate-200">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <SplitSquareHorizontal className="w-3.5 h-3.5" />
          </span>
          <h1 className="text-xs font-extrabold text-slate-900 whitespace-nowrap">
            Chặng 3: Reading
          </h1>
        </div>

        {/* Inline Scrollable Passage Selector Pills: Core KTHP + Bonus LMS */}
        <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto py-0.5">
          {corePassages.map((p) => {
            const isSelected = p.id === activePassage.id;
            const isDone = completedNodes.includes(p.nodeId);
            const pAttempt = attemptsByPassage[p.id];
            const doneModesCount = pAttempt ? Object.keys(pAttempt.submittedModes).length : 0;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPassage(p)}
                title={`${p.code}: ${p.title}`}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-extrabold border shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                    : isDone
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:border-emerald-500'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                }`}
              >
                {isDone ? (
                  <CheckCircle2
                    className={`w-3 h-3 ${isSelected ? 'text-emerald-200' : 'text-emerald-600'}`}
                  />
                ) : (
                  <BookOpen
                    className={`w-3 h-3 ${isSelected ? 'text-emerald-100' : 'text-emerald-600'}`}
                  />
                )}
                <span>{p.code}</span>
                <span className="hidden md:inline max-w-[125px] truncate font-bold opacity-95">
                  • {p.title}
                </span>
                {doneModesCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 text-[10px] ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-emerald-200/80 text-emerald-900'
                    }`}
                  >
                    {doneModesCount}/4
                  </span>
                )}
              </button>
            );
          })}

          <span className="h-4 w-px bg-slate-200 mx-0.5 shrink-0" />

          {bonusPassages.map((p) => {
            const isSelected = p.id === activePassage.id;
            const pAttempt = attemptsByPassage[p.id];
            const doneModesCount = pAttempt ? Object.keys(pAttempt.submittedModes).length : 0;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPassage(p)}
                title={`${p.code}: ${p.title}`}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold border shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-teal-300 hover:bg-teal-50/40'
                }`}
              >
                <FileCheck2
                  className={`w-3 h-3 ${isSelected ? 'text-teal-100' : 'text-teal-600'}`}
                />
                <span className="font-extrabold">{p.code}</span>
                <span className="hidden md:inline max-w-[110px] truncate">• {p.title}</span>
                {doneModesCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 text-[10px] font-extrabold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-teal-100 text-teal-800'
                    }`}
                  >
                    {doneModesCount}/4
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div
            title="Số mốc đọc hiểu trọng tâm KTHP đã hoàn thành"
            className="inline-flex items-center gap-1 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] px-2.5 py-1 text-[11px] font-extrabold text-orange-800"
          >
            <Award className="w-3.5 h-3.5 text-[#FB923C]" />
            <span>{completedCoreCount}/4</span>
            <span className="hidden sm:inline">KTHP</span>
          </div>

          <button
            type="button"
            onClick={() =>
              openAiTutorWithPrompt(
                `Tóm tắt các ý chính và từ vựng C1 quan trọng nhất của bài đọc "${activePassage.title}" (${activePassage.code}) để ôn thi KTHP CTD2.`,
                activePassage.paragraphs.map((p) => `[${p.id}] ${p.text}`).join('\n')
              )
            }
            className="inline-flex items-center gap-1 rounded-xl bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FDBA74] px-2.5 py-1 text-[11px] font-extrabold text-orange-800 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FB923C]" />
            <span className="hidden sm:inline">AI Tóm tắt</span>
          </button>
        </div>
      </div>

      {/* Mobile Pane Switcher (< lg screens) */}
      <div className="grid grid-cols-2 gap-1.5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane('reader')}
          className={`rounded-xl py-2 text-xs font-extrabold border transition-all cursor-pointer ${
            mobilePane === 'reader'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
              : 'bg-white text-slate-700 border-emerald-200'
          }`}
        >
          📖 Bài đọc ({activePassage.paragraphs.length} đoạn)
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('questions')}
          className={`rounded-xl py-2 text-xs font-extrabold border transition-all cursor-pointer ${
            mobilePane === 'questions'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
              : 'bg-white text-slate-700 border-emerald-200'
          }`}
        >
          ✍️ Câu hỏi (4 Chế độ)
        </button>
      </div>

      {/* Split-Screen Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        <div
          className={`lg:col-span-6 ${
            mobilePane === 'reader' ? 'block' : 'hidden lg:block'
          }`}
        >
          <PassageReaderPane
            passage={activePassage}
            activeEvidence={activeEvidence}
            onClearEvidence={() => setActiveEvidence(null)}
          />
        </div>

        <div
          className={`lg:col-span-6 ${
            mobilePane === 'questions' ? 'block' : 'hidden lg:block'
          }`}
        >
          <QuestionsWorkspacePane
            passage={activePassage}
            activeMode={activeMode}
            onChangeMode={setActiveMode}
            attempt={currentAttempt}
            onSelectMcq={handleSelectMcq}
            onChangeBlank={handleChangeBlank}
            onSelectTfng={handleSelectTfng}
            onSelectVocab={handleSelectVocab}
            onSubmitMode={handleSubmitMode}
            onResetMode={handleResetMode}
            onLocateEvidence={handleLocateEvidence}
            onAskAi={openAiTutorWithPrompt}
            savedWords={savedWords}
            onSaveWord={saveWord}
          />
        </div>
      </div>
    </div>
  );
}

export default ReadingStage;
