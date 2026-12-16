import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Ear,
  Gamepad2,
  Keyboard,
  Layers,
  ListFilter,
  Search,
  Sparkles,
  Star,
  Volume2,
  X,
} from 'lucide-react';
import type { StageProps } from '../../types/app';
import { useApp } from '../../context/AppContext';
import {
  VOCAB_CONTEXT_QUESTIONS,
  VOCAB_ITEMS,
  VOCAB_UNITS,
  type VocabItem,
} from '../../data/vocabData';
import { FlashcardMode } from './vocab/FlashcardMode';
import { TypingRecallMode } from './vocab/TypingRecallMode';
import { ListenChooseMode } from './vocab/ListenChooseMode';
import { MatchingGameMode } from './vocab/MatchingGameMode';
import { ContextQuizMode } from './vocab/ContextQuizMode';
import { MyWordbookPanel, type WordbookCombinedEntry } from './vocab/MyWordbookPanel';
import { speakEnglish } from './vocab/speechUtils';

type UnitFilter = 'all' | 'core' | 1 | 2 | 3 | 4 | 5 | 6;
type ActiveTab = 'flashcard' | 'typing' | 'listen' | 'matching' | 'quiz' | 'wordbook';

function parseInitialNode(initialNodeId?: string): {
  filter: UnitFilter;
  tab: ActiveTab;
} {
  if (!initialNodeId) return { filter: 'core', tab: 'flashcard' };
  if (initialNodeId === 'vocab-wordbook') return { filter: 'all', tab: 'wordbook' };
  const match = /^vocab-u([1-6])$/.exec(initialNodeId);
  if (match) {
    const unitNum = Number(match[1]) as 1 | 2 | 3 | 4 | 5 | 6;
    return { filter: unitNum, tab: 'flashcard' };
  }
  return { filter: 'core', tab: 'flashcard' };
}

export function VocabStage({ initialNodeId, onBackToRoadmap }: StageProps) {
  const { savedWords, mistakes, saveWord, removeSavedWord } = useApp();

  const initialConfig = parseInitialNode(initialNodeId);
  const [unitFilter, setUnitFilter] = useState<UnitFilter>(initialConfig.filter);
  const [activeTab, setActiveTab] = useState<ActiveTab>(initialConfig.tab);
  const [practicingWordbook, setPracticingWordbook] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDictionaryDrawer, setShowDictionaryDrawer] = useState(false);
  // Automatically condense top header in Flashcard mode for zero-scroll 100vh UX
  const [isCompactTop, setIsCompactTop] = useState<boolean>(initialConfig.tab === 'flashcard');

  useEffect(() => {
    const next = parseInitialNode(initialNodeId);
    setUnitFilter(next.filter);
    setActiveTab(next.tab);
    setPracticingWordbook(false);
    setIsCompactTop(next.tab === 'flashcard');
  }, [initialNodeId]);

  // Combine savedWords (from Smart Mouse Selection / Manual / Quiz Save) AND unresolved Vocab mistakes
  const wordbookEntries = useMemo<WordbookCombinedEntry[]>(() => {
    const result: WordbookCombinedEntry[] = [];
    const seen = new Set<string>();

    for (const sw of savedWords) {
      const key = sw.word.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);

      const bankMatch = VOCAB_ITEMS.find((v) => v.word.toLowerCase() === key);
      const item: VocabItem = bankMatch ?? {
        id: `saved-${sw.id}`,
        word: sw.word,
        pos: sw.pos || 'term',
        ipa: sw.ipa || '',
        meaningVi: sw.meaningVi,
        definitionEn: sw.meaningVi,
        exampleEn: sw.example || `Academic context: ${sw.word}.`,
        unit: sw.unit || 2,
        isCoreExamUnit: sw.unit ? [2, 4, 6].includes(sw.unit) : true,
        topic: 'Sổ từ cá nhân',
      };

      result.push({
        item,
        origin: sw.source || 'selection',
        savedId: sw.id,
      });
    }

    for (const mk of mistakes) {
      if (mk.resolved || mk.stage !== 'vocab') continue;
      const cleanAns = mk.correctAnswer.split('—')[0].trim();
      const key = cleanAns.toLowerCase();
      if (!key || seen.has(key)) continue;

      const bankMatch = VOCAB_ITEMS.find(
        (v) =>
          v.word.toLowerCase() === key ||
          mk.prompt.toLowerCase().includes(v.word.toLowerCase())
      );
      if (bankMatch && !seen.has(bankMatch.word.toLowerCase())) {
        seen.add(bankMatch.word.toLowerCase());
        result.push({
          item: bankMatch,
          origin: 'mistake',
          mistakeId: mk.id,
        });
      }
    }

    return result;
  }, [mistakes, savedWords]);

  const wordbookVocabItems = useMemo(
    () => wordbookEntries.map((e) => e.item),
    [wordbookEntries]
  );

  // Dictionary Quick Search results across ALL 324 items
  const dictionaryResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return VOCAB_ITEMS.filter(
      (it) =>
        it.word.toLowerCase().includes(q) ||
        it.meaningVi.toLowerCase().includes(q) ||
        it.definitionEn.toLowerCase().includes(q) ||
        (it.synonyms && it.synonyms.some((s) => s.toLowerCase().includes(q)))
    ).slice(0, 24);
  }, [searchQuery]);

  // Filtered deck for the 5 Practice Modes
  const filteredItems = useMemo(() => {
    if (practicingWordbook && wordbookVocabItems.length > 0) {
      return wordbookVocabItems;
    }
    return VOCAB_ITEMS.filter((it) => {
      if (unitFilter === 'core') return Boolean(it.isCoreExamUnit || [2, 4, 6].includes(it.unit));
      if (typeof unitFilter === 'number') return it.unit === unitFilter;
      return true;
    });
  }, [practicingWordbook, unitFilter, wordbookVocabItems]);

  // Filtered authentic LMS / Core U2-4-6 context questions
  const filteredQuestions = useMemo(() => {
    if (practicingWordbook && wordbookVocabItems.length > 0) {
      return [];
    }
    return VOCAB_CONTEXT_QUESTIONS.filter((q) => {
      if (unitFilter === 'core') return q.isCoreExamUnit;
      if (typeof unitFilter === 'number') return q.unit === unitFilter;
      return true;
    });
  }, [practicingWordbook, unitFilter, wordbookVocabItems.length]);

  const activeUnitNodeId = useMemo(() => {
    if (practicingWordbook) return 'vocab-wordbook';
    if (typeof unitFilter === 'number') return `vocab-u${unitFilter}`;
    return undefined;
  }, [practicingWordbook, unitFilter]);

  const currentScopeLabel = useMemo(() => {
    if (practicingWordbook) return `Sổ từ cá nhân (${wordbookVocabItems.length} từ)`;
    if (unitFilter === 'all') return `Tất cả Units 1–6 (${filteredItems.length} từ)`;
    if (unitFilter === 'core') return `Trọng tâm U2-4-6 (${filteredItems.length} từ)`;
    const meta = VOCAB_UNITS.find((u) => u.unit === unitFilter);
    return meta ? `${meta.code}: ${meta.titleEn} (${filteredItems.length} từ)` : `Unit ${unitFilter}`;
  }, [filteredItems.length, practicingWordbook, unitFilter, wordbookVocabItems.length]);

  const modeTabs: { id: ActiveTab; label: string; shortLabel: string; icon: typeof Layers; badge?: number }[] = [
    { id: 'flashcard', label: '1. Flashcard 2 mặt', shortLabel: '1. Flashcard', icon: Layers },
    { id: 'typing', label: '2. Tự viết / Gõ từ', shortLabel: '2. Gõ từ', icon: Keyboard },
    { id: 'listen', label: '3. Nghe chọn từ', shortLabel: '3. Nghe chọn', icon: Ear },
    { id: 'matching', label: '4. Ghép cặp tính giờ', shortLabel: '4. Ghép cặp', icon: Gamepad2 },
    {
      id: 'quiz',
      label: '5. Trắc nghiệm LMS',
      shortLabel: '5. Quiz LMS',
      icon: BookOpenCheck,
      badge: practicingWordbook ? wordbookVocabItems.length : filteredQuestions.length,
    },
    {
      id: 'wordbook',
      label: 'Từ vựng của tôi',
      shortLabel: 'Từ vựng của tôi',
      icon: BookMarked,
      badge: wordbookEntries.length,
    },
  ];

  return (
    <div className="mx-auto w-[96%] max-w-[1440px] space-y-2.5 py-2.5 sm:space-y-3 sm:py-3.5">
      {/* COMPACT ZERO-SCROLL BAR (Active automatically in Flashcard mode, toggleable anytime) */}
      {isCompactTop ? (
        <div className="rounded-2xl border border-indigo-200/80 bg-white/95 px-3 py-2 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Left: Back + Compact Title + Inline Unit Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onBackToRoadmap}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Lộ trình
              </button>

              <span className="hidden items-center gap-1 rounded-lg bg-[#FFF7ED] px-2 py-1 text-xs font-extrabold text-[#C2410C] sm:inline-flex">
                <Sparkles className="h-3 w-3 text-[#FB923C]" />
                Từ vựng CTD2
              </span>

              <div className="h-4 w-px bg-slate-200" />

              {/* Compact Unit Pills */}
              <button
                type="button"
                onClick={() => {
                  setUnitFilter('all');
                  setPracticingWordbook(false);
                }}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  !practicingWordbook && unitFilter === 'all'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-indigo-50'
                }`}
              >
                Tất cả
              </button>

              <button
                type="button"
                onClick={() => {
                  setUnitFilter('core');
                  setPracticingWordbook(false);
                }}
                className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold transition ${
                  !practicingWordbook && unitFilter === 'core'
                    ? 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-2xs'
                    : 'border border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C] hover:bg-[#FFEDD5]'
                }`}
              >
                ★ U2-4-6
              </button>

              {VOCAB_UNITS.map((u) => {
                const isSelected = !practicingWordbook && unitFilter === u.unit;
                return (
                  <button
                    key={u.unit}
                    type="button"
                    onClick={() => {
                      setUnitFilter(u.unit as 1 | 2 | 3 | 4 | 5 | 6);
                      setPracticingWordbook(false);
                    }}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : u.isCoreExamUnit
                          ? 'border border-indigo-200 bg-indigo-50/60 text-indigo-700 hover:bg-indigo-100'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    U{u.unit}
                    {u.isCoreExamUnit ? '★' : ''}
                  </button>
                );
              })}
            </div>

            {/* Right: Expand Search / Filters Toggle */}
            <button
              type="button"
              onClick={() => setIsCompactTop(false)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#FDBA74] bg-[#FFF7ED] px-2.5 py-1 text-xs font-bold text-[#C2410C] transition hover:bg-[#FFEDD5]"
            >
              <Search className="h-3.5 w-3.5 text-[#FB923C]" />
              Mở bộ lọc & Tra từ
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* EXPANDED HERO & QUICK DICTIONARY SEARCH */
        <div className="rounded-3xl border border-indigo-200/90 bg-gradient-to-br from-white via-indigo-50/40 to-[#FFF7ED]/60 p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onBackToRoadmap}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Lộ trình
                </button>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1 text-xs font-extrabold text-white">
                  <Sparkles className="h-3 w-3" />
                  Chặng 1 • Part 2 KTHP
                </span>
                <span className="rounded-full border border-[#FDBA74] bg-[#FFF7ED] px-2.5 py-0.5 text-xs font-extrabold text-[#C2410C]">
                  {VOCAB_ITEMS.length} thuật ngữ • {VOCAB_CONTEXT_QUESTIONS.length} câu LMS
                </span>
              </div>
              <h1 className="pt-0.5 text-lg font-black tracking-tight text-slate-900 sm:text-xl">
                Từ vựng Học thuật CTD2 & Trọng tâm KTHP (Units 2, 4, 6)
              </h1>
            </div>

            {/* Quick Search Dictionary Bar + Collapse Button */}
            <div className="flex w-full flex-wrap items-center gap-2 lg:max-w-xl">
              <div className="flex flex-1 items-center gap-2 rounded-2xl border-2 border-indigo-200 bg-white px-3.5 py-2 shadow-2xs focus-within:border-indigo-500">
                <Search className="h-4 w-4 shrink-0 text-indigo-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tra nhanh từ điển CTD2 (Anh / Việt / chủ đề)..."
                  className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none placeholder:text-slate-400 sm:text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowDictionaryDrawer((v) => !v)}
                  title="Mở bảng danh mục từ theo Unit"
                  className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                    showDictionaryDrawer
                      ? 'bg-indigo-600 text-white'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Bảng từ
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsCompactTop(true)}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
              >
                Thu gọn
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Instant Quick Search Dictionary Results */}
          {searchQuery.trim().length > 0 && (
            <div className="mt-3 rounded-2xl border border-indigo-200 bg-white p-3.5 shadow-md">
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-600">
                <span>
                  Kết quả tra cứu nhanh cho &ldquo;{searchQuery.trim()}&rdquo; (
                  {dictionaryResults.length})
                </span>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-indigo-600 hover:underline"
                >
                  Đóng tra cứu
                </button>
              </div>

              {dictionaryResults.length === 0 ? (
                <p className="py-2 text-center text-xs text-slate-500">
                  Không tìm thấy thuật ngữ khớp trong ngân hàng CTD2. Hãy bôi đen từ bất kỳ để dùng Dịch nhanh AI!
                </p>
              ) : (
                <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                  {dictionaryResults.map((it) => {
                    const saved = savedWords.some(
                      (w) => w.word.trim().toLowerCase() === it.word.toLowerCase()
                    );
                    return (
                      <div
                        key={it.id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-extrabold text-slate-900">{it.word}</span>
                            <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                              {it.pos}
                            </span>
                            <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700">
                              U{it.unit}
                            </span>
                          </div>
                          <p className="mt-0.5 font-mono text-[11px] text-indigo-600">{it.ipa}</p>
                          <p className="mt-0.5 font-medium text-slate-700">{it.meaningVi}</p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => speakEnglish(it.word, 'en-US')}
                            className="rounded-lg bg-white p-1.5 text-indigo-600 shadow-2xs hover:bg-indigo-50"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              saved
                                ? removeSavedWord(it.word)
                                : saveWord({
                                    word: it.word,
                                    ipa: it.ipa,
                                    pos: it.pos,
                                    meaningVi: it.meaningVi,
                                    example: it.exampleEn,
                                    unit: it.unit,
                                    source: 'manual',
                                  })
                            }
                            className={`rounded-lg p-1.5 shadow-2xs ${
                              saved
                                ? 'bg-[#FFEDD5] text-[#EA580C]'
                                : 'bg-white text-slate-400 hover:text-[#FB923C]'
                            }`}
                          >
                            <Star className={`h-3.5 w-3.5 ${saved ? 'fill-[#FB923C]' : ''}`} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Unit Filter Pills */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-indigo-100/80 pt-3">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-slate-500">
              <ListFilter className="h-3.5 w-3.5" />
              Bộ lọc:
            </span>

            <button
              type="button"
              onClick={() => {
                setUnitFilter('all');
                setPracticingWordbook(false);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                !practicingWordbook && unitFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-indigo-50'
              }`}
            >
              Tất cả (324)
            </button>

            <button
              type="button"
              onClick={() => {
                setUnitFilter('core');
                setPracticingWordbook(false);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                !practicingWordbook && unitFilter === 'core'
                  ? 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-sm'
                  : 'border border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C] hover:bg-[#FFEDD5]'
              }`}
            >
              ★ Trọng tâm U2-4-6
            </button>

            {VOCAB_UNITS.map((u) => {
              const isSelected = !practicingWordbook && unitFilter === u.unit;
              return (
                <button
                  key={u.unit}
                  type="button"
                  onClick={() => {
                    setUnitFilter(u.unit as 1 | 2 | 3 | 4 | 5 | 6);
                    setPracticingWordbook(false);
                    if (activeTab === 'wordbook') {
                      setActiveTab('flashcard');
                      setIsCompactTop(true);
                    }
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : u.isCoreExamUnit
                        ? 'border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Unit {u.unit}
                  {u.isCoreExamUnit ? ' ★' : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Collapsible Full Unit Dictionary Table */}
      {showDictionaryDrawer && !isCompactTop && (
        <div className="rounded-3xl border border-indigo-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">
              Danh mục tra cứu nhanh — {currentScopeLabel}
            </h3>
            <button
              type="button"
              onClick={() => setShowDictionaryDrawer(false)}
              className="rounded-lg px-2.5 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100"
            >
              Thu gọn
            </button>
          </div>
          <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto pr-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((it) => {
              const saved = savedWords.some(
                (w) => w.word.trim().toLowerCase() === it.word.toLowerCase()
              );
              return (
                <div
                  key={it.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-slate-900">{it.word}</span>
                      <span className="text-[10px] font-semibold text-slate-500">({it.pos})</span>
                    </div>
                    <p className="mt-0.5 text-slate-600">{it.meaningVi}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speakEnglish(it.word, 'en-US')}
                      className="rounded-lg bg-white p-1.5 text-indigo-600 hover:bg-indigo-50"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        saved
                          ? removeSavedWord(it.word)
                          : saveWord({
                              word: it.word,
                              ipa: it.ipa,
                              pos: it.pos,
                              meaningVi: it.meaningVi,
                              example: it.exampleEn,
                              unit: it.unit,
                              source: 'manual',
                            })
                      }
                      className={`rounded-lg p-1.5 ${
                        saved ? 'bg-[#FFEDD5] text-[#EA580C]' : 'bg-white text-slate-400'
                      }`}
                    >
                      <Star className={`h-3.5 w-3.5 ${saved ? 'fill-[#FB923C]' : ''}`} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Wordbook Practice Banner */}
      {practicingWordbook && activeTab !== 'wordbook' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#FDBA74] bg-[#FFF7ED] px-4 py-2 text-xs font-bold text-[#9A3412]">
          <span>
            ★ Đang luyện bộ &ldquo;Từ vựng của tôi&rdquo; ({wordbookVocabItems.length} từ)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('wordbook')}
              className="underline hover:text-indigo-700"
            >
              Quản lý Sổ từ
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => setPracticingWordbook(false)}
              className="rounded-lg bg-white px-2.5 py-1 text-indigo-700 shadow-2xs hover:bg-indigo-50"
            >
              Quay về bộ Unit
            </button>
          </div>
        </div>
      )}

      {/* 5 Practice Modes + My Wordbook Navigation Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {modeTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const isWordbookTab = tab.id === 'wordbook';
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'flashcard') {
                  setIsCompactTop(true);
                } else if (isWordbookTab) {
                  setPracticingWordbook(false);
                }
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                isActive
                  ? isWordbookTab
                    ? 'border-[#FB923C] bg-[#FB923C] text-white shadow-2xs'
                    : 'border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                  : isWordbookTab
                    ? 'border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C] hover:bg-[#FFEDD5]'
                    : 'border-indigo-100 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{isCompactTop ? tab.shortLabel : tab.label}</span>
              {typeof tab.badge === 'number' && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                    isActive
                      ? 'bg-white/25 text-white'
                      : isWordbookTab
                        ? 'bg-[#FFEDD5] text-[#9A3412]'
                        : 'bg-indigo-50 text-indigo-700'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Mode Content */}
      <div>
        {activeTab === 'flashcard' && (
          <FlashcardMode
            items={filteredItems}
            activeUnitNodeId={activeUnitNodeId}
            deckLabel={currentScopeLabel}
          />
        )}

        {activeTab === 'typing' && (
          <TypingRecallMode items={filteredItems} activeUnitNodeId={activeUnitNodeId} />
        )}

        {activeTab === 'listen' && (
          <ListenChooseMode items={filteredItems} activeUnitNodeId={activeUnitNodeId} />
        )}

        {activeTab === 'matching' && (
          <MatchingGameMode
            items={filteredItems}
            activeUnitNodeId={activeUnitNodeId}
            filterKey={practicingWordbook ? 'wordbook' : String(unitFilter)}
          />
        )}

        {activeTab === 'quiz' && (
          <ContextQuizMode
            questions={filteredQuestions}
            fallbackItems={filteredItems}
            activeUnitNodeId={activeUnitNodeId}
            quizScopeLabel={currentScopeLabel}
          />
        )}

        {activeTab === 'wordbook' && (
          <MyWordbookPanel
            entries={wordbookEntries}
            onPracticeMode={(targetMode) => {
              setPracticingWordbook(true);
              setActiveTab(targetMode);
              if (targetMode === 'flashcard') {
                setIsCompactTop(true);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}
