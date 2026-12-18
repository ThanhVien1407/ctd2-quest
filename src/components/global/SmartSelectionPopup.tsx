import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookmarkCheck, BookmarkPlus, Loader2, Sparkles, Volume2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VOCAB_ITEMS, type VocabItem } from '../../data/vocabData';
import { translateTextSmart } from '../../services/aiService';

const TRANS_CACHE_STORAGE_KEY = 'ctd2_selection_trans_v1';

interface SelectionState {
  text: string;
  key: string;
  contextSentence: string;
  x: number;
  y: number;
  showBelow: boolean;
}

interface PersistedCacheEntry {
  meaningVi: string;
  ipa?: string;
  pos?: string;
  unit?: number;
  exampleEn?: string;
  shortNote?: string;
  fromBank: boolean;
  sourceTag?: 'CTD2' | 'AI' | 'Dict';
}

interface LookupResult extends PersistedCacheEntry {
  forKey: string;
}

function isMyMemoryQuotaOrWarning(text: string): boolean {
  const upper = text.trim().toUpperCase();
  if (!upper) return true;
  return (
    upper.includes('MYMEMORY WARNING') ||
    upper.includes('QUOTA') ||
    upper.includes('YOU USED ALL AVAILABLE') ||
    upper.includes('NEXT AVAILABLE IN') ||
    upper.includes('INVALID EMAIL') ||
    upper.includes('PLEASE SELECT TWO DISTINCT LANGUAGES')
  );
}

function readPersistedCache(): Record<string, PersistedCacheEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(TRANS_CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, PersistedCacheEntry>)
      : {};
  } catch {
    return {};
  }
}

function writePersistedCacheEntry(exactQueryKey: string, entry: PersistedCacheEntry): void {
  if (typeof window === 'undefined' || !exactQueryKey) return;
  try {
    const current = readPersistedCache();
    const keys = Object.keys(current);
    if (!current[exactQueryKey] && keys.length >= 250) {
      delete current[keys[0]];
    }
    current[exactQueryKey] = entry;
    window.localStorage.setItem(TRANS_CACHE_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeWord(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');
}

function findInCtd2Vocab(rawText: string): VocabItem | undefined {
  const list = Array.isArray(VOCAB_ITEMS) ? VOCAB_ITEMS : [];
  if (list.length === 0) return undefined;

  const clean = rawText.trim().toLowerCase();
  const single = normalizeWord(rawText);

  const exact = list.find(
    (item) =>
      item.word.trim().toLowerCase() === clean ||
      (!rawText.trim().includes(' ') && single.length >= 2 && item.word.trim().toLowerCase() === single)
  );
  if (exact) return exact;

  if (rawText.trim().includes(' ') || !single || single.length < 3) return undefined;

  const candidates = new Set<string>([single]);
  if (single.endsWith('ies') && single.length > 4) candidates.add(`${single.slice(0, -3)}y`);
  if (single.endsWith('es') && single.length > 4) {
    candidates.add(single.slice(0, -2));
    candidates.add(single.slice(0, -1));
  }
  if (single.endsWith('s') && single.length > 3) candidates.add(single.slice(0, -1));
  if (single.endsWith('ed') && single.length > 4) {
    candidates.add(single.slice(0, -2));
    candidates.add(single.slice(0, -1));
  }
  if (single.endsWith('ing') && single.length > 5) {
    candidates.add(single.slice(0, -3));
    candidates.add(`${single.slice(0, -3)}e`);
  }
  if (single.endsWith('ly') && single.length > 4) candidates.add(single.slice(0, -2));

  for (const cand of candidates) {
    const matched = list.find((item) => item.word.trim().toLowerCase() === cand);
    if (matched) return matched;
  }

  return list.find((item) =>
    item.synonyms?.some((syn) => syn.trim().toLowerCase() === single)
  );
}

function extractContextSentence(selection: Selection, selectedText: string): string {
  const anchorText = selection.anchorNode?.textContent || '';
  if (!anchorText) return selectedText;
  const idx = anchorText.toLowerCase().indexOf(selectedText.toLowerCase());
  if (idx === -1) return selectedText;

  let start = idx;
  while (start > 0 && !/[.!?\n]/.test(anchorText[start - 1]) && idx - start < 110) {
    start -= 1;
  }
  let end = idx + selectedText.length;
  while (
    end < anchorText.length &&
    !/[.!?\n]/.test(anchorText[end]) &&
    end - (idx + selectedText.length) < 110
  ) {
    end += 1;
  }
  if (end < anchorText.length && /[.!?]/.test(anchorText[end])) {
    end += 1;
  }
  return anchorText.slice(start, end).replace(/\s+/g, ' ').trim();
}

export function SmartSelectionPopup() {
  const { savedWords, saveWord, geminiApiKey, openAiTutorWithPrompt } = useApp();
  const [selectionState, setSelectionState] = useState<SelectionState | null>(null);
  const [lookup, setLookup] = useState<LookupResult | null>(null);
  const [loading, setLoading] = useState(false);

  const popupRef = useRef<HTMLDivElement | null>(null);
  const activeKeyRef = useRef<string>('');
  const requestSeqRef = useRef<number>(0);

  // Strict query match guard: never display or save a lookup result belonging to an older selection
  const activeLookup = useMemo<LookupResult | null>(() => {
    if (!selectionState || !lookup) return null;
    return lookup.forKey === selectionState.key ? lookup : null;
  }, [selectionState, lookup]);

  const isLoadingDisplay = loading || (Boolean(selectionState) && !activeLookup);

  const isAlreadySaved = useMemo(() => {
    if (!selectionState) return false;
    return savedWords.some((w) => w.word.trim().toLowerCase() === selectionState.key);
  }, [savedWords, selectionState]);

  const speakWord = useCallback((text: string, lang: 'en-GB' | 'en-US') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang;
      utter.rate = 0.94;
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase()));
      if (preferred) utter.voice = preferred;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors
    }
  }, []);

  useEffect(() => {
    let timerId: number | null = null;

    const handleMouseUp = (e: MouseEvent) => {
      if (popupRef.current && popupRef.current.contains(e.target as Node)) {
        return;
      }

      const targetEl = e.target as HTMLElement | null;
      if (
        targetEl &&
        (targetEl.tagName === 'INPUT' ||
          targetEl.tagName === 'TEXTAREA' ||
          targetEl.isContentEditable ||
          targetEl.closest('[data-highlighter-active="true"]') ||
          targetEl.closest('[data-no-selection-popup="true"]'))
      ) {
        return;
      }

      if (timerId) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
          activeKeyRef.current = '';
          setSelectionState(null);
          setLookup(null);
          setLoading(false);
          return;
        }

        const raw = sel.toString().replace(/\s+/g, ' ').trim();
        if (raw.length < 2 || raw.length > 140 || !/[a-zA-Z]{2,}/.test(raw)) {
          activeKeyRef.current = '';
          setSelectionState(null);
          setLookup(null);
          setLoading(false);
          return;
        }

        const anchorParent =
          sel.anchorNode instanceof HTMLElement ? sel.anchorNode : sel.anchorNode?.parentElement;
        if (
          anchorParent &&
          (anchorParent.closest('input, textarea, [contenteditable="true"]') ||
            anchorParent.closest('[data-highlighter-active="true"]') ||
            anchorParent.closest('[data-no-selection-popup="true"]'))
        ) {
          return;
        }

        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        const viewportW = window.innerWidth;
        const clampedX = Math.min(Math.max(rect.left + rect.width / 2, 168), viewportW - 168);
        const showBelow = rect.top < 185;
        const y = showBelow ? rect.bottom + 10 : rect.top - 10;

        const nextKey = raw.toLowerCase();
        const contextSentence = extractContextSentence(sel, raw);

        // Immediately clear stale lookup and mark loading whenever the selected text changes
        if (activeKeyRef.current !== nextKey) {
          activeKeyRef.current = nextKey;
          setLookup(null);
          setLoading(true);
        }

        setSelectionState({
          text: raw,
          key: nextKey,
          contextSentence,
          x: clampedX,
          y,
          showBelow,
        });
      }, 45);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (popupRef.current && popupRef.current.contains(e.target as Node)) {
        return;
      }
      activeKeyRef.current = '';
      setSelectionState(null);
      setLookup(null);
      setLoading(false);
    };

    const handleScroll = () => {
      setSelectionState((prev) => {
        if (!prev) return prev;
        activeKeyRef.current = '';
        return null;
      });
    };

    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      if (timerId) window.clearTimeout(timerId);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

  // Key lookup effect strictly on selectionText + contextSentence + geminiApiKey
  const selectionText = selectionState?.text || '';
  const selectionKey = selectionState?.key || '';
  const selectionContext = selectionState?.contextSentence || '';

  useEffect(() => {
    if (!selectionText || !selectionKey) {
      setLookup(null);
      setLoading(false);
      return;
    }

    const queryText = selectionText;
    const queryKey = selectionKey;
    activeKeyRef.current = queryKey;
    const reqSeq = ++requestSeqRef.current;

    // Reset lookup immediately on every new selection query
    setLookup(null);
    setLoading(true);

    // 1. Instant CTD2 VOCAB_ITEMS dictionary lookup
    const bankMatch = findInCtd2Vocab(queryText);
    if (bankMatch) {
      setLookup({
        forKey: queryKey,
        meaningVi: bankMatch.meaningVi,
        ipa: bankMatch.ipa,
        pos: bankMatch.pos,
        unit: bankMatch.unit,
        exampleEn: bankMatch.exampleEn,
        fromBank: true,
        sourceTag: 'CTD2',
      });
      setLoading(false);
      return;
    }

    // 2. Check persisted localStorage (`ctd2_selection_trans_v1`) cache directly
    const persistedMap = readPersistedCache();
    const cachedEntry = persistedMap[queryKey];
    if (cachedEntry?.meaningVi && !isMyMemoryQuotaOrWarning(cachedEntry.meaningVi)) {
      setLookup({
        ...cachedEntry,
        forKey: queryKey,
      });
      setLoading(false);
      return;
    }

    let cancelled = false;
    const isStillCurrent = () =>
      !cancelled && requestSeqRef.current === reqSeq && activeKeyRef.current === queryKey;

    const fetchTranslation = async () => {
      const wordCount = queryText.split(/\s+/).length;
      const singleWord = wordCount === 1 ? normalizeWord(queryText) : '';

      const dictPromise = singleWord
        ? fetch(
            `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(singleWord)}`
          )
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        : Promise.resolve(null);

      const aiTranslatePromise = translateTextSmart(
        queryText,
        selectionContext,
        geminiApiKey
      );

      const [dictData, aiRes] = await Promise.all([dictPromise, aiTranslatePromise]);

      let dictIpa: string | undefined;
      let dictPos: string | undefined;
      if (Array.isArray(dictData) && dictData[0]) {
        const entry = dictData[0];
        dictIpa =
          entry.phonetic ||
          entry.phonetics?.find((p: { text?: string }) => p.text)?.text ||
          undefined;
        dictPos = entry.meanings?.[0]?.partOfSpeech || undefined;
      }

      if (aiRes.ok && aiRes.vietnamese) {
        const entryToCache: PersistedCacheEntry = {
          meaningVi: aiRes.vietnamese,
          ipa: aiRes.ipa || dictIpa,
          pos: aiRes.partOfSpeech || dictPos,
          shortNote: aiRes.shortNote,
          fromBank: false,
          sourceTag: 'AI',
        };
        // Always key cache strictly by this request's own queryKey
        writePersistedCacheEntry(queryKey, entryToCache);

        if (isStillCurrent()) {
          setLookup({
            ...entryToCache,
            forKey: queryKey,
          });
          setLoading(false);
        }
        return;
      }

      // 3. Fallback to MyMemory free translation API
      let meaningVi = '';
      let shouldCacheMyMemory = false;
      try {
        const mmRes = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
            queryText
          )}&langpair=en|vi`
        );
        if (mmRes.ok) {
          const mmJson = await mmRes.json();
          const translated =
            typeof mmJson?.responseData?.translatedText === 'string'
              ? mmJson.responseData.translatedText.trim()
              : '';
          if (translated && !isMyMemoryQuotaOrWarning(translated)) {
            meaningVi = translated;
            shouldCacheMyMemory = true;
          }
        }
      } catch {
        // Offline fallback below
      }

      if (!meaningVi) {
        meaningVi =
          'Cụm từ học thuật tiếng Anh (Bấm "Hỏi Foxy AI" để phân tích sâu theo ngữ cảnh)';
      }

      const fallbackEntry: PersistedCacheEntry = {
        meaningVi,
        ipa: dictIpa,
        pos: dictPos,
        fromBank: false,
        sourceTag: 'Dict',
      };

      if (shouldCacheMyMemory) {
        writePersistedCacheEntry(queryKey, fallbackEntry);
      }

      if (isStillCurrent()) {
        setLookup({
          ...fallbackEntry,
          forKey: queryKey,
        });
        setLoading(false);
      }
    };

    fetchTranslation();

    return () => {
      cancelled = true;
    };
  }, [selectionText, selectionKey, selectionContext, geminiApiKey]);

  const handleSave = () => {
    if (!selectionState) return;
    saveWord({
      word: selectionState.text,
      ipa: activeLookup?.ipa,
      pos: activeLookup?.pos,
      meaningVi: activeLookup?.meaningVi || 'Cần ôn tập nghĩa theo ngữ cảnh',
      example: selectionState.contextSentence || activeLookup?.exampleEn,
      unit: activeLookup?.unit,
      source: 'selection',
    });
  };

  const handleAskAi = () => {
    if (!selectionState) return;
    const prompt = `Giải thích chi tiết từ/cụm từ "${selectionState.text}" trong ngữ cảnh học thuật CTD2 và gợi ý cách dùng/paraphrase ở trình độ C1.`;
    openAiTutorWithPrompt(prompt, selectionState.contextSentence);
    activeKeyRef.current = '';
    setSelectionState(null);
    setLookup(null);
  };

  return (
    <AnimatePresence>
      {selectionState && (
        <motion.div
          ref={popupRef}
          data-ignore-shortcuts="true"
          initial={{ opacity: 0, scale: 0.94, y: selectionState.showBelow ? -6 : 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94 }}
          transition={{ duration: 0.14 }}
          style={{
            position: 'fixed',
            left: `${selectionState.x}px`,
            top: `${selectionState.y}px`,
            transform: selectionState.showBelow
              ? 'translate(-50%, 0)'
              : 'translate(-50%, -100%)',
          }}
          className="z-50 w-[320px] rounded-2xl bg-white/98 backdrop-blur-md p-3.5 shadow-2xl shadow-emerald-950/20 border border-emerald-200 text-slate-800 print:hidden"
        >
          {/* Header Row: Selected Word + POS + Source Badge */}
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-extrabold text-slate-900 break-words">
                  {selectionState.text}
                </span>
                {activeLookup?.pos && (
                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-600">
                    {activeLookup.pos}
                  </span>
                )}
                {activeLookup?.fromBank ? (
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                    CTD2 {activeLookup.unit ? `U${activeLookup.unit}` : ''}
                  </span>
                ) : activeLookup?.sourceTag === 'AI' ? (
                  <span className="rounded bg-[#FFF7ED] border border-[#FED7AA] px-1.5 py-0.5 text-[10px] font-extrabold text-[#C2410C]">
                    AI Dịch
                  </span>
                ) : null}
              </div>
              {activeLookup?.ipa && (
                <div className="text-xs font-medium text-slate-500 mt-0.5">{activeLookup.ipa}</div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                activeKeyRef.current = '';
                setSelectionState(null);
                setLookup(null);
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Pronunciation Pills: UK & US */}
          <div className="flex items-center gap-1.5 mb-2">
            <button
              type="button"
              onClick={() => speakWord(selectionState.text, 'en-GB')}
              className="inline-flex items-center gap-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 px-2 py-0.5 text-[11px] font-bold text-sky-700 transition-colors cursor-pointer"
            >
              <Volume2 className="w-3 h-3" />
              <span>UK</span>
            </button>
            <button
              type="button"
              onClick={() => speakWord(selectionState.text, 'en-US')}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2 py-0.5 text-[11px] font-bold text-indigo-700 transition-colors cursor-pointer"
            >
              <Volume2 className="w-3 h-3" />
              <span>US</span>
            </button>
          </div>

          {/* Vietnamese Translation Box */}
          <div className="rounded-xl bg-emerald-50/85 border border-emerald-100 px-3 py-2 mb-2.5">
            {isLoadingDisplay ? (
              <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Đang dịch sang Tiếng Việt...</span>
              </div>
            ) : (
              <div>
                <p className="text-xs font-bold text-emerald-950 leading-relaxed">
                  {activeLookup?.meaningVi}
                </p>
                {activeLookup?.shortNote && (
                  <p className="text-[11px] text-emerald-800/85 mt-0.5 leading-snug">
                    💡 {activeLookup.shortNote}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons: Save to My Wordbook + Ask Foxy AI */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isLoadingDisplay}
              onClick={handleSave}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                isAlreadySaved
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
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
                  <span>Lưu từ vựng</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleAskAi}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] px-2.5 py-1.5 text-xs font-bold text-[#C2410C] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#EA580C]" />
              <span>Hỏi Foxy AI</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
