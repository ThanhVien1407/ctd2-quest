import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Cpu,
  KeyRound,
  Loader2,
  MessageSquareText,
  PlugZap,
  Send,
  Settings,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useAiTutorBridge, useApp } from '../../context/AppContext';
import { VOCAB_ITEMS, type VocabItem } from '../../data/vocabData';
import {
  askFoxyAi,
  checkAiServerStatus,
  testGeminiConnection,
  type AiHistoryItem,
} from '../../services/aiService';
import { LeafyMascot as FoxyMascot } from '../mascot/LeafyMascot';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  contextSnippet?: string;
  modeTag?: string;
  apiErrorAlert?: {
    status: number;
    message: string;
  };
}

const CTD2_SYSTEM_PROMPT = `Bạn là Foxy AI Tutor — Trợ lý Học thuật chuyên sâu môn Tiếng Anh Chuyên Ngành CTD2 của Đại học Kinh tế TP.HCM (UEH).
Kiến thức cốt lõi bắt buộc tuân thủ:
1. Cấu trúc đề thi Kết thúc học phần (KTHP) CTD2 UEH (100 điểm):
   - Phần Trắc nghiệm khách quan L_V_R (70 / 100 điểm):
     + Part 1 Listening: Trọng tâm Units 2, 4, 6 & bài nghe LMS (Note Completion chú ý giới hạn từ như ONE WORD ONLY, MCQ).
     + Part 2 Vocabulary: Bao phủ Units 1–6 (đặc biệt trọng tâm Units 2, 4, 6).
     + Part 3 Reading: Trọng tâm Units 1, 3, 5 & bài đọc LMS (ví dụ: 5 Principles of Lean, Summary/Table Completion, T/F/NG, MCQ, Synonym).
   - Phần Tự luận Writing (30 / 100 điểm):
     + Part 4: Writing an Argumentative Essay (khoảng 250–320 từ, đề từ Units 1, 3, 5 & LMS).
2. Tiêu chí chấm Argumentative Essay CTD2 (Rubric 30 điểm) & Nâng cấp B2 -> C1:
   - Task & Argument (9đ): Luận điểm (Thesis statement) rõ ràng, lập luận sắc bén, BẮT BUỘC có đoạn Counter-argument & Refutation (phản biện lại ý kiến trái chiều).
   - Organization & Cohesion (6đ): Bố cục 4–5 đoạn mạch lạc, dùng từ nối học thuật C1 (Furthermore, Notwithstanding, Admittedly, Consequently, Conversely).
   - Vocabulary (6đ): Từ vựng học thuật C1, Nominalization (danh hóa), Paraphrasing đa kỹ thuật, TUYỆT ĐỐI tránh văn nói (a lot of, kids, good/bad, viết tắt don't/can't).
   - Grammar & Hedging (6đ) + Mechanics (3đ): Câu phức đa dạng, sử dụng Hedging Language chuẩn học thuật (tend to, may, might, arguably, appear to, It is widely contended that...).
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
  {
    pattern: /\bin my opinion\b/i,
    raw: 'In my opinion',
    c1: 'From an analytical standpoint / This essay contends that',
  },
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
  const contractions =
    text.match(
      /\b(don't|can't|won't|isn't|aren't|doesn't|didn't|it's|that's|they're|we're|i'm)\b/gi
    ) || [];
  const upgradesNeeded = B2_TO_C1_UPGRADES.filter((u) => u.pattern.test(text));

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

  const total30 = Number(
    (taskScore + coherenceScore + lexicalScore + grammarHedgeScore).toFixed(1)
  );

  const lines: string[] = [
    `📊 **Đánh giá Bài viết theo Rubric CTD2 (${total30} / 30 điểm)**`,
    `• **Độ dài & Bố cục**: ~${wordCount} từ • ${Math.max(
      1,
      paragraphs.length
    )} đoạn • TB ${avgWordsPerSentence} từ/câu (Chuẩn KTHP: 250–320 từ, 4–5 đoạn).`,
    `• **1. Task & Argument (${taskScore}/7.5đ)**: ${
      hasCounter && hasRefutation
        ? '✅ Đã có dấu hiệu Counter-argument & Refutation (điểm cộng lớn chuẩn C1!).'
        : '⚠️ Chưa thấy rõ đoạn **Counter-argument + Refutation** (ví dụ: *Admittedly, critics contend that...; Nevertheless, this perspective overlooks...*).'
    }`,
    `• **2. Coherence & Cohesion (${coherenceScore}/7.5đ)**: Phát hiện ${
      foundLinkers.length
    } từ nối học thuật${
      foundLinkers.length > 0 ? ` (*${foundLinkers.slice(0, 5).join(', ')}*)` : ''
    }. ${hasConclusion ? '✅ Có từ khóa kết bài.' : '⚠️ Nên mở đầu đoạn kết bằng *In conclusion, / Ultimately,*.'}`,
    `• **3. Lexical Resource (${lexicalScore}/7.5đ)**: ${
      contractions.length > 0
        ? `❌ Tránh viết tắt văn nói (*${Array.from(new Set(contractions)).join(
            ', '
          )}*) — hãy viết đầy đủ (*do not, cannot, is not*).`
        : '✅ Không mắc lỗi viết tắt (contractions).'
    }`,
    `• **4. Grammar & Hedging (${grammarHedgeScore}/7.5đ)**: Phát hiện ${
      foundHedges.length
    } cụm Hedging${
      foundHedges.length > 0
        ? ` (*${foundHedges.slice(0, 5).join(', ')}*)`
        : ' — hãy bổ sung *tend to, may potentially, arguably, appear to*'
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
        }*\n• **Nghĩa**: ${v.meaningVi}\n• **Định nghĩa**: ${v.definitionEn}\n• **Ví dụ**: *"${
          v.exampleEn
        }"*${
          v.synonyms && v.synonyms.length > 0
            ? `\n• **Đồng nghĩa C1**: ${v.synonyms.join(', ')}`
            : ''
        }`
    )
    .join('\n\n');
}

function generateSmartLocalResponse(prompt: string, contextText?: string): string {
  const combined = `${prompt}\n${contextText || ''}`.trim();
  const lower = combined.toLowerCase();
  const list = Array.isArray(VOCAB_ITEMS) ? VOCAB_ITEMS : [];

  const englishWords = combined.match(/[a-zA-Z]{2,}/g) || [];
  if (
    englishWords.length >= 50 ||
    ((lower.includes('rubric') || lower.includes('chấm')) && englishWords.length >= 30)
  ) {
    return analyzeEssayLocally(
      contextText && contextText.length > 120 ? contextText : combined
    );
  }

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

  if (lower.includes('paraphrase') || lower.includes('viết lại câu')) {
    return buildSmartParaphraseReply(prompt, contextText);
  }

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
      `  - Viết bài nghị luận học thuật (~250–320 từ) theo chủ đề Units 1, 3, 5 & LMS, chấm theo Rubric 30đ: Task & Argument (có Counter-argument), Cohesion, Vocabulary C1, Grammar/Hedging & Mechanics.`,
    ].join('\n');
  }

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

  if (lower.includes('đáp án') || lower.includes('sai') || contextText) {
    return [
      `💡 **Phân tích Câu hỏi & Lỗi sai CTD2**`,
      contextText ? `• **Ngữ cảnh / Câu hỏi**: *"${contextText.slice(0, 260)}"*` : '',
      `• **Chiến thuật kiểm tra**:`,
      `  1. Đối chiếu **từ loại (POS)** ngay chỗ trống (sau *the/a* + tính từ → cần danh từ; sau *to be* → tính từ hoặc V3/ed).`,
      `  2. Tìm **từ đồng nghĩa (paraphrase)** giữa câu hỏi và đoạn văn/transcript thay vì tìm từ giống hệt 100%.`,
      `  3. Kiểm tra giới hạn số từ (*ONE WORD ONLY*) và chia số ít/số nhiều!`,
      `*(Mẹo: Bấm ⚙️ góc trên của Foxy AI Tutor để dán Gemini API Key và kiểm tra kết nối Gemini Live!)*`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `👋 Chào bạn! Mình là **Foxy AI Tutor** 🦊 (Đang chạy chế độ **Smart Local CTD2 Engine**).`,
    `Bạn có thể thử ngay:`,
    `• **Dán bài Essay tiếng Anh** (từ 50 từ trở lên) → Foxy tự động đếm từ, bắt lỗi viết tắt, kiểm tra Hedging/Counter-argument & ước lượng điểm **/30 theo Rubric CTD2**!`,
    `• **Gõ từ vựng bất kỳ** hoặc *"Unit 2"*, *"Unit 4"*, *"Unit 6"* → Tra nhanh nghĩa, IPA, ví dụ & từ đồng nghĩa C1.`,
    `• **Hỏi mẹo thi**: *"Cấu trúc KTHP"*, *"Hedging B2 lên C1"*, hoặc *"Paraphrase: <câu của bạn>"*.`,
    `• Hoặc bấm biểu tượng ⚙️ để lưu **Gemini API Key** và bấm **Kiểm tra kết nối API**!`,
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

  const [isGeminiLive, setIsGeminiLive] = useState(false);
  const [hasServerKey, setHasServerKey] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Xin chào! Mình là **Foxy AI Tutor** 🦊. Bôi đen từ bất kỳ trên màn hình hoặc hỏi Foxy về **Từ vựng U1–6**, **Mẹo B2→C1 / Hedging**, hay **dán bài Argumentative Essay để chấm thử theo Rubric 30đ** nhé!',
      modeTag: 'Smart Local',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [keyDraft, setKeyDraft] = useState(geminiApiKey);
  const [keySavedToast, setKeySavedToast] = useState(false);
  const [testState, setTestState] = useState<{
    testing: boolean;
    ok?: boolean;
    message?: string;
  }>({ testing: false });
  const [mobileViewportStyle, setMobileViewportStyle] = useState<React.CSSProperties | undefined>(
    undefined
  );

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const lastHandledReqId = useRef<number | null>(null);

  useEffect(() => {
    setKeyDraft(geminiApiKey);
  }, [geminiApiKey]);

  // Check Vercel /api/ai server key availability on boot
  useEffect(() => {
    let mounted = true;
    checkAiServerStatus().then((status) => {
      if (!mounted) return;
      if (status.hasServerKey) {
        setHasServerKey(true);
        setIsGeminiLive(true);
      } else if (geminiApiKey || import.meta.env?.VITE_GEMINI_API_KEY) {
        setIsGeminiLive(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, [geminiApiKey]);

  // Close drawer with Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, setIsOpen]);

  // Mobile (< 768px): lock body scroll & sync height/top with window.visualViewport for iOS Safari / Messenger WebView soft keyboard
  useEffect(() => {
    if (!isOpen) {
      setMobileViewportStyle(undefined);
      return;
    }

    const previousBodyOverflow = document.body.style.overflow;

    const syncMobileViewport = () => {
      const isMobile = window.innerWidth < 768;
      if (!isMobile) {
        document.body.style.overflow = previousBodyOverflow;
        setMobileViewportStyle(undefined);
        return;
      }

      document.body.style.overflow = 'hidden';
      const vv = window.visualViewport;
      if (vv) {
        setMobileViewportStyle({
          height: `${Math.round(vv.height)}px`,
          top: `${Math.round(vv.offsetTop)}px`,
        });
      } else {
        setMobileViewportStyle(undefined);
      }
    };

    syncMobileViewport();

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', syncMobileViewport);
      vv.addEventListener('scroll', syncMobileViewport);
    }
    window.addEventListener('resize', syncMobileViewport);

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      setMobileViewportStyle(undefined);
      if (vv) {
        vv.removeEventListener('resize', syncMobileViewport);
        vv.removeEventListener('scroll', syncMobileViewport);
      }
      window.removeEventListener('resize', syncMobileViewport);
    };
  }, [isOpen]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  const sendPrompt = useCallback(
    async (promptText: string, contextText?: string) => {
      const trimmed = promptText.trim();
      if (!trimmed) return;

      const historySnapshot: AiHistoryItem[] = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-6)
        .map((m) => ({
          role: m.role === 'user' ? 'user' : 'model',
          text: m.content,
        }));

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        contextSnippet: contextText?.trim() || undefined,
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      const aiRes = await askFoxyAi({
        prompt: trimmed,
        contextText,
        systemInstruction: CTD2_SYSTEM_PROMPT,
        history: historySnapshot,
        userApiKey: geminiApiKey,
      });

      if (aiRes.ok && aiRes.text) {
        setIsGeminiLive(true);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: aiRes.text!,
            modeTag: `Gemini Live (${aiRes.model || 'gemini-2.5-flash'})`,
          },
        ]);
        setIsLoading(false);
        return;
      }

      // If an actual remote request failed (or server returned 400/401/403/429/500), surface the exact HTTP error transparently before showing Smart Local backup!
      if (aiRes.attemptedRemote) {
        setIsGeminiLive(false);
      }

      const localReply = generateSmartLocalResponse(trimmed, contextText);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: localReply,
          modeTag: 'Smart Local CTD2 Engine',
          apiErrorAlert: aiRes.attemptedRemote
            ? {
                status: aiRes.status || 500,
                message: aiRes.errorMessage || 'Không thể kết nối tới Gemini API.',
              }
            : undefined,
        },
      ]);
      setIsLoading(false);
    },
    [geminiApiKey, messages]
  );

  // Auto-handle openAiTutorWithPrompt requests from anywhere in the app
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
    const clean = keyDraft.trim();
    setGeminiApiKey(clean);
    setIsGeminiLive(Boolean(clean || hasServerKey));
    setTestState({ testing: false });
    setKeySavedToast(true);
    window.setTimeout(() => {
      setKeySavedToast(false);
    }, 1200);
  };

  const handleTestConnection = async () => {
    const candidateKey = keyDraft.trim();
    if (candidateKey !== geminiApiKey) {
      setGeminiApiKey(candidateKey);
    }
    setTestState({ testing: true });
    const res = await testGeminiConnection(candidateKey);
    if (res.ok) {
      setIsGeminiLive(true);
      setTestState({
        testing: false,
        ok: true,
        message: `Kết nối thành công (${res.model || 'gemini-2.5-flash'})`,
      });
    } else {
      setIsGeminiLive(false);
      setTestState({
        testing: false,
        ok: false,
        message: `HTTP ${res.status || 'Network'}: ${
          res.errorMessage || 'Không thể xác thực khóa API.'
        }`,
      });
    }
  };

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
    <>
      {/* Floating Trigger Button (Mobile: compact 52px circular Foxy + status dot; Desktop md+: full pill with label) */}
      {!isOpen && (
        <div className="fixed bottom-4 right-4 z-40 print:hidden">
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setIsOpen(true)}
            aria-label="Mở Foxy AI Tutor"
            className="relative flex items-center justify-center w-[52px] h-[52px] p-0 rounded-full md:w-auto md:h-auto md:gap-2.5 md:pl-2 md:pr-4 md:py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xl shadow-emerald-900/20 ring-2 ring-[#FED7AA] hover:ring-[#FB923C] transition-all cursor-pointer"
          >
            <div className="flex h-10 w-10 md:h-9 md:w-9 items-center justify-center rounded-full bg-[#FFF7ED] border border-[#FED7AA] overflow-hidden shrink-0">
              <FoxyMascot mood="idle" size={30} showAura={false} />
            </div>
            {/* Mobile-only compact status dot */}
            <span
              aria-hidden="true"
              className={`md:hidden absolute top-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white shadow-sm ${
                isGeminiLive ? 'bg-emerald-400 animate-pulse' : 'bg-[#FB923C]'
              }`}
            />
            <div className="hidden md:block text-left">
              <div className="text-xs font-extrabold leading-none flex items-center gap-1">
                <span>Foxy AI Tutor</span>
                <MessageSquareText className="w-3 h-3 text-[#FDBA74]" />
              </div>
              <div className="text-[10px] text-emerald-50 font-medium leading-tight mt-0.5 flex items-center gap-1">
                {isGeminiLive && (
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                )}
                <span>{isGeminiLive ? 'Gemini Live' : 'Hỏi đáp & Chấm bài'}</span>
              </div>
            </div>
          </motion.button>
        </div>
      )}

      {/* Full-Screen Mobile (< md) / Sleek Right Side Drawer Desktop (md+: 420px) */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Click-Outside Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-[90] md:z-40 bg-slate-900/25 backdrop-blur-[1px] md:bg-slate-900/10 print:hidden"
            />

            <motion.aside
              data-ai-tutor-drawer="true"
              style={mobileViewportStyle}
              initial={{ opacity: 0, x: 48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 48 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="fixed inset-0 w-full max-w-full h-[100dvh] rounded-none z-[100] md:inset-auto md:top-16 md:right-4 md:bottom-4 md:h-auto md:w-[420px] md:max-w-[420px] md:rounded-2xl md:z-50 flex flex-col bg-white shadow-2xl shadow-slate-900/20 md:border md:border-emerald-200 overflow-hidden print:hidden"
            >
              {/* Clean Contained Header — iOS Safe-Area Top Padding on Mobile */}
              <div className="shrink-0 overflow-hidden bg-gradient-to-r from-emerald-600 to-teal-600 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] md:pt-3 pb-3 text-white flex items-center justify-between border-b border-emerald-700/20">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-center overflow-hidden">
                    <FoxyMascot mood="cheer" size={34} showAura={false} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h3 className="text-sm font-extrabold tracking-tight">Foxy AI Tutor</h3>
                      {isGeminiLive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950/35 border border-emerald-300/50 px-2 py-0.5 text-[10px] font-extrabold text-emerald-100">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
                          Gemini Live
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FB923C]/90 px-2 py-0.5 text-[10px] font-bold text-white">
                          Smart Local
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-emerald-50 truncate">
                      Trợ lý Tiếng Anh Học thuật CTD2 • UEH
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowSettings((s) => !s)}
                    title="Cài đặt & Kiểm tra Gemini API"
                    className={`rounded-xl p-1.5 transition-colors cursor-pointer ${
                      showSettings
                        ? 'bg-white/25 text-white'
                        : 'hover:bg-white/15 text-emerald-50'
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
                            'Đã làm mới cuộc trò chuyện! Bạn muốn Foxy AI Tutor tra từ vựng, luyện Paraphrase hay chấm thử bài Argumentative Essay?',
                          modeTag: isGeminiLive ? 'Gemini Live' : 'Smart Local CTD2 Engine',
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
                    title="Đóng Foxy AI Tutor"
                    className="rounded-xl p-1.5 hover:bg-white/15 text-emerald-50 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Collapsible Gemini API Key & Live Connection Test Panel */}
              <AnimatePresence initial={false}>
                {showSettings && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="shrink-0 bg-emerald-50/95 border-b border-emerald-200 px-4 py-3 overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-950">
                        <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Cấu hình Gemini API</span>
                      </div>
                      {hasServerKey && (
                        <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          ✓ Server Key sẵn sàng
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 mb-2 leading-snug">
                      Ưu tiên khóa cá nhân (lưu `localStorage`), nếu để trống sẽ tự dùng khóa Vercel{' '}
                      <code>/api/ai</code> hoặc dự phòng <strong>Smart Local Engine</strong>.
                    </p>

                    <div className="flex items-center gap-2 mb-2">
                      <input
                        type="password"
                        value={keyDraft}
                        onChange={(e) => setKeyDraft(e.target.value)}
                        placeholder={
                          hasServerKey
                            ? 'Đang dùng khóa Server (nhập để ghi đè)...'
                            : 'Dán Gemini API Key (AIzaSy...)'
                        }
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

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={testState.testing}
                        onClick={handleTestConnection}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-[#FFF7ED] border border-[#FED7AA] px-3 py-1.5 text-xs font-extrabold text-[#C2410C] shadow-2xs transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {testState.testing ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#EA580C]" />
                        ) : (
                          <PlugZap className="w-3.5 h-3.5 text-[#EA580C]" />
                        )}
                        <span>
                          {testState.testing ? 'Đang kiểm tra...' : 'Kiểm tra kết nối API'}
                        </span>
                      </button>
                    </div>

                    {testState.message && (
                      <div
                        className={`mt-2 flex items-start gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-bold border ${
                          testState.ok
                            ? 'bg-emerald-100/90 border-emerald-300 text-emerald-900'
                            : 'bg-rose-50 border-rose-200 text-rose-800'
                        }`}
                      >
                        {testState.ok ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <span className="break-words">{testState.message}</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Messages Feed (strict flex-1 min-h-0 overscroll-contain) */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-3.5 space-y-3 bg-[#F8FAFC]">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs ${
                        msg.role === 'user'
                          ? 'bg-emerald-600 text-white rounded-br-sm'
                          : 'bg-white text-slate-700 border border-slate-200/90 rounded-bl-sm'
                      }`}
                    >
                      {msg.contextSnippet && (
                        <div className="mb-1.5 rounded-lg bg-emerald-700/60 px-2 py-1 text-[10px] text-emerald-100 line-clamp-2 italic">
                          “{msg.contextSnippet}”
                        </div>
                      )}

                      {msg.apiErrorAlert && (
                        <div className="mb-2 rounded-xl bg-rose-50 border border-rose-200 px-2.5 py-2 text-[11px] text-rose-800">
                          <div className="font-extrabold flex items-center gap-1 text-rose-700">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>Lỗi Gemini API (HTTP {msg.apiErrorAlert.status})</span>
                          </div>
                          <p className="mt-0.5 text-[10.5px] leading-snug break-words">
                            {msg.apiErrorAlert.message}
                          </p>
                          <p className="mt-1 text-[10px] font-semibold text-slate-500">
                            ↳ Đang hiển thị câu trả lời dự phòng từ Smart Local CTD2 Engine:
                          </p>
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
                        {msg.modeTag.startsWith('Gemini') ? (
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
                    <span>Foxy đang phân tích...</span>
                  </div>
                )}
                <div ref={scrollEndRef} />
              </div>

              {/* Quick Prompt Chips */}
              <div className="shrink-0 px-3.5 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    disabled={isLoading}
                    onClick={() => sendPrompt(qp)}
                    className="shrink-0 rounded-full bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] px-2.5 py-1 text-[11px] font-bold text-[#C2410C] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {qp}
                  </button>
                ))}
              </div>

              {/* Input Form — iOS Safe-Area Bottom Padding & 16px Mobile Font to Prevent Auto-Zoom */}
              <form
                onSubmit={handleFormSubmit}
                className="shrink-0 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-3 bg-white border-t border-slate-200/80 flex items-end gap-2"
              >
                <textarea
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleFormSubmit(e);
                    }
                  }}
                  placeholder="Hỏi Foxy về từ vựng, mẹo C1 hoặc dán bài Essay để chấm..."
                  className="flex-1 min-w-0 max-h-28 resize-none rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2 text-base md:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white shadow-sm transition-colors cursor-pointer"
                  aria-label="Gửi tin nhắn"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
