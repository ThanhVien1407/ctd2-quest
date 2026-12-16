import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bot,
  Check,
  Cpu,
  KeyRound,
  Loader2,
  MessageSquareText,
  Send,
  Settings,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useAiTutorBridge, useApp } from '../../context/AppContext';
import { VOCAB_ITEMS, type VocabItem } from '../../data/vocabData';
import { LeafyMascot } from '../mascot/LeafyMascot';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  contextSnippet?: string;
  modeTag?: 'Gemini 2.5' | 'Local CTD2 Engine';
}

const CTD2_SYSTEM_PROMPT = `Bạn là Leafy AI Tutor — Trợ lý Học thuật chuyên sâu môn Tiếng Anh Chuyên Ngành CTD2 của Đại học Kinh tế TP.HCM (UEH).
Kiến thức cốt lõi bắt buộc tuân thủ:
1. Cấu trúc đề thi Kết thúc học phần (KTHP) CTD2 UEH (100 điểm):
   - Phần Trắc nghiệm khách quan L_V_R (70 / 100 điểm):
     + Part 1 Listening: Trọng tâm Units 2, 4, 6 & bài nghe LMS (Note Completion chú ý giới hạn từ như ONE WORD ONLY, MCQ).
     + Part 2 Vocabulary: Bao phủ Units 1–6 (đặc biệt trọng tâm Units 2, 4, 6).
     + Part 3 Reading: Trọng tâm Units 1, 3, 5 & bài đọc LMS (ví dụ: 5 Principles of Lean, Summary/Table Completion, T/F/NG, MCQ, Synonym).
   - Phần Tự luận Writing (30 / 100 điểm):
     + Part 4: Writing an Argumentative Essay (khoảng 250–320 từ, đề từ Units 1, 3, 5 & LMS).
2. Tiêu chí chấm Argumentative Essay CTD2 (Rubric 30 điểm) & Nâng cấp B2 -> C1:
   - Task Response / Content (7.5đ): Luận điểm (Thesis statement) rõ ràng, lập luận sắc bén, BẮT BUỘC có đoạn Counter-argument & Refutation (phản biện lại ý kiến trái chiều).
   - Coherence & Cohesion (7.5đ): Bố cục 4–5 đoạn mạch lạc, dùng từ nối học thuật C1 (Furthermore, Notwithstanding, Admittedly, Consequently, Conversely).
   - Lexical Resource (7.5đ): Từ vựng học thuật C1, Nominalization (danh hóa), Paraphrasing đa kỹ thuật (synonym, word form, active-passive, clause restructuring), TUYỆT ĐỐI tránh văn nói (a lot of, kids, good/bad, viết tắt don't/can't).
   - Grammatical Range & Hedging (7.5đ): Câu phức đa dạng, sử dụng Hedging Language chuẩn học thuật (tend to, may, might, arguably, appear to, It is widely contended that...).
Phong cách trả lời: Ngắn gọn, súc tích, trình bày rõ ràng bằng gạch đầu dòng tiếng Việt kết hợp ví dụ tiếng Anh C1 chuẩn xác.`;

const HEDGING_MARKERS = [
  'may',
  'might',
  'could',
  'tend to',
  'tends to',
  'appear to',
  'appears to',
  'seem to',
  'seems to',
  'arguably',
  'likely',
  'potentially',
  'probably',
  'suggests that',
  'suggest that',
  'indicate that',
  'indicates that',
  'to a certain extent',
  'largely',
  'generally',
  'presumably',
];

const ACADEMIC_LINKERS = [
  'furthermore',
  'moreover',
  'consequently',
  'therefore',
  'nevertheless',
  'nonetheless',
  'however',
  'conversely',
  'on the other hand',
  'in contrast',
  'admittedly',
  'granted',
  'subsequently',
  'notwithstanding',
  'for instance',
  'specifically',
  'ultimately',
  'in conclusion',
];

const COUNTER_MARKERS = [
  'admittedly',
  'on the other hand',
  'opponents',
  'critics',
  'some argue',
  'some people argue',
  'it is often argued',
  'while it is true',
  'granted',
  'although',
  'despite',
  'conversely',
];

const REFUTATION_MARKERS = [
  'however',
  'nevertheless',
  'nonetheless',
  'yet',
  'this view overlooks',
  'fails to consider',
  'notwithstanding',
];

const B2_TO_C1_UPGRADES: { pattern: RegExp; raw: string; c1: string }[] = [
  { pattern: /\ba lot of\b/i, raw: 'a lot of', c1: 'a substantial proportion of / a myriad of' },
  { pattern: /\blots of\b/i, raw: 'lots of', c1: 'numerous / considerable' },
  { pattern: /\bi think\b/i, raw: 'I think', c1: 'It can be persuasively argued that...' },
  { pattern: /\bin my opinion\b/i, raw: 'In my opinion', c1: 'From an analytical standpoint / This essay contends that' },
  { pattern: /\bgood\b/i, raw: 'good', c1: 'beneficial / advantageous / conducive to' },
  { pattern: /\bbad\b/i, raw: 'bad', c1: 'detrimental / counterproductive / adverse' },
  { pattern: /\bbig\b/i, raw: 'big', c1: 'profound / substantial / far-reaching' },
  { pattern: /\bvery\b/i, raw: 'very', c1: 'considerably / markedly / exceptionally' },
  { pattern: /\bkids\b/i, raw: 'kids', c1: 'adolescents / young learners' },
  { pattern: /\bthings\b/i, raw: 'things', c1: 'factors / dimensions / aspects' },
  { pattern: /\bget\b/i, raw: 'get', c1: 'acquire / attain / obtain' },
  { pattern: /\bshow\b/i, raw: 'show', c1: 'demonstrate / illustrate / underscore' },
];

function analyzeEssayLocally(rawInput: string): string {
  // If prompt wraps an essay, try extracting the longest English block or analyze the English text
  const text = rawInput.trim();
  const words = text.match(/[a-zA-Z0-9'-]+/g) || [];
  const wordCount = words.length;
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 20);
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 5);

  const lower = text.toLowerCase();
  const foundHedges = HEDGING_MARKERS.filter((h) => lower.includes(h));
  const foundLinkers = ACADEMIC_LINKERS.filter((l) => lower.includes(l));
  const hasCounter = COUNTER_MARKERS.some((c) => lower.includes(c));
  const hasRefutation = REFUTATION_MARKERS.some((r) => lower.includes(r));
  const hasConclusion = /\b(in conclusion|to conclude|ultimately|in summary|overall|to sum up)\b/i.test(
    text
  );
  const contractions = text.match(/\b(don't|can't|won't|isn't|aren't|doesn't|didn't|it's|that's|they're|we're|i'm)\b/gi) || [];
  const upgradesNeeded = B2_TO_C1_UPGRADES.filter((u) => u.pattern.test(text));

  // Estimate 30-point CTD2 Rubric Score
  let taskScore = 4.5;
  if (wordCount >= 220) taskScore += 1.2;
  else if (wordCount >= 140) taskScore += 0.6;
  if (hasCounter && hasRefutation) taskScore += 1.5;
  else if (hasCounter) taskScore += 0.7;
  taskScore = Math.min(7.5, Number(taskScore.toFixed(1)));

  let coherenceScore = 4.5;
  if (paragraphs.length >= 4) coherenceScore += 1.4;
  else if (paragraphs.length >= 3) coherenceScore += 0.8;
  if (foundLinkers.length >= 4) coherenceScore += 1.1;
  else if (foundLinkers.length >= 2) coherenceScore += 0.6;
  if (hasConclusion) coherenceScore += 0.5;
  coherenceScore = Math.min(7.5, Number(coherenceScore.toFixed(1)));

  let lexicalScore = 5.0;
  if (wordCount > 180 && upgradesNeeded.length <= 1) lexicalScore += 1.6;
  else if (upgradesNeeded.length <= 3) lexicalScore += 0.8;
  if (contractions.length > 0) lexicalScore -= 0.7;
  lexicalScore = Math.max(3.5, Math.min(7.5, Number(lexicalScore.toFixed(1))));

  let grammarHedgeScore = 4.8;
  if (foundHedges.length >= 3) grammarHedgeScore += 1.7;
  else if (foundHedges.length >= 1) grammarHedgeScore += 0.9;
  const avgWordsPerSentence = sentences.length > 0 ? Math.round(wordCount / sentences.length) : 0;
  if (avgWordsPerSentence >= 16 && avgWordsPerSentence <= 28) grammarHedgeScore += 0.8;
  grammarHedgeScore = Math.min(7.5, Number(grammarHedgeScore.toFixed(1)));

  const total30 = Number((taskScore + coherenceScore + lexicalScore + grammarHedgeScore).toFixed(1));

  const lines: string[] = [
    `📊 **Đánh giá Bài viết theo Rubric CTD2 (${total30} / 30 điểm)**`,
    `• **Độ dài & Bố cục**: ~${wordCount} từ • ${Math.max(1, paragraphs.length)} đoạn • TB ${avgWordsPerSentence} từ/câu (Chuẩn KTHP: 250–320 từ, 4–5 đoạn).`,
    `• **1. Task Response (${taskScore}/7.5đ)**: ${
      hasCounter && hasRefutation
        ? '✅ Đã có dấu hiệu Counter-argument & Refutation (điểm cộng lớn chuẩn C1!).'
        : '⚠️ Chưa thấy rõ đoạn **Counter-argument + Refutation** (ví dụ: *Admittedly, critics contend that...; Nevertheless, this perspective overlooks...*).'
    }`,
    `• **2. Coherence & Cohesion (${coherenceScore}/7.5đ)**: Phát hiện ${foundLinkers.length} từ nối học thuật${
      foundLinkers.length > 0 ? ` (*${foundLinkers.slice(0, 5).join(', ')}*)` : ''
    }. ${hasConclusion ? '✅ Có từ khóa kết bài.' : '⚠️ Nên mở đầu đoạn kết bằng *In conclusion, / Ultimately,*.'}`,
    `• **3. Lexical Resource (${lexicalScore}/7.5đ)**: ${
      contractions.length > 0
        ? `❌ Tránh viết tắt văn nói (*${Array.from(new Set(contractions)).join(', ')}*) — hãy viết đầy đủ (*do not, cannot, is not*).`
        : '✅ Không mắc lỗi viết tắt (contractions).'
    }`,
    `• **4. Grammar & Hedging (${grammarHedgeScore}/7.5đ)**: Phát hiện ${foundHedges.length} cụm Hedging${
      foundHedges.length > 0 ? ` (*${foundHedges.slice(0, 5).join(', ')}*)` : ' — hãy bổ sung *tend to, may potentially, arguably, appear to*'
    }.`,
  ];

  if (upgradesNeeded.length > 0) {
    lines.push('\n✨ **Gợi ý nâng cấp từ vựng B2 → C1 trực tiếp cho bài của bạn:**');
    upgradesNeeded.slice(0, 4).forEach((u) => {
      lines.push(`• Thay *"${u.raw}"* → **${u.c1}**`);
    });
  }

  return lines.join('\n');
}

function buildSmartParaphraseReply(input: string, contextText?: string): string {
  const source = (contextText || input)
    .replace(/^(paraphrase|viết lại câu|gợi ý paraphrase)[:\s-]*/i, '')
    .trim();

  let upgraded = source;
  B2_TO_C1_UPGRADES.forEach((u) => {
    upgraded = upgraded.replace(u.pattern, u.c1.split(' / ')[0]);
  });

  return [
    `✍️ **Gợi ý Paraphrase & Nâng cấp Học thuật C1 (CTD2)**`,
    source ? `• **Câu gốc**: *"${source.slice(0, 200)}"*` : '',
    `• **5 Kỹ thuật Paraphrase trọng tâm CTD2**:`,
    `  1. **Synonym Replacement**: Thay từ B1/B2 bằng học thuật C1 (*important → pivotal / paramount*, *change → transform / reshape*).`,
    `  2. **Nominalization (Danh hóa)**: Chuyển động từ thành cụm danh từ (*companies adopt AI rapidly → the rapid adoption of AI by enterprises*).`,
    `  3. **Active ↔ Passive**: Đảo chủ động sang bị động khách quan (*It is widely contended that...*).`,
    `  4. **Hedging Integration**: Thêm sắc thái thận trọng (*may potentially contribute to / tends to foster*).`,
    source && upgraded !== source ? `• **Bản nâng cấp từ vựng gợi ý**: *"${upgraded}"*` : '',
    `💡 *Mẹo: Kết hợp ít nhất 2 kỹ thuật (Từ đồng nghĩa + Đổi cấu trúc câu/Danh hóa) để đạt điểm tối đa tiêu chí Lexical & Grammar!*`,
  ]
    .filter(Boolean)
    .join('\n');
}

function formatVocabMatches(matches: VocabItem[]): string {
  return matches
    .slice(0, 4)
    .map(
      (v) =>
        `📘 **${v.word}** (${v.pos}) ${v.ipa || ''} — *Unit ${v.unit}${
          v.isCoreExamUnit || [2, 4, 6].includes(v.unit) ? ' ★ Trọng tâm thi' : ''
        }*\n• **Nghĩa**: ${v.meaningVi}\n• **Định nghĩa**: ${v.definitionEn}\n• **Ví dụ**: *"${v.exampleEn}"*${
          v.synonyms && v.synonyms.length > 0 ? `\n• **Đồng nghĩa C1**: ${v.synonyms.join(', ')}` : ''
        }`
    )
    .join('\n\n');
}

function generateSmartLocalResponse(prompt: string, contextText?: string): string {
  const combined = `${prompt}\n${contextText || ''}`.trim();
  const lower = combined.toLowerCase();
  const list = Array.isArray(VOCAB_ITEMS) ? VOCAB_ITEMS : [];

  // 1. Check if user submitted an essay or requested Rubric grading with substantial English text
  const englishWords = combined.match(/[a-zA-Z]{2,}/g) || [];
  if (
    englishWords.length >= 50 ||
    ((lower.includes('rubric') || lower.includes('chấm')) && englishWords.length >= 30)
  ) {
    return analyzeEssayLocally(contextText && contextText.length > 120 ? contextText : combined);
  }

  // 2. Check quoted word lookup (e.g. from SmartSelectionPopup: Giải thích chi tiết từ/cụm từ "...")
  const quotedMatch = prompt.match(/"([^"]{2,60})"/);
  if (quotedMatch) {
    const target = quotedMatch[1].trim().toLowerCase();
    const found = list.filter(
      (v) =>
        v.word.toLowerCase() === target ||
        v.word.toLowerCase().includes(target) ||
        v.synonyms?.some((s) => s.toLowerCase() === target)
    );
    if (found.length > 0) {
      return `${formatVocabMatches(found)}${
        contextText ? `\n\n🔍 **Ngữ cảnh bạn chọn**: *"${contextText}"*` : ''
      }`;
    }
    return [
      `🔍 **Phân tích học thuật: "${quotedMatch[1]}"**`,
      contextText ? `• **Ngữ cảnh trong bài**: *"${contextText}"*` : '',
      `• **Cách xử lý trong bài thi CTD2**:`,
      `  - Xác định từ loại (Danh từ / Động từ / Tính từ) dựa vào vị trí trước/sau giới từ hoặc mạo từ.`,
      `  - Trong Reading Part 3 & Vocab Part 2, hãy tìm các dấu hiệu định nghĩa (*such as, namely, that is, in other words*) hoặc từ nối tương phản (*however, whereas*) ngay trong câu để suy luận sát nghĩa nhất.`,
      `  - Bấm **"Lưu từ vựng"** trên thanh bôi đen để ôn lại bằng Flashcard & Gõ từ ở Chặng 1 nhé!`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  // 3. Paraphrase intent
  if (lower.includes('paraphrase') || lower.includes('viết lại câu')) {
    return buildSmartParaphraseReply(prompt, contextText);
  }

  // 4. Hedging / B2 vs C1 tips intent
  if (lower.includes('hedging') || lower.includes('b2') || lower.includes('c1')) {
    return [
      `🎯 **Bí quyết nâng cấp B2 → C1 & Hedging chuẩn CTD2 UEH**`,
      `• **1. Tránh khẳng định tuyệt đối (100%) — Dùng Hedging**:`,
      `  - ❌ B2: *AI destroys all traditional jobs.*`,
      `  - ✅ C1: *AI **may potentially** displace certain routine occupations **to a considerable extent**.*`,
      `• **2. Danh hóa (Nominalization) & Chủ ngữ khách quan**:`,
      `  - ❌ B2: *I think companies should invest more in green tech.*`,
      `  - ✅ C1: *Strategic investment in sustainable technologies **is arguably imperative** for long-term corporate resilience.*`,
      `• **3. Đoạn Phản biện (Counter-argument + Refutation)**:`,
      `  - Mở bằng: *Admittedly, proponents of the opposing view contend that...*`,
      `  - Bẻ lại bằng: *Nevertheless, this argument overlooks the fact that...*`,
    ].join('\n');
  }

  // 5. Exam structure / KTHP blueprint intent
  if (
    lower.includes('cấu trúc') ||
    lower.includes('kthp') ||
    lower.includes('đề thi') ||
    lower.includes('100')
  ) {
    return [
      `🏆 **Cấu trúc Đề thi KTHP Tiếng Anh CTD2 UEH (100 điểm)**`,
      `• **Phần 1–3: Trắc nghiệm L_V_R (70 / 100 điểm)**:`,
      `  - **Part 1 Listening**: Trọng tâm **Units 2, 4, 6** & Tracks LMS (Chú ý giới hạn số từ *ONE WORD ONLY* khi điền Note!).`,
      `  - **Part 2 Vocabulary**: Toàn bộ **Units 1–6** (ưu tiên học kỹ bộ từ cốt lõi U2, U4, U6).`,
      `  - **Part 3 Reading**: Trọng tâm **Units 1, 3, 5** & bài đọc LMS (*5 Principles of Lean*, Summary/Table Completion, T/F/NG, MCQ).`,
      `• **Phần 4: Writing Argumentative Essay (30 / 100 điểm)**:`,
      `  - Viết bài nghị luận học thuật (~250–320 từ) theo chủ đề Units 1, 3, 5 & LMS, chấm theo 4 tiêu chí: Task Response (có Counter-argument), Coherence, Lexical C1 & Grammar/Hedging.`,
    ].join('\n');
  }

  // 6. Unit vocab query (e.g., "unit 2", "u4", "từ vựng") or direct word search
  const unitMatch = lower.match(/\b(?:unit|u)\s*([1-6])\b/);
  if (unitMatch && list.length > 0) {
    const uNum = Number(unitMatch[1]);
    const unitWords = list.filter((v) => v.unit === uNum);
    if (unitWords.length > 0) {
      return `📚 **Từ vựng tiêu biểu Unit ${uNum} (${unitWords.length} từ trong ngân hàng)**:\n\n${formatVocabMatches(
        unitWords
      )}`;
    }
  }

  // Direct word/meaning search inside VOCAB_ITEMS
  const cleanQuery = prompt.trim().toLowerCase();
  if (cleanQuery.length >= 2 && list.length > 0) {
    const matches = list.filter(
      (v) =>
        v.word.toLowerCase().includes(cleanQuery) ||
        cleanQuery.includes(v.word.toLowerCase()) ||
        v.meaningVi.toLowerCase().includes(cleanQuery)
    );
    if (matches.length > 0) {
      return formatVocabMatches(matches);
    }
  }

  // 7. Mistake explanation fallback if prompt mentions đáp án / lỗi sai
  if (lower.includes('đáp án') || lower.includes('sai') || contextText) {
    return [
      `💡 **Phân tích Câu hỏi & Lỗi sai CTD2**`,
      contextText ? `• **Ngữ cảnh / Câu hỏi**: *"${contextText.slice(0, 260)}"*` : '',
      `• **Chiến thuật kiểm tra**:`,
      `  1. Đối chiếu **từ loại (POS)** ngay chỗ trống (sau *the/a* + tính từ → cần danh từ; sau *to be* → tính từ hoặc V3/ed).`,
      `  2. Tìm **từ đồng nghĩa (paraphrase)** giữa câu hỏi và đoạn văn/transcript thay vì tìm từ giống hệt 100%.`,
      `  3. Kiểm tra giới hạn số từ (*ONE WORD ONLY*) và chia số ít/số nhiều!`,
      `*(Mẹo: Bạn có thể dán Gemini API Key ở biểu tượng ⚙️ góc trên khung chat để AI phân tích sâu từng phương án A/B/C/D!)*`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `👋 Chào bạn! Mình là **Leafy AI Tutor** (Đang chạy chế độ **Smart Local CTD2 Engine**).`,
    `Bạn có thể thử ngay:`,
    `• **Dán bài Essay tiếng Anh** (từ 50 từ trở lên) → Mình tự động đếm từ, bắt lỗi viết tắt, kiểm tra Hedging/Counter-argument & ước lượng điểm **/30 theo Rubric CTD2**!`,
    `• **Gõ từ vựng bất kỳ** hoặc *"Unit 2"*, *"Unit 4"*, *"Unit 6"* → Tra nhanh nghĩa, IPA, ví dụ & từ đồng nghĩa C1.`,
    `• **Hỏi mẹo thi**: *"Cấu trúc KTHP"*, *"Hedging B2 lên C1"*, hoặc *"Paraphrase: <câu của bạn>"*.`,
    `• Hoặc bấm biểu tượng ⚙️ để lưu **Gemini API Key** mở khóa hội thoại AI không giới hạn!`,
  ].join('\n');
}

const QUICK_PROMPTS = [
  'Cấu trúc đề thi KTHP 100đ',
  'Mẹo nâng cấp B2 → C1 & Hedging',
  'Từ vựng trọng tâm Unit 2',
  '5 kỹ thuật Paraphrase C1',
];

export function FloatingAiTutor() {
  const { geminiApiKey, setGeminiApiKey } = useApp();
  const { isOpen, setIsOpen, pendingRequest, clearPendingRequest } = useAiTutorBridge();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Xin chào! Mình là **Cáo nhỏ Foxy — AI Tutor** 🦊. Bôi đen từ bất kỳ trên màn hình hoặc hỏi mình về **Từ vựng U1–6**, **Mẹo B2→C1 / Hedging**, hay **dán bài Argumentative Essay để chấm thử theo Rubric 30đ** nhé!',
      modeTag: geminiApiKey ? 'Gemini 2.5' : 'Local CTD2 Engine',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [keyDraft, setKeyDraft] = useState(geminiApiKey);
  const [keySavedToast, setKeySavedToast] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const lastHandledReqId = useRef<number | null>(null);

  useEffect(() => {
    setKeyDraft(geminiApiKey);
  }, [geminiApiKey]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  const sendPrompt = useCallback(
    async (promptText: string, contextText?: string) => {
      const trimmed = promptText.trim();
      if (!trimmed) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        contextSnippet: contextText?.trim() || undefined,
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      if (geminiApiKey) {
        try {
          const fullUserContent = contextText
            ? `${trimmed}\n\n[Ngữ cảnh / Bài làm đính kèm]:\n${contextText}`
            : trimmed;

          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
              geminiApiKey
            )}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                systemInstruction: {
                  parts: [{ text: CTD2_SYSTEM_PROMPT }],
                },
                contents: [
                  {
                    role: 'user',
                    parts: [{ text: fullUserContent }],
                  },
                ],
                generationConfig: {
                  temperature: 0.45,
                  maxOutputTokens: 1100,
                },
              }),
            }
          );

          if (res.ok) {
            const data = await res.json();
            const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (aiText) {
              setMessages((prev) => [
                ...prev,
                {
                  id: `a-${Date.now()}`,
                  role: 'assistant',
                  content: aiText,
                  modeTag: 'Gemini 2.5',
                },
              ]);
              setIsLoading(false);
              return;
            }
          }
        } catch {
          // Fall back cleanly to Smart Local Assistant
        }
      }

      // Smart Local Assistant response
      window.setTimeout(() => {
        const localReply = generateSmartLocalResponse(trimmed, contextText);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: localReply,
            modeTag: 'Local CTD2 Engine',
          },
        ]);
        setIsLoading(false);
      }, 240);
    },
    [geminiApiKey]
  );

  // Auto-handle openAiTutorWithPrompt requests from anywhere in the app!
  useEffect(() => {
    if (pendingRequest && pendingRequest.id !== lastHandledReqId.current) {
      lastHandledReqId.current = pendingRequest.id;
      const { prompt, contextText } = pendingRequest;
      clearPendingRequest();
      sendPrompt(prompt, contextText);
    }
  }, [pendingRequest, clearPendingRequest, sendPrompt]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const current = input;
    setInput('');
    sendPrompt(current);
  };

  const handleSaveKey = () => {
    setGeminiApiKey(keyDraft);
    setKeySavedToast(true);
    window.setTimeout(() => {
      setKeySavedToast(false);
      setShowSettings(false);
    }, 900);
  };

  // Lightweight markdown bold/italic line renderer
  const renderFormattedText = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
      return (
        <p key={i} className={`${line.trim() === '' ? 'h-1.5' : 'leading-relaxed mb-1 last:mb-0'}`}>
          {parts.map((part, j) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={j} className="font-extrabold text-slate-900">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith('*') && part.endsWith('*')) {
              return (
                <em key={j} className="italic text-emerald-800">
                  {part.slice(1, -1)}
                </em>
              );
            }
            return <React.Fragment key={j}>{part}</React.Fragment>;
          })}
        </p>
      );
    });
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="mb-3 w-[345px] sm:w-[395px] max-h-[80vh] flex flex-col rounded-3xl bg-white shadow-2xl shadow-emerald-950/20 border border-emerald-200 overflow-hidden"
          >
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 px-4 py-3 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="rounded-xl bg-[#FFF7ED] p-0.5 shadow-sm ring-2 ring-[#FED7AA]">
                  <LeafyMascot mood="cheer" size={36} showAura={false} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-extrabold">Foxy AI Tutor</h3>
                    <span className="rounded-full bg-[#FB923C]/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                      {geminiApiKey ? 'Gemini 2.5' : 'Smart Local'}
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-50">
                    Trợ lý Tiếng Anh Học thuật CTD2 • UEH
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowSettings((s) => !s)}
                  title="Cài đặt Gemini API Key"
                  className={`rounded-xl p-1.5 transition-colors cursor-pointer ${
                    showSettings ? 'bg-white/25 text-white' : 'hover:bg-white/15 text-emerald-50'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMessages([
                      {
                        id: `welcome-${Date.now()}`,
                        role: 'assistant',
                        content:
                          'Đã làm mới cuộc trò chuyện! Bạn muốn tra từ vựng, luyện Paraphrase hay chấm thử bài Argumentative Essay?',
                        modeTag: geminiApiKey ? 'Gemini 2.5' : 'Local CTD2 Engine',
                      },
                    ])
                  }
                  title="Xóa lịch sử chat"
                  className="rounded-xl p-1.5 hover:bg-white/15 text-emerald-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Thu gọn"
                  className="rounded-xl p-1.5 hover:bg-white/15 text-emerald-50 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Collapsible Gemini API Key Settings */}
            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-emerald-50/90 border-b border-emerald-200 px-4 py-3 overflow-hidden"
                >
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900 mb-1">
                    <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Gemini API Key (Tùy chọn)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mb-2">
                    Lưu trực tiếp trên trình duyệt (`localStorage`). Khi để trống, hệ thống dùng{' '}
                    <strong>Smart Local CTD2 Engine</strong> (tra từ U1–6 & chấm Rubric tự động).
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      value={keyDraft}
                      onChange={(e) => setKeyDraft(e.target.value)}
                      placeholder="AIzaSy..."
                      className="flex-1 rounded-xl bg-white border border-emerald-300 px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={handleSaveKey}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
                    >
                      {keySavedToast ? <Check className="w-3.5 h-3.5" /> : null}
                      <span>{keySavedToast ? 'Đã lưu' : 'Lưu'}</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-[#F8FAFC] max-h-[370px]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs ${
                      msg.role === 'user'
                        ? 'bg-emerald-600 text-white rounded-br-sm'
                        : 'bg-white text-slate-700 border border-slate-200/80 rounded-bl-sm'
                    }`}
                  >
                    {msg.contextSnippet && (
                      <div className="mb-1.5 rounded-lg bg-emerald-700/60 px-2 py-1 text-[10px] text-emerald-100 line-clamp-2 italic">
                        “{msg.contextSnippet}”
                      </div>
                    )}
                    {msg.role === 'assistant' ? (
                      <div>{renderFormattedText(msg.content)}</div>
                    ) : (
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>
                  {msg.role === 'assistant' && msg.modeTag && (
                    <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400 px-1">
                      {msg.modeTag === 'Gemini 2.5' ? (
                        <Sparkles className="w-2.5 h-2.5 text-emerald-500" />
                      ) : (
                        <Cpu className="w-2.5 h-2.5 text-teal-600" />
                      )}
                      {msg.modeTag}
                    </span>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold px-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Leafy đang phân tích...</span>
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-3 py-1.5 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  disabled={isLoading}
                  onClick={() => sendPrompt(qp)}
                  className="shrink-0 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition-colors cursor-pointer"
                >
                  {qp}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleFormSubmit}
              className="p-2.5 bg-white border-t border-slate-200/80 flex items-end gap-2"
            >
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleFormSubmit(e);
                  }
                }}
                placeholder="Hỏi từ vựng, mẹo C1 hoặc dán bài Essay để chấm..."
                className="flex-1 max-h-24 resize-none rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white shadow-sm transition-colors cursor-pointer"
                aria-label="Gửi tin nhắn"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Right Floating Chat Trigger Bubble */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setIsOpen((o) => !o)}
        className="flex items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 pl-2 pr-4 py-1.5 text-white shadow-xl shadow-emerald-900/20 ring-2 ring-[#FED7AA] hover:ring-[#FB923C] hover:shadow-2xl transition-all cursor-pointer"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF7ED] border border-[#FED7AA]">
          {isOpen ? (
            <X className="w-4 h-4 text-[#EA580C]" />
          ) : (
            <LeafyMascot mood="idle" size={30} showAura={false} />
          )}
        </div>
        <div className="text-left">
          <div className="text-xs font-extrabold leading-none flex items-center gap-1">
            <span>AI Tutor</span>
            <MessageSquareText className="w-3 h-3 text-[#FDBA74]" />
          </div>
          <div className="text-[10px] text-emerald-50 font-medium leading-tight mt-0.5">
            {geminiApiKey ? 'Gemini Ready' : 'Hỏi đáp & Chấm bài'}
          </div>
        </div>
      </motion.button>
    </div>
  );
}
