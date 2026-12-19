import {
  VOCAB_CONTEXT_QUESTIONS,
  VOCAB_ITEMS,
  type VocabContextQuestion,
  type VocabItem,
} from '../../../data/vocabData';
import type { DuelQuestion, DuelQuestionCategory } from './duelTypes';

/**
 * Deterministic 32-bit PRNG (Mulberry32) so Host & Guest generate the EXACT same
 * 10 non-repeating questions and A/B/C/D option order from a shared numeric seed.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function nextRandom(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function conciseMeaningVi(raw: string, maxLen = 78): string {
  const cleaned = raw.trim();
  if (cleaned.length <= maxLen) return cleaned;

  // Prefer splitting at semicolon if the first segment is substantial and clear
  const semiParts = cleaned.split(';').map((s) => s.trim()).filter(Boolean);
  if (semiParts.length > 1 && semiParts[0].length >= 10 && semiParts[0].length <= maxLen) {
    return semiParts[0];
  }

  const sliced = cleaned.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

function normalizeToken(s: string): string {
  return s.trim().toLowerCase();
}

interface RawDuelTemplate {
  id: string;
  unit: number;
  isCoreExamUnit: boolean;
  category: DuelQuestionCategory;
  categoryLabel: string;
  prompt: string;
  subPrompt?: string;
  targetKey: string;
  targetWord: string;
  explanationVi: string;
  vocabItem?: VocabItem;
  contextQuestion?: VocabContextQuestion;
}

// Pre-filter concise LMS/Core context questions ideal for a 10-second speed duel
const SPEED_CONTEXT_QUESTIONS: VocabContextQuestion[] = VOCAB_CONTEXT_QUESTIONS.filter(
  (q) =>
    Array.isArray(q.options) &&
    q.options.length === 4 &&
    q.correctIndex >= 0 &&
    q.correctIndex < 4 &&
    q.prompt.trim().length <= 180
);

// Pool of clean primary synonyms across VOCAB_ITEMS for fast synonym distractors
const ITEMS_WITH_SYNONYMS: Array<{ item: VocabItem; primarySynonym: string }> = VOCAB_ITEMS.filter(
  (item) => Array.isArray(item.synonyms) && item.synonyms.length > 0 && item.synonyms[0].trim().length > 0
).map((item) => ({
  item,
  primarySynonym: item.synonyms![0].trim(),
}));

function buildTemplates(): {
  contextTemplates: RawDuelTemplate[];
  enToViTemplates: RawDuelTemplate[];
  viToEnTemplates: RawDuelTemplate[];
  synonymTemplates: RawDuelTemplate[];
} {
  const contextTemplates: RawDuelTemplate[] = SPEED_CONTEXT_QUESTIONS.map((q) => ({
    id: `ctx-${q.id}`,
    unit: q.unit,
    isCoreExamUnit: Boolean(q.isCoreExamUnit),
    category: 'context-cloze',
    categoryLabel: q.source === 'Core U2-4-6' ? 'Trọng tâm KTHP' : 'Ngữ cảnh LMS',
    prompt: q.prompt.trim(),
    subPrompt: `Unit ${q.unit}${q.isCoreExamUnit ? ' ★ Trọng tâm' : ''} • Điền từ tốc độ`,
    targetKey: normalizeToken(q.targetWord || q.correctAnswer || q.id),
    targetWord: q.targetWord || q.correctAnswer,
    explanationVi: q.explanationVi,
    contextQuestion: q,
  }));

  const enToViTemplates: RawDuelTemplate[] = VOCAB_ITEMS.map((item) => ({
    id: `envi-${item.id}`,
    unit: item.unit,
    isCoreExamUnit: Boolean(item.isCoreExamUnit),
    category: 'en-to-vi',
    categoryLabel: ' Anh → Việt',
    prompt: `Nghĩa chuẩn của "${item.word}" là gì?`,
    subPrompt: `${item.pos} • ${item.ipa} • Unit ${item.unit}${item.isCoreExamUnit ? ' ★' : ''}`,
    targetKey: normalizeToken(item.word),
    targetWord: item.word,
    explanationVi: `${item.word} (${item.pos}): ${item.meaningVi}`,
    vocabItem: item,
  }));

  const viToEnTemplates: RawDuelTemplate[] = VOCAB_ITEMS.map((item) => ({
    id: `vien-${item.id}`,
    unit: item.unit,
    isCoreExamUnit: Boolean(item.isCoreExamUnit),
    category: 'vi-to-en',
    categoryLabel: 'Việt → Anh',
    prompt: `Thuật ngữ nào mang nghĩa: "${conciseMeaningVi(item.meaningVi, 84)}"?`,
    subPrompt: `Từ loại: ${item.pos} • Unit ${item.unit}${item.isCoreExamUnit ? ' ★' : ''}`,
    targetKey: normalizeToken(item.word),
    targetWord: item.word,
    explanationVi: `"${item.word}" (${item.ipa}) có nghĩa là: ${item.meaningVi}`,
    vocabItem: item,
  }));

  const synonymTemplates: RawDuelTemplate[] = ITEMS_WITH_SYNONYMS.map(({ item, primarySynonym }) => ({
    id: `syn-${item.id}`,
    unit: item.unit,
    isCoreExamUnit: Boolean(item.isCoreExamUnit),
    category: 'synonym',
    categoryLabel: 'Từ đồng nghĩa',
    prompt: `Từ/cụm nào đồng nghĩa (synonym) sát nhất với "${item.word}"?`,
    subPrompt: `${item.pos} • ${conciseMeaningVi(item.meaningVi, 62)} • Unit ${item.unit}`,
    targetKey: normalizeToken(item.word),
    targetWord: item.word,
    explanationVi: `"${item.word}" đồng nghĩa với "${primarySynonym}" (${item.meaningVi}).`,
    vocabItem: item,
  }));

  return {
    contextTemplates,
    enToViTemplates,
    viToEnTemplates,
    synonymTemplates,
  };
}

const TEMPLATE_BUCKETS = buildTemplates();

export const DUEL_BANK_STATS = {
  vocabCount: VOCAB_ITEMS.length,
  lmsMcqCount: VOCAB_CONTEXT_QUESTIONS.length,
  speedQuestionPoolSize:
    TEMPLATE_BUCKETS.contextTemplates.length +
    TEMPLATE_BUCKETS.enToViTemplates.length +
    TEMPLATE_BUCKETS.viToEnTemplates.length +
    TEMPLATE_BUCKETS.synonymTemplates.length,
};

function pickDistinctDistractorMeanings(
  target: VocabItem,
  rng: () => number
): [string, string, string] {
  const correctText = conciseMeaningVi(target.meaningVi);
  const used = new Set<string>([normalizeToken(correctText)]);

  // Prefer same unit or same POS first for smart academic distractors, then fallback to full bank
  const preferredPool = seededShuffle(
    VOCAB_ITEMS.filter((it) => it.id !== target.id && (it.unit === target.unit || it.pos === target.pos)),
    rng
  );
  const fallbackPool = seededShuffle(VOCAB_ITEMS, rng);

  const picked: string[] = [];
  for (const candidate of [...preferredPool, ...fallbackPool]) {
    if (candidate.id === target.id) continue;
    const text = conciseMeaningVi(candidate.meaningVi);
    const key = normalizeToken(text);
    if (!text || used.has(key)) continue;
    used.add(key);
    picked.push(text);
    if (picked.length === 3) break;
  }

  while (picked.length < 3) {
    picked.push(`Khái niệm khác (Unit ${((target.unit + picked.length) % 6) + 1})`);
  }

  return [picked[0], picked[1], picked[2]];
}

function pickDistinctDistractorWords(
  target: VocabItem,
  rng: () => number
): [string, string, string] {
  const used = new Set<string>([normalizeToken(target.word)]);
  const preferredPool = seededShuffle(
    VOCAB_ITEMS.filter((it) => it.id !== target.id && (it.unit === target.unit || it.pos === target.pos)),
    rng
  );
  const fallbackPool = seededShuffle(VOCAB_ITEMS, rng);

  const picked: string[] = [];
  for (const candidate of [...preferredPool, ...fallbackPool]) {
    const word = candidate.word.trim();
    const key = normalizeToken(word);
    if (!word || used.has(key)) continue;
    used.add(key);
    picked.push(word);
    if (picked.length === 3) break;
  }

  while (picked.length < 3) {
    picked.push(`term-${picked.length + 1}`);
  }

  return [picked[0], picked[1], picked[2]];
}

function pickDistinctDistractorSynonyms(
  target: VocabItem,
  correctSyn: string,
  rng: () => number
): [string, string, string] {
  const targetSynonyms = new Set<string>(
    [target.word, correctSyn, ...(target.synonyms ?? [])].map(normalizeToken)
  );
  const pool = seededShuffle(ITEMS_WITH_SYNONYMS, rng);

  const picked: string[] = [];
  for (const entry of pool) {
    if (entry.item.id === target.id) continue;
    const cand = entry.primarySynonym;
    const key = normalizeToken(cand);
    if (!cand || targetSynonyms.has(key)) continue;
    targetSynonyms.add(key);
    picked.push(cand);
    if (picked.length === 3) break;
  }

  while (picked.length < 3) {
    picked.push(`academic phrase ${picked.length + 1}`);
  }

  return [picked[0], picked[1], picked[2]];
}

function materializeDuelQuestion(tpl: RawDuelTemplate, rng: () => number): DuelQuestion {
  let rawOptions: [string, string, string, string];
  let correctText: string;

  if (tpl.category === 'context-cloze' && tpl.contextQuestion) {
    const q = tpl.contextQuestion;
    correctText = q.options[q.correctIndex];
    rawOptions = [q.options[0], q.options[1], q.options[2], q.options[3]];
  } else if (tpl.category === 'en-to-vi' && tpl.vocabItem) {
    correctText = conciseMeaningVi(tpl.vocabItem.meaningVi);
    const [d1, d2, d3] = pickDistinctDistractorMeanings(tpl.vocabItem, rng);
    rawOptions = [correctText, d1, d2, d3];
  } else if (tpl.category === 'vi-to-en' && tpl.vocabItem) {
    correctText = tpl.vocabItem.word.trim();
    const [d1, d2, d3] = pickDistinctDistractorWords(tpl.vocabItem, rng);
    rawOptions = [correctText, d1, d2, d3];
  } else if (tpl.category === 'synonym' && tpl.vocabItem) {
    correctText = (tpl.vocabItem.synonyms?.[0] ?? tpl.vocabItem.word).trim();
    const [d1, d2, d3] = pickDistinctDistractorSynonyms(tpl.vocabItem, correctText, rng);
    rawOptions = [correctText, d1, d2, d3];
  } else {
    correctText = tpl.targetWord;
    rawOptions = [correctText, 'Option B', 'Option C', 'Option D'];
  }

  // Deterministic option order shuffle so A/B/C/D positions are uniform & synced across 1v1 peers
  const indexed = rawOptions.map((text, idx) => ({
    text,
    isCorrect:
      tpl.category === 'context-cloze' && tpl.contextQuestion
        ? idx === tpl.contextQuestion.correctIndex
        : idx === 0,
  }));
  const shuffled = seededShuffle(indexed, rng);
  const correctIndex = Math.max(
    0,
    shuffled.findIndex((entry) => entry.isCorrect)
  );

  return {
    id: tpl.id,
    unit: tpl.unit,
    isCoreExamUnit: tpl.isCoreExamUnit,
    category: tpl.category,
    categoryLabel: tpl.categoryLabel.trim(),
    prompt: tpl.prompt,
    subPrompt: tpl.subPrompt,
    options: [shuffled[0].text, shuffled[1].text, shuffled[2].text, shuffled[3].text],
    correctIndex,
    explanationVi: tpl.explanationVi,
    targetWord: tpl.targetWord,
  };
}

/**
 * Deterministic Seeded Deck Builder:
 * Given `seed`, produces `count` (default 10) non-repeating crisp 4-option CTD2 speed questions
 * with balanced types (LMS context cloze, EN->VI, VI->EN, Synonym) and identical A/B/C/D order.
 */
export function buildDuelDeck(seed: number, count = 10): DuelQuestion[] {
  const safeSeed = Number.isFinite(seed) ? Math.floor(Math.abs(seed)) || 1 : 1;
  const rng = mulberry32(safeSeed);

  const ctxShuffled = seededShuffle(TEMPLATE_BUCKETS.contextTemplates, rng);
  const enViShuffled = seededShuffle(TEMPLATE_BUCKETS.enToViTemplates, rng);
  const viEnShuffled = seededShuffle(TEMPLATE_BUCKETS.viToEnTemplates, rng);
  const synShuffled = seededShuffle(TEMPLATE_BUCKETS.synonymTemplates, rng);

  const selectedTemplates: RawDuelTemplate[] = [];
  const usedTargetKeys = new Set<string>();
  const usedTemplateIds = new Set<string>();

  const takeFromBucket = (bucket: RawDuelTemplate[], quota: number) => {
    let added = 0;
    for (const tpl of bucket) {
      if (added >= quota || selectedTemplates.length >= count) break;
      if (usedTemplateIds.has(tpl.id) || usedTargetKeys.has(tpl.targetKey)) continue;
      usedTemplateIds.add(tpl.id);
      usedTargetKeys.add(tpl.targetKey);
      selectedTemplates.push(tpl);
      added += 1;
    }
  };

  // Balanced 10-question PencilTest speed duel mix:
  // 4 LMS/Core Context MCQs + 3 EN->VI + 2 VI->EN + 1 Synonym (scaled proportionally if count !== 10)
  const qCtx = Math.max(1, Math.round(count * 0.4));
  const qEnVi = Math.max(1, Math.round(count * 0.3));
  const qViEn = Math.max(1, Math.round(count * 0.2));
  const qSyn = Math.max(0, count - qCtx - qEnVi - qViEn);

  takeFromBucket(ctxShuffled, qCtx);
  takeFromBucket(enViShuffled, qEnVi);
  takeFromBucket(viEnShuffled, qViEn);
  takeFromBucket(synShuffled, qSyn);

  // Fill any remaining slots if count > quotas
  if (selectedTemplates.length < count) {
    takeFromBucket(
      seededShuffle([...ctxShuffled, ...enViShuffled, ...viEnShuffled, ...synShuffled], rng),
      count - selectedTemplates.length
    );
  }

  // Shuffle the order of the 10 selected templates so categories interleave excitingly
  const orderedTemplates = seededShuffle(selectedTemplates, rng);

  return orderedTemplates.map((tpl) => materializeDuelQuestion(tpl, rng));
}
