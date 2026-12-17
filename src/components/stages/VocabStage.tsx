import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpenCheck,
  Ear,
  Gamepad2,
  Keyboard,
  Layers,
  Search,
  Star,
  Volume2,
  VolumeX,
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

const AUTO_TTS_STORAGE_KEY = 'ctd2_vocab_autotts_v1';

type UnitFilter = 'all' | 'core' | 1 | 2 | 3 | 4 | 5 | 6;
type ActiveTab = 'flashcard' | 'typing' | 'listen' | 'matching' | 'quiz' | 'wordbook';

function loadAutoTtsPref(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(AUTO_TTS_STORAGE_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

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
  const [wordbookPracticeNonce, setWordbookPracticeNonce] = useState(0);
  const [autoTts, setAutoTts] = useState<boolean>(() => loadAutoTtsPref());
  const [progress, setProgress] = useState<{ current: number; total: number }>({
    current: 1,
    total: 1,
  });

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Dynamic remaining viewport height so scrollHeight <= innerHeight across all viewports
  const stageRootRef = useRef<HTMLDivElement | null>(null);
  const [availHeight, setAvailHeight] = useState<number | null>(null);

  const isStudyMode = activeTab !== 'wordbook';

  useLayoutEffect(() => {
    if (typeof window === 'undefined' || !isStudyMode) {
      setAvailHeight(null);
      return;
    }

    const computeHeight = () => {
      const headerEl = document.querySelector('header');
      const headerH = headerEl ? Math.ceil(headerEl.getBoundingClientRect().height) : 58;
      // Leave 12px buffer so entrance motion y:10 never triggers 1px document scroll
      const nextH = Math.max(360, window.innerHeight - headerH - 12);
      setAvailHeight(nextH);
    };

    computeHeight();
    window.addEventListener('resize', computeHeight);

    const headerEl = document.querySelector('header');
    let ro: ResizeObserver | null = null;
    if (headerEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(computeHeight);
      ro.observe(headerEl);
    }

    return () => {
      window.removeEventListener('resize', computeHeight);
      ro?.disconnect();
    };
  }, [isStudyMode]);

  useEffect(() => {
    const next = parseInitialNode(initialNodeId);
    setUnitFilter(next.filter);
    setActiveTab(next.tab);
    setPracticingWordbook(false);
  }, [initialNodeId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(AUTO_TTS_STORAGE_KEY, String(autoTts));
    } catch {
      // Ignore storage errors
    }
  }, [autoTts]);

  useEffect(() => {
    if (isSearchOpen) {
      const id = window.requestAnimationFrame(() => searchInputRef.current?.focus());
      return () => window.cancelAnimationFrame(id);
    }
  }, [isSearchOpen]);

  // Combine savedWords + unresolved Vocab mistakes for My Wordbook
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

  // Snapshot wordbook deck when entering wordbook practice so recordMistake/saveWord mid-session never resets active question!
  const [wordbookSnapshot, setWordbookSnapshot] = useState<VocabItem[]>([]);
  useEffect(() => {
    if (practicingWordbook) {
      setWordbookSnapshot(wordbookVocabItems);
    }
    // Only re-snapshot when explicitly toggling/starting wordbook practice
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practicingWordbook, wordbookPracticeNonce]);

  // Unit counts for compact <select>
  const unitCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: VOCAB_ITEMS.length,
      core: VOCAB_ITEMS.filter((it) => it.isCoreExamUnit || [2, 4, 6].includes(it.unit)).length,
    };
    for (const u of VOCAB_UNITS) {
      counts[String(u.unit)] = VOCAB_ITEMS.filter((it) => it.unit === u.unit).length;
    }
    return counts;
  }, []);

  // IMPORTANT: Purely depends on unitFilter — completely immune to mistakes/savedWords state updates!
  const unitFilteredItems = useMemo(() => {
    return VOCAB_ITEMS.filter((it) => {
      if (unitFilter === 'core') return Boolean(it.isCoreExamUnit || [2, 4, 6].includes(it.unit));
      if (typeof unitFilter === 'number') return it.unit === unitFilter;
      return true;
    });
  }, [unitFilter]);

  const filteredItems = useMemo(() => {
    if (practicingWordbook && wordbookSnapshot.length > 0) {
      return wordbookSnapshot;
    }
    return unitFilteredItems;
  }, [practicingWordbook, unitFilteredItems, wordbookSnapshot]);

  const deckResetKey = practicingWordbook
    ? `wordbook-${wordbookPracticeNonce}`
    : `unit-${String(unitFilter)}`;

  // Filtered authentic LMS / Core U2-4-6 context questions (also immune to mistakes/savedWords updates)
  const unitFilteredQuestions = useMemo(() => {
    return VOCAB_CONTEXT_QUESTIONS.filter((q) => {
      if (unitFilter === 'core') return q.isCoreExamUnit;
      if (typeof unitFilter === 'number') return q.unit === unitFilter;
      return true;
    });
  }, [unitFilter]);

  const filteredQuestions = useMemo(() => {
    if (practicingWordbook && wordbookSnapshot.length > 0) {
      return [];
    }
    return unitFilteredQuestions;
  }, [practicingWordbook, unitFilteredQuestions, wordbookSnapshot.length]);

  // Quick search dictionary results across ALL 324 items
  const dictionaryResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredItems.slice(0, 18);
    return VOCAB_ITEMS.filter(
      (it) =>
        it.word.toLowerCase().includes(q) ||
        it.meaningVi.toLowerCase().includes(q) ||
        it.definitionEn.toLowerCase().includes(q) ||
        (it.synonyms && it.synonyms.some((s) => s.toLowerCase().includes(q)))
    ).slice(0, 24);
  }, [filteredItems, searchQuery]);

  const activeUnitNodeId = useMemo(() => {
    if (practicingWordbook) return 'vocab-wordbook';
    if (typeof unitFilter === 'number') return `vocab-u${unitFilter}`;
    return undefined;
  }, [practicingWordbook, unitFilter]);

  const handleProgressChange = useCallback((current: number, total: number) => {
    setProgress((prev) =>
      prev.current === current && prev.total === total ? prev : { current, total }
    );
  }, []);

  const progressPct = useMemo(() => {
    if (activeTab === 'wordbook') return 100;
    if (progress.total <= 0) return 0;
    return Math.min(100, Math.max(4, Math.round((progress.current / progress.total) * 100)));
  }, [activeTab, progress.current, progress.total]);

  const selectValue = practicingWordbook ? 'wordbook' : String(unitFilter);

  const modeTabs: {
    id: ActiveTab;
    label: string;
    icon: typeof Layers;
    badge?: number;
  }[] = [
    { id: 'flashcard', label: 'Flashcard', icon: Layers },
    { id: 'typing', label: 'Gõ từ', icon: Keyboard },
    { id: 'listen', label: 'Nghe', icon: Ear },
    { id: 'matching', label: 'Ghép cặp', icon: Gamepad2 },
    { id: 'quiz', label: 'Quiz', icon: BookOpenCheck },
    {
      id: 'wordbook',
      label: 'Sổ từ',
      icon: BookMarked,
      badge: wordbookEntries.length,
    },
  ];

  return (
    <div
      ref={stageRootRef}
      style={isStudyMode && availHeight ? { height: `${availHeight}px` } : undefined}
      className={`mx-auto box-border flex w-[96%] max-w-[1440px] flex-col pt-1.5 pb-1 ${
        isStudyMode ? 'overflow-hidden' : ''
      }`}
    >
      {/* SINGLE ~48px HORIZONTAL COMPACT TOOLBAR + 3px BOTTOM PROGRESS BAR */}
      <div className="relative z-20 shrink-0 rounded-2xl border border-indigo-200/85 bg-white/95 shadow-2xs backdrop-blur-sm">
        <div className="flex h-11 items-center justify-between gap-1.5 px-2 sm:h-12 sm:px-3">
          {/* Left: Back + Compact Unit <select> */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={onBackToRoadmap}
              title="Quay về Lộ trình"
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 sm:px-2.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Lộ trình</span>
            </button>

            <select
              aria-label="Chọn bộ từ vựng Unit"
              value={selectValue}
              onChange={(e) => {
                const val = e.target.value;
                e.currentTarget.blur();
                if (val === 'wordbook') {
                  setWordbookSnapshot(wordbookVocabItems);
                  setWordbookPracticeNonce((n) => n + 1);
                  setPracticingWordbook(true);
                  if (activeTab === 'wordbook') setActiveTab('flashcard');
                  return;
                }
                setPracticingWordbook(false);
                if (val === 'all' || val === 'core') {
                  setUnitFilter(val);
                } else {
                  setUnitFilter(Number(val) as 1 | 2 | 3 | 4 | 5 | 6);
                }
                if (activeTab === 'wordbook') {
                  setActiveTab('flashcard');
                }
              }}
              className="h-8 max-w-[102px] cursor-pointer rounded-xl border border-indigo-200 bg-indigo-50/70 px-1.5 text-[11px] font-extrabold text-indigo-800 outline-none transition hover:border-indigo-300 focus:border-indigo-500 sm:max-w-[210px] sm:px-2.5 sm:text-xs"
            >
              <option value="core">★ U2-4-6 ({unitCounts.core})</option>
              <option value="all">Tất cả ({unitCounts.all})</option>
              {VOCAB_UNITS.map((u) => (
                <option key={u.unit} value={String(u.unit)}>
                  U{u.unit}
                  {u.isCoreExamUnit ? '★' : ''} — {u.titleEn.split(' ')[0]} ({unitCounts[String(u.unit)]})
                </option>
              ))}
              {wordbookVocabItems.length > 0 && (
                <option value="wordbook">★ Sổ từ ({wordbookVocabItems.length})</option>
              )}
            </select>
          </div>

          {/* Center: Single-Row Horizontally Scrollable Compact Mode Tabs */}
          <nav className="flex min-w-0 flex-1 items-center justify-start gap-1 overflow-x-auto no-scrollbar px-0.5 lg:justify-center">
            {modeTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isWb = tab.id === 'wordbook';
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsSearchOpen(false);
                    if (isWb) {
                      setPracticingWordbook(false);
                    }
                  }}
                  className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-xl px-2 text-[11px] font-extrabold transition sm:px-2.5 sm:text-xs ${
                    isActive
                      ? isWb
                        ? 'bg-[#FB923C] text-white shadow-2xs'
                        : 'bg-indigo-600 text-white shadow-2xs'
                      : isWb
                        ? 'border border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C] hover:bg-[#FFEDD5]'
                        : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  {typeof tab.badge === 'number' && tab.badge > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                        isActive ? 'bg-white/25 text-white' : 'bg-[#FFEDD5] text-[#9A3412]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Counter x/y + Auto-TTS + Quick Search */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            {isStudyMode && (
              <span className="inline-flex h-7 items-center rounded-lg bg-[#FFF7ED] px-1.5 font-mono text-[11px] font-extrabold text-[#C2410C] sm:px-2 sm:text-xs">
                {progress.current}/{progress.total}
              </span>
            )}

            {activeTab === 'flashcard' && (
              <button
                type="button"
                aria-pressed={autoTts}
                onClick={() => setAutoTts((v) => !v)}
                title={autoTts ? 'Auto-TTS đang BẬT (Tự phát âm thẻ mới)' : 'Auto-TTS đang TẮT'}
                className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-xs font-extrabold transition ${
                  autoTts
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
                }`}
              >
                {autoTts ? (
                  <Volume2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span className="hidden md:inline">Auto</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsSearchOpen((v) => !v)}
              title="Tra cứu nhanh từ điển CTD2"
              className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-xs font-bold transition ${
                isSearchOpen
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Tra từ</span>
            </button>
          </div>
        </div>

        {/* 3px Progress Bar Running Along Bottom Edge of Toolbar */}
        <div className="h-[3px] w-full overflow-hidden rounded-b-2xl bg-indigo-100/70">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-emerald-500 to-[#FB923C] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Floating Quick Search Dictionary Popover (Never pushes page scrollHeight!) */}
        {isSearchOpen && (
          <div
            data-ignore-shortcuts="true"
            className="absolute top-full right-0 z-40 mt-1.5 w-full max-w-lg rounded-2xl border border-indigo-200 bg-white p-3 shadow-xl"
          >
            <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-slate-50 px-3 py-1.5 focus-within:border-indigo-500 focus-within:bg-white">
              <Search className="h-4 w-4 shrink-0 text-indigo-500" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Gõ từ Anh / nghĩa Việt để tra nhanh (324 thuật ngữ)..."
                className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none sm:text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="rounded p-0.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="rounded-lg bg-slate-200/70 px-2 py-0.5 text-[11px] font-bold text-slate-700 hover:bg-slate-300/70"
              >
                Đóng
              </button>
            </div>

            <div className="mt-2 max-h-60 space-y-1.5 overflow-y-auto pr-1">
              {dictionaryResults.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-500">
                  Không tìm thấy từ khớp trong ngân hàng CTD2. Bôi đen văn bản bất kỳ để dịch bằng Foxy AI!
                </p>
              ) : (
                dictionaryResults.map((it) => {
                  const saved = savedWords.some(
                    (w) => w.word.trim().toLowerCase() === it.word.toLowerCase()
                  );
                  return (
                    <div
                      key={it.id}
                      className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-extrabold text-slate-900">{it.word}</span>
                          <span className="rounded bg-white px-1.5 py-0.2 text-[10px] font-semibold text-slate-500">
                            {it.pos}
                          </span>
                          <span className="rounded bg-indigo-100 px-1.5 py-0.2 text-[10px] font-bold text-indigo-700">
                            U{it.unit}
                          </span>
                          <span className="font-mono text-[11px] text-indigo-600">{it.ipa}</span>
                        </div>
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
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* ZERO-SCROLL FLEX-1 WORKSPACE FILLING REMAINING VIEWPORT HEIGHT */}
      <div
        className={
          isStudyMode
            ? 'flex min-h-0 flex-1 flex-col justify-center overflow-hidden py-1.5'
            : 'py-3'
        }
      >
        {activeTab === 'flashcard' && (
          <FlashcardMode
            items={filteredItems}
            deckResetKey={deckResetKey}
            activeUnitNodeId={activeUnitNodeId}
            autoTts={autoTts}
            onProgressChange={handleProgressChange}
          />
        )}

        {activeTab === 'typing' && (
          <TypingRecallMode
            items={filteredItems}
            deckResetKey={deckResetKey}
            activeUnitNodeId={activeUnitNodeId}
            onProgressChange={handleProgressChange}
          />
        )}

        {activeTab === 'listen' && (
          <ListenChooseMode
            items={filteredItems}
            deckResetKey={deckResetKey}
            activeUnitNodeId={activeUnitNodeId}
            onProgressChange={handleProgressChange}
          />
        )}

        {activeTab === 'matching' && (
          <MatchingGameMode
            items={filteredItems}
            deckResetKey={deckResetKey}
            activeUnitNodeId={activeUnitNodeId}
            filterKey={practicingWordbook ? 'wordbook' : String(unitFilter)}
            onProgressChange={handleProgressChange}
          />
        )}

        {activeTab === 'quiz' && (
          <ContextQuizMode
            questions={filteredQuestions}
            fallbackItems={filteredItems}
            deckResetKey={deckResetKey}
            activeUnitNodeId={activeUnitNodeId}
            onProgressChange={handleProgressChange}
          />
        )}

        {activeTab === 'wordbook' && (
          <MyWordbookPanel
            entries={wordbookEntries}
            onPracticeMode={(targetMode) => {
              setWordbookSnapshot(wordbookVocabItems);
              setWordbookPracticeNonce((n) => n + 1);
              setPracticingWordbook(true);
              setActiveTab(targetMode);
            }}
          />
        )}
      </div>
    </div>
  );
}
