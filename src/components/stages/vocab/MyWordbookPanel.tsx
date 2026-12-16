import React, { useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Gamepad2,
  HelpCircle,
  Keyboard,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { VOCAB_ITEMS, type VocabItem } from '../../../data/vocabData';
import { useApp } from '../../../context/AppContext';
import { speakEnglish } from './speechUtils';

export interface WordbookCombinedEntry {
  item: VocabItem;
  origin: 'selection' | 'mistake' | 'manual';
  savedId?: string;
  mistakeId?: string;
}

interface MyWordbookPanelProps {
  entries: WordbookCombinedEntry[];
  onPracticeMode: (mode: 'flashcard' | 'typing' | 'listen' | 'matching') => void;
}

const STARTER_CORE_IDS = [
  'u2-03', // ergonomics
  'u2-05', // cognitive engineering
  'u2-09', // user experience
  'u4-04', // form follows function
  'u4-09', // biophilic spaces
  'u4-17', // asymmetrical composition
  'u6-08', // scope creep
  'u6-28', // earned value management
];

export function MyWordbookPanel({ entries, onPracticeMode }: MyWordbookPanelProps) {
  const {
    saveWord,
    removeSavedWord,
    resolveMistake,
    completeNode,
    openAiTutorWithPrompt,
  } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [newPos, setNewPos] = useState('n.');
  const [newMeaning, setNewMeaning] = useState('');
  const [newExample, setNewExample] = useState('');

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newMeaning.trim()) return;
    const matched = VOCAB_ITEMS.find(
      (v) => v.word.toLowerCase() === newWord.trim().toLowerCase()
    );
    saveWord({
      word: newWord.trim(),
      pos: newPos.trim() || matched?.pos || 'n.',
      ipa: matched?.ipa || '',
      meaningVi: newMeaning.trim(),
      example:
        newExample.trim() ||
        matched?.exampleEn ||
        `In academic discussions, ${newWord.trim()} plays an important role.`,
      unit: matched?.unit || 2,
      source: 'manual',
    });
    setNewWord('');
    setNewMeaning('');
    setNewExample('');
    setShowAddForm(false);
  };

  const handleSeedStarterWords = () => {
    const starterItems = VOCAB_ITEMS.filter((v) => STARTER_CORE_IDS.includes(v.id));
    const listToSave = starterItems.length > 0 ? starterItems : VOCAB_ITEMS.slice(0, 8);
    for (const it of listToSave) {
      saveWord({
        word: it.word,
        ipa: it.ipa,
        pos: it.pos,
        meaningVi: it.meaningVi,
        example: it.exampleEn,
        unit: it.unit,
        source: 'manual',
      });
    }
    completeNode('vocab-wordbook', 40);
  };

  return (
    <div className="space-y-4">
      {/* Header & 1-Click Practice Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50/90 via-white to-emerald-50/70 p-5 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-base font-extrabold text-slate-900 sm:text-lg">
            <BookMarked className="h-5 w-5 text-indigo-600" />
            Từ vựng của tôi ({entries.length} thuật ngữ)
          </div>
          <p className="text-xs text-slate-600">
            Tự động đồng bộ từ bạn <strong>bôi đen dịch nhanh</strong> trên mọi trang và các từ{' '}
            <strong>làm sai trong Quiz</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {entries.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => {
                  completeNode('vocab-wordbook', 40);
                  onPracticeMode('flashcard');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-indigo-700"
              >
                <Layers className="h-3.5 w-3.5" />
                Ôn Flashcard
              </button>
              <button
                type="button"
                onClick={() => {
                  completeNode('vocab-wordbook', 40);
                  onPracticeMode('typing');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-emerald-700"
              >
                <Keyboard className="h-3.5 w-3.5" />
                Gõ từ
              </button>
              {entries.length >= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    completeNode('vocab-wordbook', 40);
                    onPracticeMode('matching');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50"
                >
                  <Gamepad2 className="h-3.5 w-3.5" />
                  Ghép cặp
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm từ
          </button>
        </div>
      </div>

      {/* Inline Add Custom Word Form */}
      {showAddForm && (
        <form
          onSubmit={handleManualAdd}
          className="grid grid-cols-1 gap-2.5 rounded-2xl border border-indigo-200 bg-white p-4 shadow-xs sm:grid-cols-12"
        >
          <input
            type="text"
            required
            value={newWord}
            onChange={(e) => setNewWord(e.target.value)}
            placeholder="Thuật ngữ tiếng Anh (VD: scope creep)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-500 sm:col-span-3"
          />
          <input
            type="text"
            value={newPos}
            onChange={(e) => setNewPos(e.target.value)}
            placeholder="Từ loại (n., v., adj.)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-500 sm:col-span-2"
          />
          <input
            type="text"
            required
            value={newMeaning}
            onChange={(e) => setNewMeaning(e.target.value)}
            placeholder="Nghĩa Tiếng Việt chuyên ngành"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-500 sm:col-span-4"
          />
          <input
            type="text"
            value={newExample}
            onChange={(e) => setNewExample(e.target.value)}
            placeholder="Câu ví dụ (tuỳ chọn)"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500 sm:col-span-3"
          />
          <div className="flex justify-end gap-2 sm:col-span-12">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100"
            >
              Huỷ
            </button>
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
            >
              Lưu vào Sổ từ
            </button>
          </div>
        </form>
      )}

      {/* Empty State */}
      {entries.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-indigo-200 bg-white p-8 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-indigo-500" />
          <h3 className="mt-3 text-lg font-extrabold text-slate-900">
            Sổ từ cá nhân đang sẵn sàng đón từ mới!
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
            Bôi đen bất kỳ từ tiếng Anh nào khi đọc bài, bấm biểu tượng <strong>★ Lưu sổ từ</strong>{' '}
            trên Flashcard, hoặc làm Quiz — các từ khó sẽ tự động hội tụ tại đây để bạn ôn 1-click.
          </p>
          <button
            type="button"
            onClick={handleSeedStarterWords}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Sparkles className="h-4 w-4" />
            Nạp nhanh 8 từ Trọng tâm U2-4-6 hay ra thi KTHP
          </button>
        </div>
      ) : (
        /* Word Cards Grid */
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => {
            const { item, origin, savedId, mistakeId } = entry;
            return (
              <div
                key={`${item.id}-${origin}`}
                className="flex flex-col justify-between rounded-2xl border border-indigo-100 bg-white p-4 shadow-2xs transition hover:border-indigo-300"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                        Unit {item.unit}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {item.pos}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          origin === 'selection'
                            ? 'bg-emerald-100 text-emerald-800'
                            : origin === 'mistake'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {origin === 'selection'
                          ? 'Bôi đen lưu nhanh'
                          : origin === 'mistake'
                            ? 'Từ làm sai Quiz'
                            : 'Đã đánh dấu ★'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakEnglish(item.word, 'en-GB')}
                        title="Phát âm UK"
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        UK
                      </button>
                      <button
                        type="button"
                        onClick={() => speakEnglish(item.word, 'en-US')}
                        title="Phát âm US"
                        className="inline-flex items-center gap-0.5 rounded-lg bg-indigo-50 px-2 py-1 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100"
                      >
                        <Volume2 className="h-3 w-3" />
                        US
                      </button>
                    </div>
                  </div>

                  <div className="mt-2.5">
                    <div className="flex items-baseline gap-2">
                      <h4 className="text-base font-extrabold text-slate-900">{item.word}</h4>
                      {item.ipa && (
                        <span className="font-mono text-xs text-indigo-600">{item.ipa}</span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-bold text-emerald-800 sm:text-sm">
                      {item.meaningVi}
                    </p>
                    {item.exampleEn && (
                      <p className="mt-1.5 rounded-xl bg-slate-50 p-2.5 text-xs italic text-slate-600">
                        &ldquo;{item.exampleEn}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      openAiTutorWithPrompt(
                        `Đặt 2 câu học thuật Band C1 với từ "${item.word}" (${item.meaningVi}) và chỉ ra lỗi sai sinh viên hay mắc khi dùng từ này.`,
                        item.exampleEn
                      )
                    }
                    className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:underline"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    Hỏi AI mở rộng
                  </button>

                  <div className="flex items-center gap-2">
                    {mistakeId && (
                      <button
                        type="button"
                        onClick={() => resolveMistake(mistakeId)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Đã nhớ lỗi sai
                      </button>
                    )}
                    {savedId && (
                      <button
                        type="button"
                        onClick={() => removeSavedWord(savedId)}
                        title="Xoá khỏi sổ từ"
                        className="inline-flex items-center gap-1 rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
