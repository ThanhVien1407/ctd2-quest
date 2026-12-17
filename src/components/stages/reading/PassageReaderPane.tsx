import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Clock,
  Eraser,
  Highlighter,
  MousePointerClick,
  Sparkles,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import type { ReadingParagraph, ReadingPassage } from '../../../data/readingData';

export type HighlightColor = 'yellow' | 'emerald' | 'sky';
export type HighlightTool = 'off' | HighlightColor | 'eraser';
export type ReaderFontSize = 'sm' | 'md' | 'lg';

export interface HighlightSpan {
  start: number;
  end: number;
  color: HighlightColor;
}

export interface EvidenceTarget {
  paragraphRef: string;
  quote?: string;
  label?: string;
  nonce: number;
}

interface PassageReaderPaneProps {
  passage: ReadingPassage;
  activeEvidence: EvidenceTarget | null;
  onClearEvidence: () => void;
}

type PassageHighlightsMap = Record<string, Record<string, HighlightSpan[]>>;

const HIGHLIGHTS_STORAGE_KEY = 'ctd2_reading_highlights_v1';

const COLOR_STYLES: Record<
  HighlightColor,
  {
    labelVi: string;
    swatchBg: string;
    activeRing: string;
    markClass: string;
  }
> = {
  yellow: {
    labelVi: 'Vàng',
    swatchBg: 'bg-amber-300',
    activeRing: 'ring-2 ring-amber-500 bg-amber-50 text-amber-900 border-amber-300',
    markClass: 'bg-amber-200/85 text-slate-900 rounded-xs px-0.5 box-decoration-clone',
  },
  emerald: {
    labelVi: 'Xanh lá',
    swatchBg: 'bg-emerald-300',
    activeRing: 'ring-2 ring-emerald-500 bg-emerald-50 text-emerald-900 border-emerald-300',
    markClass: 'bg-emerald-200/85 text-slate-900 rounded-xs px-0.5 box-decoration-clone',
  },
  sky: {
    labelVi: 'Xanh dương',
    swatchBg: 'bg-sky-300',
    activeRing: 'ring-2 ring-sky-500 bg-sky-50 text-sky-900 border-sky-300',
    markClass: 'bg-sky-200/85 text-slate-900 rounded-xs px-0.5 box-decoration-clone',
  },
};

const FONT_SIZE_CLASSES: Record<ReaderFontSize, { label: string; bodyClass: string }> = {
  sm: { label: 'A-', bodyClass: 'text-[14px] leading-[1.75]' },
  md: { label: 'A', bodyClass: 'text-[15.5px] leading-[1.82]' },
  lg: { label: 'A+', bodyClass: 'text-[17px] leading-[1.9]' },
};

function loadStoredHighlights(): PassageHighlightsMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(HIGHLIGHTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as PassageHighlightsMap) : {};
  } catch {
    return {};
  }
}

function mergeHighlightSpan(existing: HighlightSpan[], next: HighlightSpan): HighlightSpan[] {
  if (next.end <= next.start) return existing;
  const result: HighlightSpan[] = [];

  for (const seg of existing) {
    if (seg.end <= next.start || seg.start >= next.end) {
      result.push(seg);
    } else {
      if (seg.start < next.start) {
        result.push({ start: seg.start, end: next.start, color: seg.color });
      }
      if (seg.end > next.end) {
        result.push({ start: next.end, end: seg.end, color: seg.color });
      }
    }
  }

  result.push(next);
  result.sort((a, b) => a.start - b.start);

  // Merge adjacent segments of identical color
  const coalesced: HighlightSpan[] = [];
  for (const seg of result) {
    const prev = coalesced[coalesced.length - 1];
    if (prev && prev.color === seg.color && prev.end === seg.start) {
      prev.end = seg.end;
    } else {
      coalesced.push({ ...seg });
    }
  }
  return coalesced;
}

function findEvidenceRanges(text: string, quote?: string): Array<{ start: number; end: number }> {
  if (!quote) return [];
  const lowerText = text.toLowerCase();
  const fragments = quote
    .split(/\.{3}|…/)
    .map((f) => f.trim())
    .filter((f) => f.length >= 8);

  const ranges: Array<{ start: number; end: number }> = [];
  for (const frag of fragments) {
    const idx = lowerText.indexOf(frag.toLowerCase());
    if (idx !== -1) {
      ranges.push({ start: idx, end: idx + frag.length });
    }
  }
  return ranges;
}

function renderSegmentedParagraphText(
  text: string,
  userSpans: HighlightSpan[],
  evidenceRanges: Array<{ start: number; end: number }>,
  tool: HighlightTool,
  onRemoveSpan: (spanStart: number) => void
): React.ReactNode {
  if (userSpans.length === 0 && evidenceRanges.length === 0) {
    return text;
  }

  // Build sorted unique cut boundaries so textContent stays 100% identical to `text`
  const pointsSet = new Set<number>([0, text.length]);
  for (const s of userSpans) {
    pointsSet.add(Math.max(0, Math.min(text.length, s.start)));
    pointsSet.add(Math.max(0, Math.min(text.length, s.end)));
  }
  for (const e of evidenceRanges) {
    pointsSet.add(Math.max(0, Math.min(text.length, e.start)));
    pointsSet.add(Math.max(0, Math.min(text.length, e.end)));
  }
  const points = Array.from(pointsSet).sort((a, b) => a - b);

  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const segStart = points[i];
    const segEnd = points[i + 1];
    if (segEnd <= segStart) continue;

    const slice = text.slice(segStart, segEnd);
    const matchingHighlight = userSpans.find((s) => s.start <= segStart && s.end >= segEnd);
    const isEvidence = evidenceRanges.some((e) => e.start <= segStart && e.end >= segEnd);

    if (!matchingHighlight && !isEvidence) {
      nodes.push(<React.Fragment key={`t-${segStart}`}>{slice}</React.Fragment>);
      continue;
    }

    const highlightClass = matchingHighlight ? COLOR_STYLES[matchingHighlight.color].markClass : '';
    const evidenceClass = isEvidence
      ? 'underline decoration-emerald-500 decoration-2 underline-offset-4 bg-emerald-100/90 text-emerald-950 font-medium rounded-xs px-0.5'
      : '';
    const removable = Boolean(matchingHighlight && tool !== 'off');

    nodes.push(
      <mark
        key={`m-${segStart}`}
        onClick={
          matchingHighlight && tool !== 'off'
            ? (ev) => {
                ev.stopPropagation();
                onRemoveSpan(matchingHighlight.start);
              }
            : undefined
        }
        title={
          removable
            ? 'Nhấn để xóa vùng tô sáng này'
            : isEvidence
            ? 'Dẫn chứng đáp án trong bài đọc'
            : undefined
        }
        className={`${highlightClass} ${evidenceClass} ${
          removable ? 'cursor-pointer hover:opacity-75 transition-opacity' : ''
        }`}
      >
        {slice}
      </mark>
    );
  }

  return nodes;
}

export function PassageReaderPane({
  passage,
  activeEvidence,
  onClearEvidence,
}: PassageReaderPaneProps) {
  const [tool, setTool] = useState<HighlightTool>('off');
  const [fontSize, setFontSize] = useState<ReaderFontSize>('md');
  const [allHighlights, setAllHighlights] = useState<PassageHighlightsMap>(() =>
    loadStoredHighlights()
  );
  const paraCardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(HIGHLIGHTS_STORAGE_KEY, JSON.stringify(allHighlights));
    } catch {
      // Ignore localStorage quota errors
    }
  }, [allHighlights]);

  useEffect(() => {
    if (!activeEvidence) return;
    const targetEl = paraCardRefs.current[activeEvidence.paragraphRef];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeEvidence]);

  const passageHighlights = useMemo(
    () => allHighlights[passage.id] || {},
    [allHighlights, passage.id]
  );

  const totalHighlightCount = useMemo(
    () => Object.values(passageHighlights).reduce((sum, list) => sum + list.length, 0),
    [passageHighlights]
  );

  const totalWordCount = useMemo(() => {
    const joined = passage.paragraphs.map((p) => p.text).join(' ');
    return joined.trim().split(/\s+/).filter(Boolean).length;
  }, [passage.paragraphs]);

  const handleParagraphMouseUp = useCallback(
    (paragraph: ReadingParagraph, containerEl: HTMLDivElement | null) => {
      if (tool === 'off' || tool === 'eraser' || !containerEl) return;
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;

      const range = sel.getRangeAt(0);
      if (
        !containerEl.contains(range.startContainer) ||
        !containerEl.contains(range.endContainer)
      ) {
        return;
      }

      const preRange = document.createRange();
      preRange.selectNodeContents(containerEl);
      preRange.setEnd(range.startContainer, range.startOffset);
      const rawStart = preRange.toString().length;
      const rawSelected = range.toString();
      const rawEnd = rawStart + rawSelected.length;

      // Trim leading/trailing whitespace against paragraph.text
      let start = Math.max(0, Math.min(paragraph.text.length, rawStart));
      let end = Math.max(start, Math.min(paragraph.text.length, rawEnd));
      while (start < end && /\s/.test(paragraph.text[start])) start += 1;
      while (end > start && /\s/.test(paragraph.text[end - 1])) end -= 1;

      if (end - start < 2) return;

      setAllHighlights((prev) => {
        const currentPassageMap = prev[passage.id] || {};
        const currentParaList = currentPassageMap[paragraph.id] || [];
        const updatedList = mergeHighlightSpan(currentParaList, {
          start,
          end,
          color: tool,
        });
        return {
          ...prev,
          [passage.id]: {
            ...currentPassageMap,
            [paragraph.id]: updatedList,
          },
        };
      });

      sel.removeAllRanges();
    },
    [passage.id, tool]
  );

  const handleRemoveSpan = useCallback(
    (paragraphId: string, spanStart: number) => {
      setAllHighlights((prev) => {
        const currentPassageMap = prev[passage.id] || {};
        const currentParaList = currentPassageMap[paragraphId] || [];
        const nextList = currentParaList.filter((s) => s.start !== spanStart);
        return {
          ...prev,
          [passage.id]: {
            ...currentPassageMap,
            [paragraphId]: nextList,
          },
        };
      });
    },
    [passage.id]
  );

  const handleClearPassageHighlights = useCallback(() => {
    setAllHighlights((prev) => {
      if (!prev[passage.id]) return prev;
      const copy = { ...prev };
      delete copy[passage.id];
      return copy;
    });
  }, [passage.id]);

  const isHighlighterActive = tool !== 'off';

  return (
    <section className="flex flex-col rounded-2xl bg-white border border-emerald-200/90 shadow-md shadow-emerald-950/5 overflow-hidden h-[calc(100dvh-172px)] min-h-[420px] lg:h-[calc(100vh-146px)] lg:min-h-[440px]">
      {/* Sticky Top Reader Toolbar */}
      <div className="border-b border-emerald-100 bg-gradient-to-r from-emerald-50/90 via-white to-teal-50/60 px-3.5 py-2 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white tracking-wide">
              <BookOpen className="w-3 h-3" />
              <span>{passage.code}</span>
            </span>
            <span className="rounded-full bg-emerald-100/80 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
              {passage.sourceBadge}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
              <Clock className="w-3 h-3 text-emerald-600" />
              <span>{totalWordCount} words • ~{passage.estimatedMinutes} phút</span>
            </span>
          </div>

          {/* Font-Size Toggle */}
          <div
            className="inline-flex items-center rounded-xl bg-slate-100 p-0.5 border border-slate-200"
            role="group"
            aria-label="Cỡ chữ bài đọc"
          >
            <Type className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
            {(['sm', 'md', 'lg'] as ReaderFontSize[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontSize(sz)}
                className={`rounded-lg px-2 py-0.5 text-xs font-extrabold transition-all cursor-pointer ${
                  fontSize === sz
                    ? 'bg-white text-emerald-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {FONT_SIZE_CLASSES[sz].label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Highlighter Pen Toolbar */}
        <div
          data-no-selection-popup="true"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50/90 border border-slate-200/80 px-2.5 py-1.5"
        >
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Smart Lookup Mode (Pen OFF - Default) */}
            <button
              type="button"
              onClick={() => setTool('off')}
              title="Tắt bút dạ quang — Bôi đen từ bất kỳ để dịch nhanh & nghe phát âm IPA"
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-bold border transition-all cursor-pointer ${
                tool === 'off'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
              }`}
            >
              <MousePointerClick className="w-3.5 h-3.5" />
              <span>Tra từ AI</span>
            </button>

            <span className="h-4 w-px bg-slate-200 mx-0.5" />

            {/* 3 Highlighter Colors */}
            {(['yellow', 'emerald', 'sky'] as HighlightColor[]).map((color) => {
              const cfg = COLOR_STYLES[color];
              const isSelected = tool === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => setTool((prev) => (prev === color ? 'off' : color))}
                  title={`Bút dạ quang ${cfg.labelVi}`}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? cfg.activeRing
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Highlighter className="w-3 h-3" />
                  <span className={`w-2.5 h-2.5 rounded-full ${cfg.swatchBg} ring-1 ring-black/10`} />
                  <span className="hidden sm:inline">{cfg.labelVi}</span>
                </button>
              );
            })}

            {/* Eraser Mode */}
            {totalHighlightCount > 0 && (
              <button
                type="button"
                onClick={() => setTool((prev) => (prev === 'eraser' ? 'off' : 'eraser'))}
                title="Chế độ tẩy — Nhấn vào vùng đã tô để xóa lẻ"
                className={`inline-flex items-center gap-1 rounded-xl px-2 py-1 text-xs font-bold border transition-all cursor-pointer ${
                  tool === 'eraser'
                    ? 'bg-rose-50 text-rose-700 border-rose-300 ring-2 ring-rose-400'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tẩy</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {totalHighlightCount > 0 && (
              <button
                type="button"
                onClick={handleClearPassageHighlights}
                className="inline-flex items-center gap-1 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 px-2 py-1 text-[11px] font-bold text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Xóa ({totalHighlightCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Crisp Status Micro-Banner */}
        <div className="flex items-center justify-between gap-2 text-[11px]">
          {tool === 'off' ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>Bôi đen từ/cụm từ tiếng Anh bất kỳ để dịch nhanh, nghe IPA & lưu sổ từ</span>
            </span>
          ) : tool === 'eraser' ? (
            <span className="inline-flex items-center gap-1.5 text-rose-700 font-semibold">
              <Eraser className="w-3 h-3 shrink-0" />
              <span>Đang bật Tẩy: Nhấn trực tiếp vào đoạn đã tô màu để xóa</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-amber-800 font-semibold">
              <Highlighter className="w-3 h-3 shrink-0" />
              <span>
                Đang bật Bút dạ quang ({COLOR_STYLES[tool].labelVi}) — Quét chọn văn bản để tô sáng, nhấn lại để xóa
              </span>
            </span>
          )}

          {activeEvidence && (
            <button
              type="button"
              onClick={onClearEvidence}
              className="inline-flex items-center gap-1 rounded-full bg-emerald-100 hover:bg-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800 transition-colors cursor-pointer shrink-0"
            >
              <span>Đoạn [{activeEvidence.paragraphRef}]</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Academic Passage Body */}
      <div
        data-highlighter-active={isHighlighterActive ? 'true' : 'false'}
        className={`flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6 space-y-5 ${
          isHighlighterActive ? 'selection:bg-emerald-200/70' : ''
        }`}
      >
        {/* Passage Title Header */}
        <header className="border-b border-slate-100 pb-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
            {passage.title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500">
            {passage.subtitleVi}
          </p>
        </header>

        {/* Paragraphs List */}
        <div className="space-y-4">
          {passage.paragraphs.map((para) => {
            const isTargetPara = activeEvidence?.paragraphRef === para.id;
            const paraSpans = passageHighlights[para.id] || [];
            const evidenceRanges = isTargetPara
              ? findEvidenceRanges(para.text, activeEvidence?.quote)
              : [];

            return (
              <article
                key={para.id}
                ref={(el) => {
                  paraCardRefs.current[para.id] = el;
                }}
                className={`group rounded-2xl p-4 transition-all duration-300 border ${
                  isTargetPara
                    ? 'bg-emerald-50/75 border-emerald-400 ring-2 ring-emerald-300/70 shadow-sm'
                    : 'bg-slate-50/45 hover:bg-slate-50/80 border-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      data-no-selection-popup="true"
                      className={`inline-flex items-center justify-center rounded-lg px-2 py-0.5 text-xs font-extrabold shrink-0 ${
                        isTargetPara
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      [{para.id}]
                    </span>
                    {para.heading && (
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 truncate">
                        {para.heading}
                      </h3>
                    )}
                  </div>

                  {isTargetPara && (
                    <span
                      data-no-selection-popup="true"
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white shrink-0"
                    >
                      {activeEvidence?.label || 'Dẫn chứng đáp án'}
                    </span>
                  )}
                </div>

                {/* Pure Paragraph Text Container (invariant textContent === para.text) */}
                <div
                  data-para-text-id={para.id}
                  onMouseUp={(e) => handleParagraphMouseUp(para, e.currentTarget)}
                  className={`text-slate-800 font-normal whitespace-pre-line ${
                    FONT_SIZE_CLASSES[fontSize].bodyClass
                  } ${tool !== 'off' && tool !== 'eraser' ? 'cursor-text' : ''}`}
                >
                  {renderSegmentedParagraphText(
                    para.text,
                    paraSpans,
                    evidenceRanges,
                    tool,
                    (spanStart) => handleRemoveSpan(para.id, spanStart)
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {passage.academicSource && (
          <footer className="pt-2 border-t border-slate-100 text-[11px] italic text-slate-400">
            {passage.academicSource}
          </footer>
        )}
      </div>
    </section>
  );
}
