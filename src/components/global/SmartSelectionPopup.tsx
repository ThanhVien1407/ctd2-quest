import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookmarkCheck, BookmarkPlus, Loader2, Sparkles, Volume2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VOCAB_ITEMS, type VocabItem } from '../../data/vocabData';

interface SelectionState {
  text: string;
  contextSentence: string;
  x: number;
  y: number;
  showBelow: boolean;
}

interface LookupResult {
  meaningVi: string;
  ipa?: string;
  pos?: string;
  unit?: number;
  exampleEn?: string;
  fromBank: boolean;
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

  // 1. Exact word/phrase match
  const exact = list.find(
    (item) => item.word.trim().toLowerCase() === clean || item.word.trim().toLowerCase() === single
  );
  if (exact) return exact;

  if (!single || single.length < 3) return undefined;

  // 2. Basic morphological stem match (-s, -es, -ed, -ing, -ies, -ly)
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

  // 3. Synonym match
  return list.find((item) =>
    item.synonyms?.some((syn) => syn.trim().toLowerCase() === single)
  );
}

function extractContextSentence(selection: Selection, selectedText: string): string {
  const anchorText = selection.anchorNode?.textContent || '';
  if (!anchorText) return selectedText;
  const idx = anchorText.toLowerCase().indexOf(selectedText.toLowerCase());
  if (idx === -1) return selectedText;

  // Find sentence boundaries around selection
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
  const cacheRef = useRef<Map<string, LookupResult>>(new Map());

  const isAlreadySaved = useMemo(() => {
    if (!selectionState) return false;
    const lower = selectionState.text.trim().toLowerCase();
    return savedWords.some((w) => w.word.trim().toLowerCase() === lower);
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
      // Slight delay so Reading highlighter can consume/clear selection first if active
      timerId = window.setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
          setSelectionState(null);
          return;
        }

        const raw = sel.toString().replace(/\s+/g, ' ').trim();
        // Only trigger for English words/phrases (2..140 chars, containing Latin letters)
        if (raw.length < 2 || raw.length > 140 || !/[a-zA-Z]{2,}/.test(raw)) {
          setSelectionState(null);
          return;
        }

        // Ignore selections inside inputs/textareas/highlighter-active containers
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
        const clampedX = Math.min(Math.max(rect.left + rect.width / 2, 165), viewportW - 165);
        const showBelow = rect.top < 175;
        const y = showBelow ? rect.bottom + 10 : rect.top - 10;

        const contextSentence = extractContextSentence(sel, raw);
        setSelectionState({
          text: raw,
          contextSentence,
          x: clampedX,
          y,
          showBelow,
        });
      }, 65);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (popupRef.current && popupRef.current.contains(e.target as Node)) {
        return;
      }
      setSelectionState(null);
    };

    const handleScroll = () => {
      setSelectionState((prev) => (prev ? null : prev));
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

  // Perform lookup whenever selectionState.text changes
  useEffect(() => {
    if (!selectionState) {
      setLookup(null);
      return;
    }

    const query = selectionState.text;
    const cacheKey = query.toLowerCase();
    const cached = cacheRef.current.get(cacheKey);
    if (cached) {
      setLookup(cached);
      setLoading(false);
      return;
    }

    const bankMatch = findInCtd2Vocab(query);
    if (bankMatch) {
      const res: LookupResult = {
        meaningVi: bankMatch.meaningVi,
        ipa: bankMatch.ipa,
        pos: bankMatch.pos,
        unit: bankMatch.unit,
        exampleEn: bankMatch.exampleEn,
        fromBank: true,
      };
      cacheRef.current.set(cacheKey, res);
      setLookup(res);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLookup(null);

    const fetchExternal = async () => {
      const wordCount = query.split(/\s+/).length;
      const singleWord = wordCount === 1 ? normalizeWord(query) : '';

      let ipa: string | undefined;
      let pos: string | undefined;
      let meaningVi = '';

      const dictPromise = singleWord
        ? fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(singleWord)}`)
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        : Promise.resolve(null);

      const translatePromise = geminiApiKey
        ? fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
              geminiApiKey
            )}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [
                  {
                    parts: [
                      {
                        text: `Dịch ngắn gọn sang tiếng Việt học thuật (chỉ trả về nghĩa tiếng Việt ngắn dưới 18 từ, không giải thích dài): "${query}" (Ngữ cảnh: "${selectionState.contextSentence}")`,
                      },
                    ],
                  },
                ],
              }),
            }
          )
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '')
            .catch(() => '')
        : Promise.resolve('');

      const [dictData, geminiVi] = await Promise.all([dictPromise, translatePromise]);

      if (Array.isArray(dictData) && dictData[0]) {
        const entry = dictData[0];
        ipa =
          entry.phonetic ||
          entry.phonetics?.find((p: { text?: string }) => p.text)?.text ||
          undefined;
        pos = entry.meanings?.[0]?.partOfSpeech || undefined;
      }

      meaningVi = geminiVi;

      if (!meaningVi) {
        try {
          const mmRes = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
              query
            )}&langpair=en|vi`
          );
          if (mmRes.ok) {
            const mmJson = await mmRes.json();
            const translated = mmJson?.responseData?.translatedText;
            if (typeof translated === 'string' && translated.trim()) {
              meaningVi = translated.trim();
            }
          }
        } catch {
          // Fallback if offline
        }
      }

      if (!meaningVi) {
        meaningVi = 'Từ/cụm từ tiếng Anh học thuật (Nhấn "Hỏi AI" để phân tích sâu theo ngữ cảnh)';
      }

      if (!cancelled) {
        const finalRes: LookupResult = {
          meaningVi,
          ipa,
          pos,
          fromBank: false,
        };
        cacheRef.current.set(cacheKey, finalRes);
        setLookup(finalRes);
        setLoading(false);
      }
    };

    fetchExternal();

    return () => {
      cancelled = true;
    };
  }, [selectionState, geminiApiKey]);

  const handleSave = () => {
    if (!selectionState) return;
    saveWord({
      word: selectionState.text,
      ipa: lookup?.ipa,
      pos: lookup?.pos,
      meaningVi: lookup?.meaningVi || 'Cần ôn tập nghĩa theo ngữ cảnh',
      example: selectionState.contextSentence || lookup?.exampleEn,
      unit: lookup?.unit,
      source: 'selection',
    });
  };

  const handleAskAi = () => {
    if (!selectionState) return;
    const prompt = `Giải thích chi tiết từ/cụm từ "${selectionState.text}" trong ngữ cảnh học thuật CTD2 và gợi ý cách dùng/paraphrase ở trình độ C1.`;
    openAiTutorWithPrompt(prompt, selectionState.contextSentence);
    setSelectionState(null);
  };

  return (
    <AnimatePresence>
      {selectionState && (
        <motion.div
          ref={popupRef}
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
          className="z-50 w-[315px] rounded-2xl bg-white/98 backdrop-blur-md p-3.5 shadow-2xl shadow-emerald-950/20 border border-emerald-200 text-slate-800"
        >
          {/* Header Row: Selected Word + IPA + UK/US Audio */}
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-extrabold text-slate-900 break-words">
                  {selectionState.text}
                </span>
                {lookup?.pos && (
                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-600">
                    {lookup.pos}
                  </span>
                )}
                {lookup?.fromBank && (
                  <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                    CTD2 {lookup.unit ? `U${lookup.unit}` : ''}
                  </span>
                )}
              </div>
              {lookup?.ipa && (
                <div className="text-xs font-medium text-slate-500 mt-0.5">{lookup.ipa}</div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectionState(null)}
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
          <div className="rounded-xl bg-emerald-50/80 border border-emerald-100 px-3 py-2 mb-2.5">
            {loading ? (
              <div className="flex items-center gap-2 text-xs text-emerald-700 font-medium">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Đang dịch sang Tiếng Việt...</span>
              </div>
            ) : (
              <p className="text-xs font-semibold text-emerald-950 leading-relaxed">
                {lookup?.meaningVi}
              </p>
            )}
          </div>

          {/* Action Buttons: Save to My Wordbook + Ask AI */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleSave}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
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
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1.5 text-xs font-bold text-amber-800 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Hỏi AI câu này</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
