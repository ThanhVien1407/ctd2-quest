// Authentic CTD2 UEH Writing Data: Official 30-pt Rubric, LMS & Unit 1-6 Prompts,
// B2 vs C1 Comparison, Types of Paraphrasing, Hedging Bank, Paraphrase Drills & Full LMS Quizzes.

export interface RubricBand {
  label: string;
  description: string;
  rangeLabel: string;
  minScore: number;
  maxScore: number;
  defaultScore: number;
}

export interface RubricCriterion {
  id: string;
  titleVi: string;
  titleEn: string;
  maxPoints: number;
  bands: RubricBand[];
}

export interface ChecklistGroup {
  criterionId: string;
  titleEn: string;
  titleVi: string;
  points: number;
  items: { id: string; questionEn: string; hintVi: string }[];
}

export interface WritingPromptItem {
  id: string;
  category: 'lms' | 'u1-u2' | 'u3-u4' | 'u5-u6';
  unitLabel: string;
  badge: string;
  title: string;
  taskType: 'full-essay' | 'intro-paragraph' | 'conclusion-paragraph';
  minWords: number;
  maxWords: number;
  marks: number;
  contextText?: string;
  promptText: string;
  bulletNotes?: string[];
  lmsMarkBreakdown?: string[];
  thesisSuggestion: string;
  outlineHints: { section: string; detail: string }[];
  keyVocab: string[];
  sampleTitle?: string;
  sampleEssay: string;
  sampleWordCount: number;
  sampleNotes: string[];
  secondarySample?: {
    label: string;
    text: string;
    wordCount: number;
  };
}

export interface B2C1ComparisonRow {
  section: string;
  b2Text: string;
  c1Text: string;
  c1Highlights: string[];
  differencesVi: string;
}

export interface ParaphraseTypeExample {
  id: string;
  typeEn: string;
  typeVi: string;
  paraphrased: string;
  changedHighlights: string[];
  tipVi: string;
}

export interface HedgingCategory {
  id: string;
  titleEn: string;
  titleVi: string;
  usageVi: string;
  phrases: { text: string; example: string }[];
}

export type ParaphraseTechnique =
  | 'synonym'
  | 'nominalization'
  | 'voice'
  | 'restructuring'
  | 'combined';

export interface ParaphraseDrillItem {
  id: string;
  unitLabel: string;
  sourceLabel: string;
  technique: ParaphraseTechnique;
  techniqueLabelVi: string;
  original: string;
  bracketHints?: string[];
  modelC1: string;
  altModel?: string;
  transformations: { from: string; to: string; note: string }[];
  explanationVi: string;
}

export type WritingQuizQuestionType = 'single' | 'true-false' | 'multi' | 'matching';

export interface WritingQuizQuestion {
  id: string;
  deckId: 'hedging-lms' | 'unit1-essay-lms' | 'kahoot-kthp-mastery';
  numberLabel: string;
  unit: number;
  type: WritingQuizQuestionType;
  prompt: string;
  options?: string[];
  correctIndex?: number;
  correctIndices?: number[];
  selectCount?: number;
  matchingPairs?: { left: string; right: string }[];
  explanationVi: string;
}

export interface WritingQuizDeck {
  id: 'hedging-lms' | 'unit1-essay-lms' | 'kahoot-kthp-mastery';
  title: string;
  subtitle: string;
  sourceBadge: string;
  questionCount: number;
  xpReward: number;
}

// ============================================================================
// 1. OFFICIAL CTD2 WRITING RUBRIC (30 MARKS) — Rubric_for_Writing_CTD2.docx
// ============================================================================

export const WRITING_RUBRIC_CRITERIA: RubricCriterion[] = [
  {
    id: 'task-argument',
    titleVi: '1. Hoàn thành yêu cầu & Phát triển luận điểm',
    titleEn: 'Task Achievement & Argument Development',
    maxPoints: 9,
    bands: [
      {
        label: 'Xuất sắc',
        description:
          'Đủ 4–5 phần (Mở – Thân 1 – Thân 2 – [Phản biện] – Kết). Có luận điểm rõ, giải thích tốt, có ví dụ, có phản đề (counterargument) & phản bác (refutation).',
        rangeLabel: '8–9',
        minScore: 8,
        maxScore: 9,
        defaultScore: 9,
      },
      {
        label: 'Tốt',
        description: 'Có đủ các phần nhưng thiếu ví dụ mạnh hoặc giải thích chưa sâu.',
        rangeLabel: '6–7',
        minScore: 6,
        maxScore: 7,
        defaultScore: 7,
      },
      {
        label: 'Đạt',
        description: 'Có lập luận nhưng thiếu phản bác (refutation) hoặc ví dụ yếu.',
        rangeLabel: '3–5',
        minScore: 3,
        maxScore: 5,
        defaultScore: 4,
      },
      {
        label: 'Chưa đạt',
        description: 'Thiếu nhiều phần, lập luận mờ hoặc lạc đề.',
        rangeLabel: '0–2',
        minScore: 0,
        maxScore: 2,
        defaultScore: 1,
      },
    ],
  },
  {
    id: 'organization-cohesion',
    titleVi: '2. Tổ chức bài viết & Liên kết',
    titleEn: 'Organization & Cohesion',
    maxPoints: 6,
    bands: [
      {
        label: 'Rất mạch lạc',
        description: 'Các đoạn rõ ràng, ý nối tự nhiên, dùng từ nối học thuật hợp lý.',
        rangeLabel: '5–6',
        minScore: 5,
        maxScore: 6,
        defaultScore: 6,
      },
      {
        label: 'Có tổ chức',
        description: 'Có bố cục rõ nhưng chuyển đoạn chưa mượt.',
        rangeLabel: '3–4',
        minScore: 3,
        maxScore: 4,
        defaultScore: 4,
      },
      {
        label: 'Yếu',
        description: 'Các ý rời rạc, thiếu tính logic giữa các câu/đoạn.',
        rangeLabel: '0–2',
        minScore: 0,
        maxScore: 2,
        defaultScore: 1,
      },
    ],
  },
  {
    id: 'vocabulary',
    titleVi: '3. Từ vựng học thuật',
    titleEn: 'Vocabulary',
    maxPoints: 6,
    bands: [
      {
        label: 'Rất tốt',
        description: 'Từ vựng phong phú, dùng đúng collocations chủ đề CTD2, ít lỗi.',
        rangeLabel: '5–6',
        minScore: 5,
        maxScore: 6,
        defaultScore: 6,
      },
      {
        label: 'Đủ dùng',
        description: 'Từ vựng phù hợp nhưng chưa đa dạng hoặc có vài lỗi dùng từ.',
        rangeLabel: '3–4',
        minScore: 3,
        maxScore: 4,
        defaultScore: 4,
      },
      {
        label: 'Hạn chế',
        description: 'Dùng từ đơn giản lặp lại nhiều hoặc sai nghĩa nhiều chỗ.',
        rangeLabel: '0–2',
        minScore: 0,
        maxScore: 2,
        defaultScore: 1,
      },
    ],
  },
  {
    id: 'grammar',
    titleVi: '4. Ngữ pháp & Cấu trúc câu',
    titleEn: 'Grammar & Sentence Structure',
    maxPoints: 6,
    bands: [
      {
        label: 'Tốt',
        description: 'Ít lỗi, kết hợp linh hoạt câu phức/câu ghép & hedging, diễn đạt trôi chảy.',
        rangeLabel: '5–6',
        minScore: 5,
        maxScore: 6,
        defaultScore: 6,
      },
      {
        label: 'Trung bình',
        description: 'Thỉnh thoảng có lỗi ngữ pháp, cấu trúc câu chưa đa dạng.',
        rangeLabel: '3–4',
        minScore: 3,
        maxScore: 4,
        defaultScore: 4,
      },
      {
        label: 'Yếu',
        description: 'Nhiều lỗi ngữ pháp cơ bản gây ảnh hưởng việc hiểu ý.',
        rangeLabel: '0–2',
        minScore: 0,
        maxScore: 2,
        defaultScore: 1,
      },
    ],
  },
  {
    id: 'mechanics',
    titleVi: '5. Chính tả & Dấu câu',
    titleEn: 'Mechanics (Spelling & Punctuation)',
    maxPoints: 3,
    bands: [
      {
        label: 'Gần như hoàn hảo',
        description: 'Hầu như không sai chính tả và dấu câu.',
        rangeLabel: '3',
        minScore: 3,
        maxScore: 3,
        defaultScore: 3,
      },
      {
        label: 'Một số lỗi',
        description: 'Có lỗi nhỏ về chính tả/dấu câu nhưng vẫn dễ hiểu.',
        rangeLabel: '1–2',
        minScore: 1,
        maxScore: 2,
        defaultScore: 2,
      },
      {
        label: 'Nhiều lỗi',
        description: 'Lỗi chính tả/dấu câu dày đặc làm khó đọc hoặc sai nghĩa.',
        rangeLabel: '0',
        minScore: 0,
        maxScore: 0,
        defaultScore: 0,
      },
    ],
  },
];

export const WRITING_STUDENT_CHECKLIST: ChecklistGroup[] = [
  {
    criterionId: 'task-argument',
    titleEn: '1. Task Achievement & Argument Development',
    titleVi: 'Hoàn thành yêu cầu & Phát triển luận điểm',
    points: 9,
    items: [
      {
        id: 'chk-thesis',
        questionEn: 'State your opinion clearly in the thesis statement?',
        hintVi: 'Nêu rõ quan điểm trong câu Thesis ở cuối Mở bài',
      },
      {
        id: 'chk-example',
        questionEn: 'Provide at least one strong example supporting your argument?',
        hintVi: 'Có ít nhất 1 ví dụ/dẫn chứng thực tế thuyết phục',
      },
      {
        id: 'chk-explain',
        questionEn: 'Explain why your argument is true, not just state it?',
        hintVi: 'Giải thích sâu cơ chế/lý do (Explain trong PEEL)',
      },
      {
        id: 'chk-counter',
        questionEn: 'Include a counterargument (an opposite opinion)?',
        hintVi: 'Nêu ý kiến trái chiều khách quan (Some critics argue that...)',
      },
      {
        id: 'chk-refutation',
        questionEn: 'Write a refutation (explain why the counterargument is weak)?',
        hintVi: 'Phản bác thuyết phục vì sao ý kiến đối lập chưa toàn diện',
      },
      {
        id: 'chk-focus',
        questionEn: 'Stay focused on the topic throughout the essay?',
        hintVi: 'Bám sát trọng tâm câu hỏi xuyên suốt toàn bài',
      },
    ],
  },
  {
    criterionId: 'organization-cohesion',
    titleEn: '2. Organization & Cohesion',
    titleVi: 'Tổ chức bài viết & Liên kết',
    points: 6,
    items: [
      {
        id: 'chk-parts',
        questionEn: 'Write all required parts (Introduction – Body paragraphs – Conclusion)?',
        hintVi: 'Đủ bố cục Mở bài – Các đoạn Thân bài – Kết bài',
      },
      {
        id: 'chk-topicsent',
        questionEn: 'Use clear topic sentences in each body paragraph?',
        hintVi: 'Mỗi đoạn thân bài đều mở đầu bằng Topic Sentence rõ ý',
      },
      {
        id: 'chk-transitions',
        questionEn: 'Use transitions/connectors (e.g., however, in addition, as a result…)?',
        hintVi: 'Dùng từ nối học thuật mượt mà giữa các câu và đoạn',
      },
      {
        id: 'chk-flow',
        questionEn: 'Make your ideas flow logically from one sentence to the next?',
        hintVi: 'Chuỗi lập luận liên kết chặt chẽ theo PEEL',
      },
    ],
  },
  {
    criterionId: 'vocabulary',
    titleEn: '3. Vocabulary',
    titleVi: 'Từ vựng chuyên ngành & Học thuật',
    points: 6,
    items: [
      {
        id: 'chk-topicwords',
        questionEn: 'Use topic-related words (urbanization, algorithm, usability, autonomy…)?',
        hintVi: 'Sử dụng thuật ngữ đúng chủ đề Unit CTD2',
      },
      {
        id: 'chk-norepeat',
        questionEn: 'Avoid repeating the same words too often?',
        hintVi: 'Paraphrase linh hoạt, tránh lặp từ khóa đề bài',
      },
      {
        id: 'chk-academic',
        questionEn: 'Use academic expressions & hedging (therefore, arguably, tend to…)?',
        hintVi: 'Dùng văn phong học thuật & ngôn ngữ rào đón (Hedging), tránh viết tắt',
      },
      {
        id: 'chk-precise',
        questionEn: 'Choose words that precisely express your ideas?',
        hintVi: 'Dùng đúng collocations chuẩn C1',
      },
    ],
  },
  {
    criterionId: 'grammar',
    titleEn: '4. Grammar & Sentence Structure',
    titleVi: 'Ngữ pháp & Đa dạng cấu trúc',
    points: 6,
    items: [
      {
        id: 'chk-variety',
        questionEn: 'Use a variety of sentence types (simple, compound, complex)?',
        hintVi: 'Kết hợp câu đơn, câu ghép và câu phức (Although, While, Which...)',
      },
      {
        id: 'chk-sva',
        questionEn: 'Check subject–verb agreement?',
        hintVi: 'Kiểm tra sự hòa hợp chủ ngữ – động từ (số ít / số nhiều)',
      },
      {
        id: 'chk-tense',
        questionEn: 'Use correct verb tenses consistently?',
        hintVi: 'Dùng nhất quán thì hiện tại đơn / hiện tại hoàn thành học thuật',
      },
      {
        id: 'chk-runon',
        questionEn: 'Avoid long, confusing run-on sentences?',
        hintVi: 'Tránh lỗi nối hai mệnh đề độc lập chỉ bằng dấu phẩy (comma splice)',
      },
    ],
  },
  {
    criterionId: 'mechanics',
    titleEn: '5. Mechanics',
    titleVi: 'Chính tả, Dấu câu & Trình bày',
    points: 3,
    items: [
      {
        id: 'chk-spelling',
        questionEn: 'Check spelling (especially topic vocabulary)?',
        hintVi: 'Kiểm tra kỹ chính tả các từ học thuật dài',
      },
      {
        id: 'chk-punctuation',
        questionEn: 'Use commas, periods, and capital letters correctly?',
        hintVi: 'Đặt dấu phẩy sau từ nối đầu câu (However, Furthermore,) & viết hoa chuẩn',
      },
      {
        id: 'chk-format',
        questionEn: 'Format your paragraphs neatly (clear spacing between paragraphs)?',
        hintVi: 'Tách đoạn rõ ràng để giám khảo nhận diện ngay bố cục 4–5 đoạn',
      },
    ],
  },
];

export const SELF_REFLECTION_PROMPTS = [
  {
    id: 'strongest',
    questionEn: '1. What is the strongest part of my essay?',
    placeholderVi: 'VD: Đoạn phản biện (Counterargument & Refutation) dùng hedging rất thuyết phục...',
  },
  {
    id: 'improve',
    questionEn: '2. What is one thing I should improve next time?',
    placeholderVi: 'VD: Cần thêm ví dụ cụ thể ở Body 2 và đa dạng hóa từ đồng nghĩa cho "important"...',
  },
];

// ============================================================================
// 2. AUTHENTIC WRITING PROMPTS (ALL LMS + KAHOOT + B2/C1 + UNITS 1-6)
// ============================================================================

export const WRITING_PROMPTS: WritingPromptItem[] = [
  {
    id: 'lms-green-spaces',
    category: 'lms',
    unitLabel: 'Unit 3 • LMS Sample Test',
    badge: 'Đề thi mẫu LMS (30đ)',
    title: 'Green Spaces vs. High Initial Urban Costs',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    contextText:
      'As the global population continues to urbanize, sustainable urban design becomes increasingly important.',
    promptText:
      'Should cities prioritize the development of green spaces even if it means higher initial costs? Show your position by writing your own argumentative essay, keeping it between 200 and 250 words.',
    lmsMarkBreakdown: [
      '1. Introduction: including a hook, a link, and a thesis statement (8 marks)',
      '2. Body paragraph 1: including supporting idea 1 for the thesis (5 marks)',
      '3. Body paragraph 2: including supporting idea 2 for the thesis (5 marks)',
      '4. Body paragraph 3: including counterargument and refutation (7 marks)',
      '5. Conclusion (5 marks)',
    ],
    thesisSuggestion:
      'While expanding urban green infrastructure demands substantial upfront expenditure, cities should prioritize green spaces because their long-term public health, ecological, and economic returns far outweigh initial costs.',
    outlineHints: [
      {
        section: 'Introduction (8đ)',
        detail:
          'Hook về tốc độ đô thị hóa toàn cầu → Link sang thiết kế đô thị bền vững → Thesis khẳng định cần ưu tiên không gian xanh bất chấp chi phí ban đầu.',
      },
      {
        section: 'Body 1 – Health & Well-being (5đ)',
        detail:
          'Công viên & mảng xanh cải thiện sức khỏe thể chất, giảm stress đô thị → tiết kiệm chi phí y tế dài hạn cho cư dân.',
      },
      {
        section: 'Body 2 – Urban Ecology (5đ)',
        detail:
          'Lọc không khí, giảm hiệu ứng đảo nhiệt đô thị (urban heat), bảo tồn đa dạng sinh học (urban biome / biodiversity).',
      },
      {
        section: 'Body 3 – Counterargument & Refutation (7đ)',
        detail:
          'Phản đề: Ngân sách thành phố hạn hẹp, chi phí đầu tư ban đầu lớn. Phản bác: Đây là khoản đầu tư sinh lời dài hạn (tăng giá trị bất động sản, du lịch, giảm tải y tế).',
      },
      {
        section: 'Conclusion (5đ)',
        detail:
          'Paraphrase lại Thesis + Tóm tắt lợi ích sức khỏe & môi trường + Lời khuyên kiến tạo đô thị đáng sống cho thế hệ tương lai.',
      },
    ],
    keyVocab: [
      'sustainable urban design',
      'upfront expenditure',
      'public well-being',
      'urban heat mitigation',
      'biodiversity',
      'long-term investment',
      'livability',
    ],
    sampleEssay: `Urbanization has been growing due to increased population, which requires smart design to make urban areas more sustainable. One key mission of sustainable urban design is to make cities greener. Therefore, developing green spaces, despite the high initial costs, should be prioritized for the long-term benefits.

First, green spaces like parks and gardens help improve city residents’ health and well-being. In fact, they offer areas for improving mental and physical health through activities such as exercising, social communication, and gardening. Research shows that enjoying parks or gardens is useful for reducing stress and improving mood. Accordingly, investing in green areas can reduce healthcare costs for residents in the long run because of their better health and greater happiness.

Second, green spaces cultivate the environment. Trees and plants in cities bring better air quality, decrease urban heat from buildings, and attract various small animals to create an urban biome. These benefits make cities more sustainable places for citizens.

Some may argue that the high initial costs spent on green spaces are a disadvantage, especially for cities with limited budgets. However, these costs should be viewed as an investment. The long-term economic benefits, such as higher property values, tourism development, and savings on healthcare, override the initial expenses.

In short, despite the high initial investment, the advantages of better health, well-being, and a fresher environment from green spaces encourage designing smarter cities. Prioritizing green spaces is advisable for creating sustainable and livable cities for future generations.`,
    sampleWordCount: 246,
    sampleNotes: [
      'Đáp án gợi ý chính thức từ hệ thống UEH LMS (246 từ, bám sát khung 5 đoạn 30 điểm).',
      'Mẹo nâng cấp C1: Thay "etc." bằng cụm liệt kê hoàn chỉnh "and healthcare savings", và dùng hedging như "tend to mitigate urban heat".',
    ],
    secondarySample: {
      label: 'Bản nâng cấp chuẩn C1 Academic (244 từ)',
      wordCount: 244,
      text: `As global urbanization accelerates at an unprecedented pace, sustainable urban planning has become imperative for modern metropolises. Although developing parks and ecological corridors requires considerable upfront expenditure, I contend that cities must prioritize green spaces for their enduring social, environmental, and economic value.

To begin with, accessible green infrastructure substantially enhances residents’ physical and psychological well-being. Urban parks provide vital community spaces for recreation and social interaction, which empirical studies consistently link to lower stress levels. Consequently, municipalities can reduce long-term public healthcare burdens by fostering healthier lifestyles.

Furthermore, green spaces bolster environmental resilience. Dense vegetation filters airborne pollutants, mitigates the urban heat island effect, and preserves local biodiversity. Without such biophilic integration, densely populated districts risk severe environmental degradation and declining livability.

Admittedly, critics argue that substantial initial capital costs strain municipal budgets that could otherwise fund housing or transport. Nevertheless, this perspective overlooks the fact that green infrastructure functions as a high-yield investment rather than a sunk cost. Enhanced property values, eco-tourism revenue, and climate change mitigation savings steadily offset early financial outlays.

In conclusion, despite short-term fiscal pressures, the health, ecological, and economic dividends of urban greenery remain undeniable. City planners should therefore treat green spaces as foundational infrastructure to secure resilient, livable cities for future generations.`,
    },
  },
  {
    id: 'lms-ai-education',
    category: 'lms',
    unitLabel: 'Unit 5 • Official LMS Task',
    badge: 'Đề chính thức CTD2 (30đ)',
    title: 'The Integration of AI in Education: A Step Forward or a Step Back?',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    promptText:
      'The integration of AI into educational systems is happening on a global scale. Discuss whether incorporating AI in education will improve or reduce the quality of student learning.',
    thesisSuggestion:
      'While over-reliance on AI poses valid pedagogical risks, incorporating AI thoughtfully as a supplement to human instruction can significantly enhance the quality of student learning.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'Nêu xu hướng tích hợp AI toàn cầu vào trường học → Đặt vấn đề tranh luận và nêu rõ lập trường ủng hộ tích hợp có kiểm soát.',
      },
      {
        section: 'Body 1 – Personalized Learning & Efficiency',
        detail:
          'Các nền tảng học thích ứng (adaptive learning platforms) cá nhân hóa bài tập theo năng lực từng sinh viên; tự động hóa việc hành chính giúp giảng viên tập trung chuyên môn.',
      },
      {
        section: 'Body 2 – Counterargument (Over-reliance & Human Skills)',
        detail:
          'Critics lo ngại AI thiếu tương tác con người (critical thinking, emotional intelligence) và khiến người học phụ thuộc công nghệ.',
      },
      {
        section: 'Body 3 / Refutation – Balanced Supplement Strategy',
        detail:
          'Phản bác: Nếu dùng AI như công cụ bổ trợ (supplement rather than replacement) đi kèm hướng dẫn học thuật rõ ràng, rủi ro sẽ được kiểm soát.',
      },
      {
        section: 'Conclusion',
        detail:
          'Khẳng định lại tiềm năng nâng tầm chất lượng giáo dục của AI khi kết hợp hài hòa với sự dẫn dắt của người thầy.',
      },
    ],
    keyVocab: [
      'adaptive learning platforms',
      'personalize learning experiences',
      'automate administrative tasks',
      'critical thinking',
      'emotional intelligence',
      'supplement rather than replacement',
    ],
    sampleTitle: 'The Integration of AI in Education: A Step Forward or a Step Back?',
    sampleEssay: `The integration of AI into educational systems is transforming the way students learn globally. As schools and universities adopt AI, there is growing debate over whether this will enhance or weaken the quality of education.

Supporters argue that AI can significantly improve student learning. AI-powered tools can personalize learning experiences, allowing students to learn at their own pace. For example, adaptive learning platforms can identify areas where a student is struggling and provide individualized exercises to help them improve. Additionally, AI can automate administrative tasks, giving teachers more time to focus on instruction and student support. This shift could lead to a more adaptive and productive learning environment, ultimately raising the quality of learning.

In contrast, critics worry that relying too heavily on AI might reduce the quality of education. They argue that AI lacks the human interaction that is essential for teaching critical thinking, creativity, and emotional intelligence. Moreover, there is a risk that students could become extremely dependent on technology, hindering their ability to learn independently and think critically.

However, a balanced strategy can reduce these concerns. If AI is used as a supplement rather than a replacement for human teachers, it can enhance the educational process while maintaining the growth of crucial human skills.

In conclusion, while the integration of AI in education has its challenges, it has the potential to significantly improve the quality of student learning if implemented thoughtfully. Balancing AI's capabilities with human interaction will ensure that education remains both effective and comprehensive.`,
    sampleWordCount: 249,
    sampleNotes: [
      'Bài mẫu chuẩn từ tài liệu giảng dạy TACN2 - CTD - WRITING.docx (249 từ).',
      'Sử dụng rất tốt Hedging: "can significantly improve", "This shift could lead to", "might reduce", "could become".',
    ],
  },
  {
    id: 'kahoot-tiktok-youth',
    category: 'u1-u2',
    unitLabel: 'Unit 1 • Kahoot Essay Workshop',
    badge: 'Đề mẫu Kahoot UEH',
    title: 'The Influence of TikTok on Youth Communication',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    promptText:
      '“TikTok has more positive effects than negative effects on young people’s communication.” Write an argumentative essay of 200–250 words presenting your supporting arguments, a counterargument with refutation, and at least one concrete example.',
    thesisSuggestion:
      'Despite concerns regarding attention spans, TikTok exerts a predominantly positive impact on youth communication by fostering creative self-expression, confidence, and accessible knowledge sharing.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'Hook (câu hỏi tu từ hoặc số liệu về video ngắn) + Background về sự bùng nổ của TikTok + Thesis khẳng định giá trị tích cực lên giao tiếp giới trẻ.',
      },
      {
        section: 'Body 1 – Creativity & Self-expression (PEEL)',
        detail:
          'Giúp người trẻ tự tin chia sẻ tài năng, góc nhìn cá nhân qua video ngắn ngay cả khi nhút nhát ngoài đời; nhận phản hồi giúp tăng kỹ năng giao tiếp.',
      },
      {
        section: 'Body 2 / Counterargument & Refutation',
        detail:
          'Phản đề: Nội dung hời hợt (shallow content) và giảm khả năng tập trung (attention span). Phản bác: Phụ thuộc vào cách định hướng của nhà trường và phụ huynh để khai thác nội dung giáo dục.',
      },
      {
        section: 'Conclusion',
        detail:
          'Restate thesis + Tóm tắt 3 điểm (creativity, confidence, knowledge) + Khuyến nghị sử dụng có định hướng.',
      },
    ],
    keyVocab: [
      'self-expression',
      'viral trends',
      'relatable content',
      'shallow content',
      'attention span',
      'digital guidance',
    ],
    sampleTitle: 'The Influence of TikTok on Youth Communication',
    sampleEssay: `Why has TikTok become so popular among young people? With millions of short videos shared every day, this platform has quickly changed the way teenagers express themselves and connect with others. TikTok is not only a tool for fun but also a space that reshapes youth communication in modern society.

One clear benefit of TikTok is that it encourages creativity and self-expression. Teenagers often use it to share talents, opinions, or moments of daily life in an engaging way. This helps them become more confident, even if they are shy in real life. For instance, many students gain courage when posting videos and receiving feedback, which improves both their confidence and communication skills. TikTok, therefore, gives young people a chance to find their voice and connect meaningfully with others.

Still, some people believe TikTok promotes shallow content and reduces attention spans. While this worry exists, it depends on how the platform is used. With proper guidance from teachers and parents, students can focus on educational clips, social issues, or creative lessons. Instead of rejecting TikTok, society should guide young people to use it wisely and take advantage of its positive side.

In conclusion, TikTok has reshaped youth communication by boosting creativity, building confidence, and spreading knowledge. Though it has certain risks, its benefits are stronger. If guided well, TikTok will continue to connect and inspire the next generation in meaningful ways.`,
    sampleWordCount: 231,
    sampleNotes: [
      'Bài mẫu 4 đoạn chính thức từ tài liệu How to write an argumentative essay (Kahoot).docx (231 từ).',
      'Mở bài minh họa cách dùng Rhetorical Question Hook ("Why has TikTok become so popular...?") rất tự nhiên.',
    ],
    secondarySample: {
      label: 'Bài mẫu 5 đoạn mở rộng từ Kahoot.docx (260 từ)',
      wordCount: 260,
      text: `In recent years, TikTok has quickly become one of the most popular platforms among young people. With its short videos and viral trends, this app has changed how the younger generation communicates. It has changed how young people express themselves and learn from each other.

As TikTok allows users to create and share videos instantly, it encourages creativity and self-expression. Teenagers often use it to share their opinions, talents, or daily life in a fun and relatable way. As a result, they become more confident in expressing themselves, even if they are shy in real life.

Moreover, TikTok helps young people stay connected and informed. Through the platform, they can easily learn about current events, social issues, or even school subjects. Some teachers also use TikTok to make educational content more engaging. Therefore, communication is not only more frequent but also more meaningful.

On the other hand, some people believe TikTok promotes shallow content and reduces attention span. While this may be true in some cases, it depends on how the platform is used. If guided properly, students can benefit from its educational and social aspects. Although it has some risks, its positive impact on youth communication should not be ignored.

In conclusion, TikTok has reshaped how young people share their ideas and learn together. It encourages creativity, helps young people stay informed, and strengthens communication. As TikTok continues to evolve, it is important for both educators and users to guide its use wisely so that this powerful tool can keep connecting and educating the next generation in meaningful ways.`,
    },
  },
  {
    id: 'b2c1-tablets-books',
    category: 'u5-u6',
    unitLabel: 'Tips C1 • Technology & Education',
    badge: 'Mẫu chuẩn C1 (IELTS 7.5+)',
    title: 'Should Tablets and Laptops Replace Printed Books in Schools?',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 255,
    marks: 30,
    promptText:
      'Some people think tablets and laptops should replace books in schools. Do you agree or disagree? Write an argumentative essay of 200–250 words.',
    thesisSuggestion:
      'While acknowledging that traditional books retain certain pedagogical value, I argue that digital devices should gradually take over due to their efficiency, sustainability, and alignment with future skill requirements.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'Bối cảnh số hóa giáo dục (rapid digitalisation of education) → Nhượng bộ giá trị sư phạm của sách giấy → Thesis ủng hộ chuyển đổi dần sang thiết bị số.',
      },
      {
        section: 'Body 1 – Cost-effectiveness & Accessibility',
        detail:
          'Cập nhật học liệu tức thì với chi phí tối thiểu. Ví dụ: Báo cáo UNESCO (2022) về e-learning giảm chi phí in ấn và mở rộng tiếp cận tri thức mới.',
      },
      {
        section: 'Body 2 – 21st-Century Competencies',
        detail:
          'Phát triển năng lực số (digital literacy) và kỹ năng chuyển đổi (transferable skills) thiết yếu cho thị trường lao động toàn cầu hóa.',
      },
      {
        section: 'Body 3 – Counterargument & Rebuttal',
        detail:
          'Phản đề: Gây xao nhãng hoặc phụ thuộc (distraction / dependency). Phản bác: Bắt nguồn từ quy định lỏng lẻo chứ không phải bản thân thiết bị; có thể khắc phục bằng digital policies.',
      },
      {
        section: 'Conclusion',
        detail:
          'Khẳng định sự thay thế có lộ trình chiến lược (gradual but strategic replacement) là tất yếu và đáng mong đợi.',
      },
    ],
    keyVocab: [
      'digitalisation of education',
      'pedagogical value',
      'cost-effectiveness',
      'democratise education',
      '21st-century competencies',
      'employability',
      'mitigate drawbacks',
    ],
    sampleEssay: `With the rapid digitalisation of education, the debate over whether tablets and laptops should entirely replace printed books in schools has become increasingly relevant. While acknowledging that traditional books retain certain pedagogical value, I argue that digital devices should gradually take over due to their efficiency, sustainability, and alignment with future skill requirements.

One compelling reason is cost-effectiveness and accessibility. Unlike printed books, digital resources can be updated instantly and distributed widely at minimal cost. For instance, UNESCO (2022) highlighted that e-learning adoption in developing nations not only reduced expenses but also expanded access to up-to-date content. This demonstrates how digital tools can democratise education and ensure financial sustainability.

Furthermore, integrating technology into classrooms fosters essential 21st-century competencies. Surveys consistently indicate that digital literacy and transferable skills are among the top requirements for employability. By introducing technology early, schools not only enhance academic outcomes but also equip learners with the adaptability required in a globalised labour market. Moreover, digital platforms enrich the learning experience, making it more engaging and collaborative.

Admittedly, critics contend that tablets might lead to distraction or even dependency. Nevertheless, such issues largely stem from poor regulation rather than the devices themselves. With appropriate digital policies and classroom management, the potential drawbacks can be effectively mitigated, allowing the advantages to outweigh the harms.

In conclusion, although digital devices may present certain challenges, their advantages in terms of efficiency, sustainability, and future readiness clearly outweigh the drawbacks. Consequently, a gradual but strategic replacement of traditional books with tablets is both inevitable and desirable.`,
    sampleWordCount: 255,
    sampleNotes: [
      'Bài mẫu C1 chính thức từ Comparison table B2 vs C1 Essay.docx (255 từ).',
      'Xem tab "B2 vs C1" ở cột trái để đối chiếu từng đoạn với phiên bản B2 (200 từ).',
    ],
  },
  {
    id: 'u1-emerging-media-comm',
    category: 'u1-u2',
    unitLabel: 'Unit 1 • Emerging Media',
    badge: 'Chủ đề Unit 1 (SS5)',
    title: 'Emerging Media Algorithms vs. Modern Communication Quality',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    promptText:
      'Emerging media platforms such as TikTok, Instagram, and microblogging sites are rapidly reshaping communication in the digital age. Some people believe that algorithm-driven content, viral trends, and user-generated content help create more authentic storytelling and stronger emotional connection. Others argue that clickbait practices, oversaturated feeds, and social media algorithms that track digital footprints reduce attention span, foster passive consumption, and increase social fatigue. Discuss whether the rise of emerging media is improving or harming modern communication.',
    thesisSuggestion:
      'Although algorithmic feeds carry risks of social fatigue and clickbait, emerging media platforms predominantly enrich modern communication when paired with digital literacy.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'Sự trỗi dậy của các nền tảng truyền thông mới nổi định hình lại giao tiếp số → Nêu rõ quan điểm: cải thiện giao tiếp hiện đại nhiều hơn gây hại.',
      },
      {
        section: 'Body 1 – Visual Storytelling & Inclusivity',
        detail:
          'Video ngắn và user-generated content giúp cá nhân kể chuyện chân thực (authentic storytelling), trao tiếng nói cho những cộng đồng trước đây ít xuất hiện trên truyền thông truyền thống.',
      },
      {
        section: 'Body 2 – Personalized Community Engagement',
        detail:
          'Thuật toán gợi ý nội dung phù hợp sở thích giúp kết nối các cộng đồng chung mối quan tâm và thúc đẩy thảo luận đa chiều.',
      },
      {
        section: 'Body 3 – Counterargument & Refutation',
        detail:
          'Phản đề: Clickbait, bảng tin quá tải (oversaturated feeds) và theo dõi dấu chân số gây giảm chú ý & social fatigue. Phản bác: Có thể kiểm soát nhờ kỹ năng truyền thông số (digital literacy) và thói quen sử dụng chủ động.',
      },
      {
        section: 'Conclusion',
        detail:
          'Khẳng định lại lợi ích vượt trội của emerging media khi người dùng khai thác có trách nhiệm.',
      },
    ],
    keyVocab: [
      'algorithm-driven content',
      'user-generated content',
      'authentic storytelling',
      'oversaturated feeds',
      'digital footprints',
      'social fatigue',
      'digital literacy',
    ],
    sampleEssay: `In today’s digital world, the rapid rise of emerging media platforms has become a topic of considerable attention, as it strongly influences how people communicate and share information. While concerns over algorithmic overload are valid, I contend that these platforms generally improve modern communication rather than harm it.

To begin with, algorithm-driven platforms such as TikTok, Instagram, and microblogging sites have transformed the way individuals express themselves. Through short-form videos, visual storytelling, and relatable content, users can build stronger emotional connections and convey complex ideas vividly. This shift allows ordinary citizens to share authentic experiences, making contemporary communication more dynamic, interactive, and inclusive.

Furthermore, emerging media foster deeper community engagement when utilized wisely. Recommendation algorithms, although occasionally controversial, can curate meaningful content aligned with users’ interests, helping them discover diverse global perspectives. In addition, user-generated content encourages open dialogue and empowers communities that previously lacked representation in mainstream broadcast media.

Admittedly, critics argue that emerging media undermine communication by promoting clickbait, oversaturated feeds, and passive consumption, while tracking digital footprints may shorten attention spans and heighten social fatigue. Nevertheless, this perspective overlooks the role of human agency. Through stronger media literacy, transparent platform settings, and mindful usage, users can filter misinformation and mitigate digital fatigue effectively.

In conclusion, the advantages of emerging media in democratizing expression and connecting global communities outweigh their drawbacks. By cultivating responsible digital habits, society can harness these platforms for more authentic and engaging communication.`,
    sampleWordCount: 242,
    sampleNotes: [
      'Tích hợp trọn bộ từ vựng trọng tâm Unit 1 (algorithm-driven, user-generated content, oversaturated feeds, media literacy).',
    ],
  },
  {
    id: 'u1-influencer-marketing',
    category: 'u1-u2',
    unitLabel: 'Unit 1 • Digital Advertising',
    badge: 'Chủ đề Unit 1 (SS3)',
    title: 'Influencer Marketing: Effective Reach or Misleading Promotion?',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    promptText:
      'Influencer marketing has become a dominant strategy in modern advertising. Discuss whether relying on influencers helps brands reach consumers more effectively or leads to misleading and biased promotion.',
    thesisSuggestion:
      'Despite risks of biased endorsements, relying on credible influencers enables brands to engage target demographics far more effectively than conventional advertising.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'Influencer marketing trở thành trụ cột quảng cáo số → Thesis: giúp thương hiệu tiếp cận khách hàng mục tiêu hiệu quả nếu minh bạch.',
      },
      {
        section: 'Body 1 – Targeted Demographic Reach & Relatability',
        detail:
          'Gen Z và Millennials tin tưởng đánh giá trải nghiệm thực tế (firsthand reviews) trên TikTok/YouTube hơn quảng cáo truyền thống một chiều.',
      },
      {
        section: 'Body 2 – Brand Trust & Engagement',
        detail:
          'Sự tương tác hai chiều của người ảnh hưởng với cộng đồng người theo dõi giúp xây dựng lòng trung thành thương hiệu.',
      },
      {
        section: 'Body 3 – Counterargument & Refutation',
        detail:
          'Phản đề: Quảng cáo thiên vị, thiếu trung thực vì thù lao tài trợ. Phản bác: Quy định gắn nhãn tài trợ minh bạch (transparent partnerships) và việc chọn lọc KOL uy tín giúp loại bỏ rủi ro này.',
      },
      {
        section: 'Conclusion',
        detail:
          'Tóm tắt sức mạnh tiếp cận khách hàng và nhấn mạnh nguyên tắc minh bạch trong hợp tác thương hiệu.',
      },
    ],
    keyVocab: [
      'influencer marketing',
      'intended demographic',
      'firsthand experiences',
      'consumer trust',
      'biased promotion',
      'transparent partnerships',
      'authenticity',
    ],
    sampleEssay: `In contemporary digital marketing, collaborating with social media influencers has become a dominant strategy for global and local brands alike. Although critics warn against commercial bias, I argue that influencer marketing helps businesses reach consumers far more effectively than traditional advertising when managed transparently.

First, influencers allow companies to connect directly with their intended demographic through authentic, relatable storytelling. Consumers today—particularly Generation Z—tend to skip conventional banner ads yet actively watch firsthand product reviews on YouTube, Instagram, or TikTok. Because followers already identify with a creator’s lifestyle, promotional messages feel more relevant and foster informed purchasing decisions.

Second, strategic creator partnerships strengthen brand credibility and audience engagement. Unlike one-way broadcast commercials, influencers engage in two-way interaction within online communities, answering questions and demonstrating practical product use. This interactive dynamic cultivates long-term customer loyalty and expands brand visibility across niche markets.

Admittedly, some critics contend that paid sponsorships incentivize exaggerated claims and misleading promotion, eroding consumer trust. However, this risk stems from poor vetting rather than the strategy itself. When brands enforce transparent disclosure policies and select credible creators whose values genuinely align with their products, audiences can evaluate recommendations fairly.

In conclusion, influencer marketing remains an indispensable tool for reaching modern consumers with precision and trust. Provided that brands prioritize authenticity and transparent partnerships, its marketing effectiveness clearly outweighs potential drawbacks.`,
    sampleWordCount: 226,
    sampleNotes: [
      'Kết hợp từ vựng bài nghe/đọc Unit 1 (intended demographic, online communities, authenticity, transparent partnerships).',
    ],
  },
  {
    id: 'u1-mass-comm',
    category: 'u1-u2',
    unitLabel: 'Unit 1 • Mass Communication',
    badge: 'Chủ đề Unit 1 (SS2)',
    title: 'Expansion of Mass Communication and Information Quality',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    promptText:
      'Mass communication plays an increasingly influential role in modern society. Discuss whether the expansion of mass communication improves or harms the quality of information people receive.',
    thesisSuggestion:
      'While the proliferation of mass media increases exposure to misinformation, its expansion ultimately enhances information quality through real-time accessibility, diverse viewpoints, and public accountability.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'Sự mở rộng mạnh mẽ của truyền thông đại chúng → Thesis: nâng cao chất lượng tiếp nhận thông tin nhờ tốc độ thời gian thực và tính đa chiều.',
      },
      {
        section: 'Body 1 – Real-time Global Access',
        detail:
          'Tin tức kinh tế, khoa học, xã hội được cập nhật tức thì (real-time updates & live coverage), xóa bỏ rào cản địa lý.',
      },
      {
        section: 'Body 2 – Plurality of Perspectives & Fact-checking',
        detail:
          'Người đọc có thể đối chiếu nhiều nguồn độc lập thay vì phụ thuộc một kênh duy nhất, thúc đẩy tính minh bạch.',
      },
      {
        section: 'Body 3 – Counterargument & Refutation',
        detail:
          'Phản đề: Tin giả (misinformation) lan truyền nhanh. Phản bác: Công cụ kiểm chứng (fact-checking) kết hợp kỹ năng media literacy của công chúng giúp sàng lọc nguồn tin đáng tin cậy.',
      },
      {
        section: 'Conclusion',
        detail: 'Khẳng định lại giá trị của truyền thông đại chúng đi kèm trách nhiệm kiểm chứng thông tin.',
      },
    ],
    keyVocab: [
      'mass communication',
      'real-time updates',
      'global information flow',
      'credibility',
      'misinformation',
      'media literacy',
    ],
    sampleEssay: `In an interconnected world, mass communication shapes public opinion and global information flow more powerfully than ever before. While its rapid expansion raises legitimate concerns regarding misinformation, I believe that modern mass media ultimately improve the overall quality and breadth of information accessible to the public.

To begin with, digital mass communication delivers real-time updates and unrestricted access to specialized knowledge. Citizens no longer rely solely on delayed print newspapers or scheduled broadcasts; instead, live coverage and educational portals transmit scientific discoveries, economic data, and civic alerts within minutes. Such immediacy empowers individuals to make timely, well-informed decisions.

Furthermore, the diversification of media channels exposes audiences to multiple perspectives. By cross-referencing international journalism, expert podcasts, and investigative reports, readers gain a more nuanced understanding of complex social issues than a single traditional outlet could provide. Competition among outlets also pressures publishers to provide deeper analysis.

Admittedly, critics argue that the sheer volume of online publishing lowers editorial standards and accelerates the spread of fake news. Nevertheless, this challenge can be mitigated through stronger platform moderation, automated fact-checking tools, and public media literacy education. When audiences evaluate source credibility critically, unreliable content loses its influence.

In conclusion, despite the presence of online misinformation, the expansion of mass communication enriches public knowledge through speed, diversity, and transparency. Cultivating critical media literacy ensures that society reaps its full informational benefits.`,
    sampleWordCount: 230,
    sampleNotes: [
      'Liên kết chặt với bài đọc Sample Test "Past, Present, and Future of Emerging Media" (real-time updates, live coverage, media literacy).',
    ],
  },
  {
    id: 'u2-hci-evolution',
    category: 'u1-u2',
    unitLabel: 'Unit 2 • HCI & UX Design',
    badge: 'Chủ đề Unit 2 (SS6)',
    title: 'Evolution of Human–Computer Interaction: Enhancing or Complicating UX?',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    promptText:
      'As human–computer interaction (HCI) becomes more advanced, modern systems now integrate gesture-based interfaces, facial recognition, and user-centered design to create smoother and more intuitive user experiences. Some people believe these innovations improve usability, accessibility, and two-way interaction. Others argue that increasing reliance on complex UI components and multidisciplinary systems may overwhelm users. Discuss whether the evolution of HCI is enhancing or complicating the way people interact with modern technology.',
    thesisSuggestion:
      'Although sophisticated interfaces may initially present a learning curve, the evolution of HCI predominantly enhances human–technology interaction by prioritizing usability, ergonomics, and inclusive accessibility.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'HCI phát triển mạnh với nhận diện khuôn mặt, điều khiển cử chỉ và user-centered design → Thesis: nâng cao trải nghiệm và tính dễ dùng thay vì làm phức tạp hóa.',
      },
      {
        section: 'Body 1 – Intuitive Usability & Visual Feedback',
        detail:
          'Áp dụng khoa học nhận thức & hành vi (cognitive & behavioral science) giúp người dùng hoàn thành goal-oriented tasks nhanh, giảm phụ thuộc vào tài liệu hướng dẫn dài.',
      },
      {
        section: 'Body 2 – Inclusive Accessibility & Ergonomics',
        detail:
          'Hỗ trợ người cao tuổi, người khuyết tật và người không chuyên (non-expert users) tiếp cận công nghệ an toàn, thoải mái.',
      },
      {
        section: 'Body 3 – Counterargument & Refutation',
        detail:
          'Phản đề: Giao diện nhiều tính năng gây quá tải (overwhelm users). Phản bác: Độ phức tạp kỹ thuật nằm ở tầng hệ thống, còn thiết kế lấy người dùng làm trung tâm (UCD) chính là để đơn giản hóa bề mặt tương tác.',
      },
      {
        section: 'Conclusion',
        detail: 'Khẳng định HCI hiện đại làm công nghệ trở nên tự nhiên, nhân văn và dễ tiếp cận hơn.',
      },
    ],
    keyVocab: [
      'human–computer interaction (HCI)',
      'user-centered design',
      'usability',
      'accessibility',
      'visual feedback',
      'goal-oriented tasks',
      'ergonomics',
    ],
    sampleEssay: `As computing becomes omnipresent in daily life, human–computer interaction (HCI) has evolved rapidly through gesture-based controls, biometric recognition, and user-centered design. While some worry that advanced systems overwhelm ordinary users, I contend that modern HCI fundamentally enhances rather than complicates technological interaction.

First, contemporary HCI innovations streamline goal-oriented tasks through intuitive interfaces and clear visual feedback. By integrating insights from cognitive science and behavioral science, designers build layouts that mirror natural human thinking. Features such as touchscreens, voice assistants, and facial recognition allow users to navigate devices effortlessly without consulting lengthy technical manuals.

Second, advanced HCI significantly expands accessibility and workplace ergonomics. User-centered design prioritizes diverse physical and cognitive abilities, enabling elderly citizens, people with disabilities, and non-expert individuals to operate public systems like ATMs or healthcare portals independently. Consequently, technology becomes far more inclusive and comfortable for everyday use.

Admittedly, critics argue that feature-rich UI components and multidisciplinary systems may initially confuse less tech-savvy users. However, this critique confuses backend complexity with frontend usability. Effective HCI hides technical intricacies beneath clean, responsive interfaces, meaning any initial unfamiliarity is temporary and easily resolved through iterative usability testing.

In conclusion, the evolution of HCI has transformed complex machines into natural, accessible companions. By continuing to place human needs and empathy at the core of design thinking, future interfaces will make digital experiences even more seamless.`,
    sampleWordCount: 230,
    sampleNotes: [
      'Sử dụng chuẩn xác bộ từ vựng Track 1–3 Unit 2 (omnipresent, goal-oriented tasks, visual feedback, ergonomics, non-expert, technical intricacies).',
    ],
  },
  {
    id: 'u3-urban-design-holistic',
    category: 'u3-u4',
    unitLabel: 'Unit 3 • Urbanization',
    badge: 'Chủ đề Unit 3 (SS7)',
    title: 'Holistic Sustainable Urban Design vs. Singular Environmental Fixes',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    promptText:
      'The rapid urbanization happening on a global scale is placing constant pressure on cities, leading to environmental degradation, infrastructure strain, and biodiversity loss. Some people argue that sustainable urban design is the most effective way to help cities thrive and become more resilient. Others believe that focusing on singular issues such as vehicle emissions or waste management is enough. Discuss both views and give your own opinion.',
    thesisSuggestion:
      'While targeted measures against emissions or waste offer short-term relief, holistic sustainable urban design is indispensable for building truly resilient and thriving cities.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'Đô thị hóa nhanh gây suy thoái môi trường và quá tải hạ tầng (infrastructure strain) → Thesis: cần quy hoạch đô thị bền vững toàn diện (holistic sustainable urban design) thay vì giải pháp đơn lẻ.',
      },
      {
        section: 'Body 1 – Addressing Root Causes Systemically',
        detail:
          'Quy hoạch thành phố nén (compact cities), giao thông công cộng tích hợp và công trình tiết kiệm năng lượng giải quyết đồng thời kẹt xe, ô nhiễm và mất đa dạng sinh học.',
      },
      {
        section: 'Body 2 – Long-term Urban Resilience & Livability',
        detail:
          'Cân bằng 3 trụ cột kinh tế – xã hội – sinh thái, nâng cao chất lượng sống và khả năng chống chịu biến đổi khí hậu (climate change mitigation).',
      },
      {
        section: 'Body 3 – Counterargument & Refutation',
        detail:
          'Phản đề: Tập trung xử lý rác thải hoặc khí thải xe cộ rẻ và dễ triển khai hơn. Phản bác: Giải pháp manh mún (fragmented solutions) chỉ xử lý phần ngọn; nếu quy hoạch giao thông & đất đai tồi, ô nhiễm sẽ tái diễn.',
      },
      {
        section: 'Conclusion',
        detail: 'Khẳng định quy hoạch đô thị tổng thể là chìa khóa duy nhất cho tương lai bền vững.',
      },
    ],
    keyVocab: [
      'environmental degradation',
      'infrastructure strain',
      'biodiversity loss',
      'holistic framework',
      'resilient cities',
      'compact city',
      'climate change mitigation',
    ],
    sampleEssay: `Rapid urbanization on a global scale is placing unprecedented pressure on metropolises, accelerating environmental degradation, infrastructure strain, and biodiversity loss. While some believe that targeting isolated problems like vehicle emissions or waste collection is sufficient, I firmly argue that comprehensive sustainable urban design is essential for building resilient cities.

To begin with, sustainable urban design tackles the root causes of urban decline through an integrated layout. By developing compact neighborhoods, green corridors, energy-efficient buildings, and connected public transit, city planners reduce pollution and habitat destruction simultaneously. Such coordinated strategies enhance overall urban livability rather than merely treating isolated symptoms.

Furthermore, a holistic planning framework balances economic growth, social inclusion, and ecological protection. Climate-responsive infrastructure—such as permeable pavements and renewable energy grids—equips communities to withstand extreme weather while lowering long-term municipal operating costs.

Admittedly, proponents of singular interventions contend that emission caps or expanded recycling programs are more cost-effective and easier to enforce immediately. Nevertheless, fragmented solutions rarely achieve lasting impact if underlying urban sprawl remains unchecked. For instance, restricting car emissions accomplishes little if poor street layouts still force commuters into long daily drives.

In conclusion, although targeted environmental policies provide helpful support, they cannot substitute for holistic sustainable urban design. Only forward-thinking, integrated planning can enable modern cities to thrive without compromising future generations.`,
    sampleWordCount: 222,
    sampleNotes: [
      'Bao phủ từ vựng bài nghe & bài đọc Unit 3 (infrastructure strain, biodiversity loss, holistic framework, resilient cities, urban sprawl).',
    ],
  },
  {
    id: 'u4-modern-architecture',
    category: 'u3-u4',
    unitLabel: 'Unit 4 • Architecture',
    badge: 'Chủ đề Unit 4 (SS8)',
    title: 'Modern Architecture (“Form Follows Function”) vs. Cultural Identity',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    promptText:
      'Modern architecture has moved away from traditional ornamentation and revivalist styles, focusing instead on minimal design, streamlined forms, and the principle that “form follows function.” Some people believe that this shift has improved architectural innovation and better reflects contemporary needs. Others argue that modern architecture has reduced aesthetic richness and weakened cultural identity. Discuss both views and give your own opinion.',
    thesisSuggestion:
      'Although purely stark minimalism risks feeling impersonal, modern functional architecture largely advances design innovation and can coexist harmoniously with local cultural identity.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'Kiến trúc hiện đại chuyển từ trang trí cầu kỳ (ornamentation / revivalist styles) sang tối giản và nguyên lý "form follows function" → Thesis: thúc đẩy đổi mới công năng mà vẫn có thể giữ bản sắc văn hóa.',
      },
      {
        section: 'Body 1 – Functionality, Clean Lines & Contemporary Needs',
        detail:
          'Mặt bằng mở (open floorplans), đường nét tinh gọn (clean lines), cửa kính rộng và mái đua (roof overhangs) tối ưu ánh sáng tự nhiên, giảm nhiễu thị giác (visual noise).',
      },
      {
        section: 'Body 2 – Sustainable & Biophilic Innovation',
        detail:
          'Kết hợp vật liệu bền vững, thiết kế thích ứng khí hậu (climate-responsive design) và không gian ưa sinh thái (biophilic spaces).',
      },
      {
        section: 'Body 3 – Counterargument & Refutation',
        detail:
          'Phản đề: Công trình kính thép tối giản trông lạnh lẽo (cold, sterile) và làm mờ bản sắc văn hóa địa phương. Phản bác: Kiến trúc đương đại khắc phục bằng cách dùng vật liệu bản địa (gỗ, đá), tay nghề thủ công (craftsmanship) tinh tế mà không cần sao chép rập khuôn quá khứ.',
      },
      {
        section: 'Conclusion',
        detail: 'Khi công năng kết hợp sự thấu cảm văn hóa, kiến trúc hiện đại vừa tiện nghi vừa giàu bản sắc.',
      },
    ],
    keyVocab: [
      'form follows function',
      'ornamentation',
      'revivalist styles',
      'clean lines',
      'open floorplans',
      'visual noise',
      'climate-responsive design',
      'cultural identity',
    ],
    sampleEssay: `Modern architecture has departed significantly from elaborate ornamentation and revivalist styles, embracing minimal design, streamlined forms, and the principle that “form follows function.” While critics fear this shift erodes cultural heritage, I believe functional modernism drives vital architectural innovation and can still honor local identity when executed thoughtfully.

First, prioritizing purpose over heavy decoration addresses contemporary living and working needs effectively. Features such as open floorplans, clean lines, and expansive glass walls maximize natural daylight, improve spatial circulation, and reduce visual noise. In addition, practical elements like broad roof overhangs and climate-responsive orientation enhance indoor comfort and energy efficiency.

Second, freed from imitating historical facades, architects can experiment with sustainable design and biophilic spaces that reconnect urban residents with nature. Honest use of durable materials allows structure and proportion to create timeless elegance.

Admittedly, some critics argue that shallow minimalism produces cold, sterile buildings that weaken a city’s cultural identity. Nevertheless, functional design does not require erasing heritage. Contemporary architects increasingly integrate local materials like fitted timber, restrained craftsmanship, and traditional shading principles into clean modern forms, evoking a strong sense of belonging without copying the past.

In conclusion, moving toward functional, streamlined architecture has elevated both usability and environmental performance. When paired with sensitivity to local climate and traditions, modern architecture enriches rather than diminishes our built environment.`,
    sampleWordCount: 226,
    sampleNotes: [
      'Bài mẫu C1 chuẩn chủ đề Unit 4 (khắc phục lỗi nhầm đề HCI ở tài liệu tự soạn cũ), tích hợp đầy đủ từ vựng Unit 4: form follows function, revivalist styles, open floorplans, visual noise, sterile, craftsmanship.',
    ],
  },
  {
    id: 'u5-agentic-ai-workforce',
    category: 'u5-u6',
    unitLabel: 'Unit 5 • Agentic AI',
    badge: 'Chủ đề Unit 5 (SS9)',
    title: 'Will Agentic AI Improve or Reduce the Quality of Future Workforces?',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    promptText:
      'Will agentic AI improve or reduce the quality of future workforces? Write an argumentative essay of 200–250 words supporting your position with clear reasons, examples, and a counterargument with refutation.',
    thesisSuggestion:
      'Despite legitimate concerns regarding skill atrophy and algorithmic bias, agentic AI is poised to elevate workforce quality by automating routine workflows and empowering humans to focus on strategic, nuanced judgment.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'Agentic AI vượt qua các hệ thống phản ứng thụ động (reactive systems) để tự chủ thực hiện mục tiêu → Thesis: nâng tầm chất lượng lực lượng lao động tương lai.',
      },
      {
        section: 'Body 1 – Process Automation & Higher-Value Focus',
        detail:
          'Tự động hóa xử lý hóa đơn, thu thập dữ liệu (data acquisition) qua APIs, giải phóng nhân sự cho công việc sáng tạo và ra quyết định tinh tế (nuanced judgment).',
      },
      {
        section: 'Body 2 – Agile Decision-Making & Enterprise Optimization',
        detail:
          'Hỗ trợ tối ưu chuỗi cung ứng, tuyển dụng nhân tài và quản trị doanh nghiệp nhanh nhạy hơn.',
      },
      {
        section: 'Body 3 – Counterargument & Refutation',
        detail:
          'Phản đề: Phụ thuộc quá mức vào tự động hóa (over-reliance) và thiên kiến thuật toán (algorithmic bias). Phản bác: Khung quản trị chặt chẽ (governance frameworks) và sự giám sát của con người (human oversight) đảm bảo AI đóng vai trò cộng sự an toàn.',
      },
      {
        section: 'Conclusion',
        detail: 'Khẳng định Agentic AI sẽ kiến tạo đội ngũ nhân sự hiệu suất cao và giàu tính đổi mới.',
      },
    ],
    keyVocab: [
      'agentic AI',
      'autonomous, goal-driven',
      'reactive systems',
      'process automation',
      'nuanced tasks',
      'governance frameworks',
      'human oversight',
    ],
    sampleEssay: `In today’s rapidly evolving digital economy, the emergence of agentic AI—systems capable of pursuing complex goals autonomously beyond traditional reactive models—is reshaping employment. While its rapid adoption raises valid concerns, I contend that agentic AI will substantially improve the quality of future workforces.

To begin with, agentic AI elevates productivity by automating repetitive operational workflows with minimal human supervision. Enterprises increasingly integrate autonomous agents via application programming interfaces to handle data acquisition, invoice processing, and routine customer inquiries accurately. Liberated from monotonous tasks, employees can dedicate their energy to nuanced responsibilities requiring creativity, empathy, and strategic judgment.

Furthermore, goal-driven AI systems strengthen organizational decision-making. By analyzing real-time metrics across supply chains and talent acquisition pipelines, agentic tools provide actionable insights that help teams respond to market shifts with greater agility.

Admittedly, critics warn that widespread automation might erode workers’ independent problem-solving skills or introduce algorithmic bias. However, these risks can be effectively mitigated through robust enterprise governance frameworks, predefined ethical constraints, and continuous human oversight. When organizations train staff to audit and collaborate with AI agents rather than passively accept outputs, workforce competence grows stronger.

In conclusion, agentic AI represents a transformative catalyst for human capital. Guided by responsible governance and upskilling, it will cultivate a more innovative, adaptable, and high-performing future workforce.`,
    sampleWordCount: 219,
    sampleNotes: [
      'Kết nối trực tiếp với câu gốc trong Types of paraphrasing.docx & từ vựng Unit 5 (autonomous, reactive models, nuanced, governance frameworks, human oversight).',
    ],
  },
  {
    id: 'u6-agile-vs-waterfall',
    category: 'u5-u6',
    unitLabel: 'Unit 6 • Project Management',
    badge: 'Chủ đề Unit 6 (SS10)',
    title: 'Agile & Scrum Frameworks vs. Traditional Waterfall Management',
    taskType: 'full-essay',
    minWords: 200,
    maxWords: 250,
    marks: 30,
    promptText:
      'Modern organizations are increasingly shifting toward Agile, Scrum, and other flexible project management frameworks to enhance collaboration and improve deliverables. However, some people argue that traditional methodologies such as Waterfall, strict scope control, and detailed Work Breakdown Structures provide stronger risk management and help prevent scope creep. Discuss whether flexible project management methods or traditional approaches lead to more successful project outcomes.',
    thesisSuggestion:
      'While traditional Waterfall structures remain useful for fixed-scope projects, flexible methodologies like Agile and Scrum generally deliver superior project outcomes in today’s dynamic business environment.',
    outlineHints: [
      {
        section: 'Introduction',
        detail:
          'Sự chuyển dịch từ quản lý dự án truyền thống (Waterfall) sang khung linh hoạt (Agile, Scrum) → Thesis: phương pháp linh hoạt mang lại kết quả dự án vượt trội hơn trong kỷ nguyên số.',
      },
      {
        section: 'Body 1 – Iterative Adaptability & Continuous Feedback',
        detail:
          'Chia dự án thành các chu kỳ ngắn (two-week sprints), thu thập phản hồi liên tục từ stakeholders giúp điều chỉnh sản phẩm kịp thời theo biến động thị trường.',
      },
      {
        section: 'Body 2 – Cross-functional Collaboration & Transparency',
        detail:
          'Họp daily stand-up, sprint reviews, sprint retrospectives và bảng Kanban giúp phát hiện sớm blockers và nâng cao chất lượng deliverables.',
      },
      {
        section: 'Body 3 – Counterargument & Refutation',
        detail:
          'Phản đề: Waterfall với WBS cố định kiểm soát ngân sách và ngăn ngừa trượt phạm vi (scope creep) tốt hơn. Phản bác: Kế hoạch cứng nhắc dễ thất bại khi yêu cầu khách hàng thay đổi; Agile vẫn kiểm soát phạm vi hiệu quả nhờ quản trị product backlog theo mức độ ưu tiên.',
      },
      {
        section: 'Conclusion',
        detail: 'Khẳng định tính linh hoạt và cải tiến liên tục của Agile là chìa khóa thành công dự án hiện đại.',
      },
    ],
    keyVocab: [
      'iterative approach',
      'deliverables',
      'stakeholders',
      'Work Breakdown Structure (WBS)',
      'scope creep',
      'daily stand-up',
      'product backlog',
    ],
    sampleEssay: `As modern industries face rapid technological and market shifts, organizations increasingly favor Agile and Scrum over sequential project management methodologies. Although traditional Waterfall frameworks offer structured predictability, I argue that flexible project management approaches generally yield more successful project outcomes.

First, iterative frameworks excel at adapting to evolving customer requirements. By dividing complex initiatives into short two-week sprints, teams deliver functional increments early and gather continuous stakeholder feedback during sprint reviews. Consequently, organizations avoid investing months into rigid plans that may become obsolete before launch.

Second, Agile practices strengthen cross-functional teamwork and risk visibility. Daily stand-up meetings, visual Kanban boards, and regular sprint retrospectives enable members to surface technical blockers promptly, refine workflows, and maintain high-quality deliverables.

Admittedly, proponents of Waterfall contend that predefined timelines, strict scope control, and detailed Work Breakdown Structures better prevent budget overruns and scope creep. Nevertheless, rigid sequential stages often prove fragile in fast-moving software and business environments where change is inevitable. Moreover, disciplined Agile teams prevent uncontrolled scope creep effectively by prioritizing tasks transparently within a managed product backlog.

In conclusion, while Waterfall retains value in static construction or regulatory projects, flexible frameworks like Agile and Scrum drive superior innovation, speed, and customer value across modern organizations.`,
    sampleWordCount: 208,
    sampleNotes: [
      'Tích hợp trọn vẹn thuật ngữ Unit 6 (two-week sprints, stakeholder feedback, sprint reviews, daily stand-up, blockers, deliverables, WBS, scope creep, product backlog).',
    ],
  },
  // --- OFFICIAL LMS SHORT PARAGRAPH DRILLS ([1], [2], [3] from Đề writing mẫu_Lms) ---
  {
    id: 'lms-task1-emerging-media-para',
    category: 'lms',
    unitLabel: 'Unit 1 • LMS Practice [1]',
    badge: 'Bài tập LMS [1] (10đ)',
    title: 'LMS [1]: Writing an Introduction Paragraph from Notes (Emerging Media)',
    taskType: 'intro-paragraph',
    minWords: 70,
    maxWords: 80,
    marks: 10,
    promptText:
      'Use the following notes on the topic of Emerging Media to write an introduction paragraph (within 70–80 words).',
    bulletNotes: [
      'Emerging media giving companies / brands ways to engage with customers in new / creative ways',
      'Advertising / associated brands - now part of a people’s experience',
      "Digital ad platforms like Amazon's advertising business / putting customer at center",
      'Showing ads relevant / helpful - likely to strengthen customer loyalty and happiness',
      'Emerging media profoundly changed advertising - making it more effective, more efficient, / more fun for everybody involved.',
    ],
    thesisSuggestion:
      'Emerging media has profoundly changed advertising - making it more effective, more efficient, and more fun for everybody involved.',
    outlineHints: [
      { section: '1st sentence (Topic sentence)', detail: 'Giới thiệu cách emerging media giúp thương hiệu kết nối sáng tạo với khách hàng.' },
      { section: '2nd + 3rd sentences (Supporting sentences)', detail: 'Quảng cáo gắn liền trải nghiệm người dùng; ví dụ nền tảng số như Amazon đặt khách hàng làm trung tâm với quảng cáo hữu ích.' },
      { section: 'Last sentence (Concluding / Thesis sentence)', detail: 'Đúc kết tác động sâu sắc giúp quảng cáo hiệu quả, tối ưu và thú vị hơn.' },
    ],
    keyVocab: [
      'emerging media',
      'engage with customers',
      'associated brands',
      'customer loyalty',
      'profoundly changed',
    ],
    sampleEssay: `Emerging media gives companies and brands ways to engage with their customers in new and creative ways. Advertising and the associated brands are now part of a people’s experience. Even digital ad platforms like Amazon's advertising business are putting the customer at the center, and only showing ads that are relevant, helpful, and likely to strengthen customer loyalty and happiness. Emerging media has profoundly changed advertising - making it more effective, more efficient, and more fun for everybody involved.`,
    sampleWordCount: 79,
    sampleNotes: [
      'Đáp án chính thức trên UEH LMS (79 từ — nằm chuẩn trong khung 70–80 từ).',
      'Cấu trúc chuẩn LMS: Câu 1 = Topic sentence | Câu 2 + 3 = Supporting sentences | Câu cuối = Concluding sentence.',
    ],
  },
  {
    id: 'lms-task2-mass-comm-intro',
    category: 'lms',
    unitLabel: 'Unit 1 • LMS Practice [2]',
    badge: 'Bài tập LMS [2] (10đ)',
    title: 'LMS [2]: Building an Argumentative Essay Introduction (Mass Communication)',
    taskType: 'intro-paragraph',
    minWords: 70,
    maxWords: 80,
    marks: 10,
    promptText:
      'With the following sentences, build an Introduction of an argumentative essay, including a hook, background info, and a thesis statement (within 70–80 words).',
    bulletNotes: [
      'Mass communication involves sharing information, ideas, news, and entertainment with a wide audience through various media.',
      'This field includes the creation, production, and distribution of content on platforms such as TV, radio, print media, and social media.',
      'It significantly shapes public opinion, social trends, and global information flow.',
      'A range of professionals, including journalists and marketers, work together to convey messages.',
      'Its impact on society, politics, economics, and culture makes it a crucial area of study.',
    ],
    thesisSuggestion:
      'With its significant impact on society, politics, and culture, studying mass communication is essential for understanding its effects on our lives.',
    outlineHints: [
      { section: '1st sentence (The Hook)', detail: 'Nêu vai trò thiết yếu của truyền thông đại chúng trong thế giới hiện đại.' },
      { section: '2nd + 3rd sentences (Background Info)', detail: 'Phạm vi sản xuất/phân phối nội dung đa nền tảng và sức ảnh hưởng lên dư luận, xu hướng xã hội.' },
      { section: 'Last sentence (The Thesis Statement)', detail: 'Khẳng định tầm quan trọng sống còn của việc nghiên cứu truyền thông đại chúng.' },
    ],
    keyVocab: [
      'mass communication',
      'media channels',
      'distribution of content',
      'public opinion',
      'global information flow',
    ],
    sampleEssay: `Mass communication plays a crucial role in our modern world by spreading information, ideas, news, and entertainment through various media channels. This field includes the creation and distribution of content across platforms like TV, radio, print media, and social media. It profoundly influences public opinion, social trends, and global information flow. With its significant impact on society, politics, and culture, studying mass communication is essential for understanding its effects on our lives.`,
    sampleWordCount: 73,
    sampleNotes: [
      'Đáp án chính thức trên UEH LMS (73 từ — chuẩn khung 70–80 từ).',
      'Cấu trúc chuẩn LMS: Câu 1 = The hook | Câu 2 + 3 = Background info | Câu cuối = The thesis statement.',
    ],
  },
  {
    id: 'lms-task3-influencer-conclusion',
    category: 'lms',
    unitLabel: 'Unit 1 • LMS Practice [3]',
    badge: 'Bài tập LMS [3] (10đ)',
    title: 'LMS [3]: Writing a Conclusion Paragraph (Influencer Marketing)',
    taskType: 'conclusion-paragraph',
    minWords: 50,
    maxWords: 60,
    marks: 10,
    contextText:
      'Provided Introduction: "Influencer marketing is a powerful tool in today\'s advertising world, especially with the rise of social media. Influencers can significantly shape consumer opinions and behaviors. This essay argues that influencer marketing is crucial for modern advertising because it builds trust and effectively reaches specific audiences."',
    promptText:
      'With this topic (The Role of Influencer Marketing in Modern Advertising Strategies) and the provided introduction paragraph above, write the Conclusion (within 50–60 words), including summarized main points, restated thesis, and closing statement.',
    thesisSuggestion:
      'In conclusion, influencer marketing is vital in modern advertising as it builds trust and engages specific audiences.',
    outlineHints: [
      { section: '1st sentence (Restate Thesis)', detail: 'Paraphrase lại câu Thesis ở đoạn Mở bài (crucial -> vital, reaches -> engages).' },
      { section: '2nd sentence (Summarize Argument & Counterargument)', detail: 'Tóm tắt ngắn gọn lo ngại về tính chân thực (authenticity) và giải pháp hợp tác minh bạch.' },
      { section: 'Last sentence (Closing Statement)', detail: 'Dự đoán xu hướng phát triển mạnh mẽ của influencer marketing trong các chiến dịch tương lai.' },
    ],
    keyVocab: [
      'vital in modern advertising',
      'engages specific audiences',
      'authenticity',
      'transparent partnerships',
      'advertising campaigns',
    ],
    sampleEssay: `In conclusion, influencer marketing is vital in modern advertising as it builds trust and engages specific audiences. Despite concerns about authenticity, they can be handled through careful selection and transparent partnerships. As social media grows, this kind of marketing will be able to increase sharply, making it an essential part of successful advertising campaigns.`,
    sampleWordCount: 52,
    sampleNotes: [
      'Đáp án chính thức trên UEH LMS (52 từ — chuẩn khung 50–60 từ).',
      'Cấu trúc chuẩn LMS: Câu 1 = Restate the thesis | Câu 2 = Summarize argument & counterargument | Câu cuối = Closing statement.',
    ],
  },
];

// ============================================================================
// 3. QUICK REFERENCE TABS (TIPS): B2 vs C1, PARAPHRASING, HEDGING, STRUCTURE
// ============================================================================

export const B2_C1_LEVEL_OVERVIEW = {
  topicPrompt: 'Some people think tablets and laptops should replace books in schools. Do you agree or disagree?',
  b2Summary: 'CEFR B2 (Upper-Intermediate ≈ IELTS 5.5–6.5): Hiểu ý chính, viết luận đơn giản với lý lẽ rõ, nhưng từ vựng và cấu trúc câu còn hạn chế.',
  c1Summary: 'CEFR C1 (Advanced ≈ IELTS 7.0–8.0): Diễn đạt mạch lạc, logic sâu, dùng collocations học thuật đa dạng, kiểm soát tốt ngữ pháp phức tạp & hedging.',
};

export const B2_VS_C1_COMPARISON: B2C1ComparisonRow[] = [
  {
    section: 'Introduction (Mở bài)',
    b2Text:
      'Technology is changing the way students learn in schools. Many people believe that tablets and laptops should replace traditional books. I agree with this idea to some extent, because digital devices are efficient and also prepare students for the future.',
    c1Text:
      'With the rapid digitalisation of education, the debate over whether tablets and laptops should entirely replace printed books in schools has become increasingly relevant. While acknowledging that traditional books retain certain pedagogical value, I argue that digital devices should gradually take over due to their efficiency, sustainability, and alignment with future skill requirements.',
    c1Highlights: ['rapid digitalisation', 'pedagogical value', 'sustainability', 'alignment with future skill requirements'],
    differencesVi:
      'B2 dùng câu đơn và từ phổ thông (efficient, prepare for the future). C1 danh từ hóa mở đầu, dùng mệnh đề nhượng bộ (While acknowledging...) và từ học thuật đắt giá.',
  },
  {
    section: 'Body 1 – Efficiency (Hiệu quả & Chi phí)',
    b2Text:
      'One clear advantage of using tablets is that they can save costs and update learning materials easily. For example, a report by UNESCO in 2022 showed that many schools adopted e-learning in order to reduce the expense of printing textbooks. With digital devices, teachers and students can access the latest information quickly, which makes learning more practical.',
    c1Text:
      'One compelling reason is cost-effectiveness and accessibility. Unlike printed books, digital resources can be updated instantly and distributed widely at minimal cost. For instance, UNESCO (2022) highlighted that e-learning adoption in developing nations not only reduced expenses but also expanded access to up-to-date content. This demonstrates how digital tools can democratise education and ensure financial sustainability.',
    c1Highlights: ['compelling reason', 'cost-effectiveness', 'up-to-date content', 'democratise education', 'financial sustainability'],
    differencesVi:
      'B2 giải thích ngắn, trực diện. C1 nâng cấp lên collocations học thuật (cost-effectiveness, democratise education, financial sustainability) và phân tích ý nghĩa xã hội sâu hơn.',
  },
  {
    section: 'Body 2 – Future Skills (Kỹ năng tương lai)',
    b2Text:
      'Another reason is that digital tools help students improve their digital skills. Today, digital literacy is one of the most important skills for jobs. If schools introduce technology early, students will be better prepared for future careers. In addition, using laptops and tablets makes the learning process more interactive and motivating.',
    c1Text:
      'Furthermore, integrating technology into classrooms fosters essential 21st-century competencies. Surveys consistently indicate that digital literacy and transferable skills are among the top requirements for employability. By introducing technology early, schools not only enhance academic outcomes but also equip learners with the adaptability required in a globalised labour market. Moreover, digital platforms enrich the learning experience, making it more engaging and collaborative.',
    c1Highlights: ['fosters essential 21st-century competencies', 'transferable skills', 'employability', 'globalised labour market'],
    differencesVi:
      'B2 dùng từ đơn giản (improve digital skills, important for jobs). C1 thay bằng cụm danh từ học thuật chuẩn C1 (21st-century competencies, employability, adaptability) và cấu trúc "not only... but also...".',
  },
  {
    section: 'Counterargument & Rebuttal (Phản biện & Bác bỏ)',
    b2Text:
      'Some critics argue that tablets may distract students. However, this problem can be controlled if schools create clear rules and supervise students’ use of devices in the classroom.',
    c1Text:
      'Admittedly, critics contend that tablets might lead to distraction or even dependency. Nevertheless, such issues largely stem from poor regulation rather than the devices themselves. With appropriate digital policies and classroom management, the potential drawbacks can be effectively mitigated, allowing the advantages to outweigh the harms.',
    c1Highlights: ['Admittedly, critics contend', 'largely stem from', 'appropriate digital policies', 'effectively mitigated'],
    differencesVi:
      'B2 phản bác ngắn (rules can control). C1 mở đầu bằng "Admittedly", phân tách nguyên nhân gốc rễ ("stem from poor regulation rather than the devices themselves") và dùng bị động học thuật ("effectively mitigated").',
  },
  {
    section: 'Conclusion (Kết bài)',
    b2Text:
      'In conclusion, despite some disadvantages, the benefits of using tablets and laptops are greater. Therefore, schools should gradually replace traditional books with digital devices. (200 words, B2)',
    c1Text:
      'In conclusion, although digital devices may present certain challenges, their advantages in terms of efficiency, sustainability, and future readiness clearly outweigh the drawbacks. Consequently, a gradual but strategic replacement of traditional books with tablets is both inevitable and desirable. (255 words, C1)',
    c1Highlights: ['future readiness', 'clearly outweigh the drawbacks', 'gradual but strategic replacement', 'inevitable and desirable'],
    differencesVi:
      'B2 kết luận đơn giản (benefits are greater). C1 tổng hợp lại 3 trụ cột danh từ hóa và chốt bằng cặp tính từ học thuật mạnh mẽ (inevitable and desirable).',
  },
];

export const PARAPHRASE_TYPES_GUIDE: {
  originalSentence: string;
  types: ParaphraseTypeExample[];
  fourSteps: { step: string; detailVi: string; example: string }[];
  checklistRows: { step: string; before: string; after: string }[];
  finalCombined: string;
} = {
  originalSentence:
    'Agentic AI represents a significant evolution in artificial intelligence, moving beyond reactive systems to create autonomous, goal-driven solutions that operate with minimal human supervision.',
  types: [
    {
      id: 'type-1-synonyms',
      typeEn: '1. Using synonyms',
      typeVi: 'Thay từ đồng nghĩa / gần nghĩa',
      paraphrased:
        'Agentic AI marks an important advancement in artificial intelligence, surpassing reactive systems to build independent, goal-oriented solutions that need little human oversight.',
      changedHighlights: ['marks an important advancement', 'surpassing', 'build independent, goal-oriented solutions', 'need little human oversight'],
      tipVi: 'Giữ khung câu nhưng thay các cụm từ khóa bằng từ đồng nghĩa học thuật (significant evolution → important advancement; supervision → oversight).',
    },
    {
      id: 'type-2-structure',
      typeEn: '2. Changing sentence structure',
      typeVi: 'Đổi cấu trúc câu (Chủ động ↔ Bị động / Mệnh đề quan hệ)',
      paraphrased:
        'A major evolution in artificial intelligence is represented by Agentic AI, which moves past reactive systems to deliver autonomous, goal-driven solutions with minimal human control.',
      changedHighlights: ['is represented by Agentic AI', 'which moves past'],
      tipVi: 'Đưa tân ngữ lên làm chủ ngữ bị động ("is represented by") và nối vế sau bằng mệnh đề quan hệ "which...".',
    },
    {
      id: 'type-3-pos',
      typeEn: '3. Changing parts of speech',
      typeVi: 'Đổi từ loại / Danh từ hóa (Nominalization)',
      paraphrased:
        'The emergence of Agentic AI is a major evolution in artificial intelligence, enabling the creation of autonomous and goal-driven systems that function with limited human supervision.',
      changedHighlights: ['The emergence of', 'enabling the creation of', 'function with limited'],
      tipVi: 'Biến động từ thành cụm danh từ học thuật (to create → enabling the creation of) giúp câu trang trọng chuẩn C1.',
    },
    {
      id: 'type-4-simplify',
      typeEn: '4. Simplifying the sentence',
      typeVi: 'Rút gọn / Tinh giản câu dài',
      paraphrased:
        'Agentic AI is a big step forward for AI, going beyond reactive systems to work independently with little human guidance.',
      changedHighlights: ['to work independently with', 'little human guidance'],
      tipVi: 'Cô đọng mệnh đề dài thành cụm động từ nguyên mẫu + trạng từ ("to work independently") khi cần tóm tắt ý ở Kết bài.',
    },
    {
      id: 'type-5-expand',
      typeEn: '5. Expansion',
      typeVi: 'Mở rộng / Làm rõ sắc thái học thuật',
      paraphrased:
        'Agentic AI signifies a transformative stage in the progress of artificial intelligence, advancing past traditional reactive models and enabling the design of autonomous, purpose-driven systems that can operate with very little involvement from humans.',
      changedHighlights: ['in the progress of', 'advancing past traditional', 'the design of', 'that can operate with very little'],
      tipVi: 'Làm rõ thêm bối cảnh học thuật (traditional reactive models, purpose-driven systems) khi cần phát triển câu giải thích ở Thân bài.',
    },
  ],
  fourSteps: [
    {
      step: 'Bước 1: Đọc – Hiểu ý chính',
      detailVi: 'Xác định thông điệp cốt lõi (What, Why, How) bằng từ khóa ngắn.',
      example: 'Agentic AI → big progress in AI, reactive → autonomous, less human input.',
    },
    {
      step: 'Bước 2: Thay từ vựng (Synonyms)',
      detailVi: 'Tìm từ đồng nghĩa hoặc collocation tương đương, giữ nguyên thuật ngữ cốt lõi không thể thay (như "Agentic AI").',
      example: 'significant → major / notable; autonomous → independent; supervision → oversight.',
    },
    {
      step: 'Bước 3: Biến đổi cấu trúc & Từ loại',
      detailVi: 'Đổi Chủ động ↔ Bị động, Verb ↔ Noun (Nominalization), hoặc đảo mệnh đề.',
      example: 'AI represents a major step → A major step in AI is represented by...',
    },
    {
      step: 'Bước 4: Kiểm tra nghĩa & Độ tự nhiên',
      detailVi: 'Đối chiếu câu gốc để đảm bảo giữ trọn 100% ý nghĩa nhưng khác biệt hoàn toàn về cách diễn đạt.',
      example: 'Đọc lại mạch câu xem ngữ pháp và giới từ đi kèm đã mượt chưa.',
    },
  ],
  checklistRows: [
    {
      step: '1. Hiểu ý chính',
      before: 'Agentic AI → tiến hóa AI, vượt reactive → autonomous',
      after: 'Ghi chú khung ý cốt lõi trước khi viết lại',
    },
    {
      step: '2. Đổi từ vựng',
      before: 'significant evolution / minimal supervision',
      after: 'major advancement / little human oversight',
    },
    {
      step: '3. Thay cấu trúc',
      before: 'Agentic AI represents...',
      after: 'A major advancement in AI is represented by Agentic AI...',
    },
    {
      step: '4. Đổi từ loại',
      before: 'to create autonomous solutions',
      after: 'enabling the creation of autonomous solutions',
    },
    {
      step: '5. Điều chỉnh độ dài',
      before: 'Mệnh đề phụ dài dòng',
      after: 'Rút gọn hoặc mở rộng tùy vị trí Thesis / Body / Conclusion',
    },
  ],
  finalCombined:
    'Agentic AI marks a major advancement in artificial intelligence, moving past reactive systems toward independent, goal-focused solutions that require minimal human oversight.',
};

export const HEDGING_LANGUAGE_BANK: HedgingCategory[] = [
  {
    id: 'hedge-opinion',
    titleEn: 'Giving a Careful Opinion',
    titleVi: 'Đưa ra nhận định thận trọng (Tránh áp đặt)',
    usageVi: 'Dùng khi nêu quan điểm học thuật hoặc đánh giá thiết kế/xu hướng một cách khách quan.',
    phrases: [
      { text: 'It appears that...', example: 'It appears that the design may need further revision.' },
      { text: 'It seems that...', example: 'It seems that excessive screen time may affect attention spans.' },
      { text: 'It is likely that...', example: 'It is likely that autonomous agents will reshape routine workflows.' },
      { text: 'There is some evidence to suggest that...', example: 'There is some evidence to suggest that social media might increase social fatigue.' },
    ],
  },
  {
    id: 'hedge-problem',
    titleEn: 'Identifying a Possible Problem',
    titleVi: 'Chỉ ra vấn đề tiềm ẩn (Không quy chụp 100%)',
    usageVi: 'Tránh dùng "will definitely / always"; dùng modal verbs + quantifiers ("some users").',
    phrases: [
      { text: 'This could lead to...', example: 'This could lead to readability problems for some users.' },
      { text: 'This may cause...', example: 'This may cause some users difficulty when completing the task.' },
      { text: 'Users might find it difficult to...', example: 'Users might find it difficult to understand the unfamiliar icon.' },
      { text: '...tend(s) to...', example: 'Fragmented urban policies tend to address symptoms rather than root causes.' },
    ],
  },
  {
    id: 'hedge-criticism',
    titleEn: 'Softening Criticism',
    titleVi: 'Làm mềm lời phê bình / Phản đề',
    usageVi: 'Giúp phản hồi chuyên nghiệp trong UX/UI và viết đoạn Counterargument tinh tế.',
    phrases: [
      { text: '...seems somewhat...', example: 'The interface seems somewhat confusing for first-time users.' },
      { text: '...appears rather...', example: 'The layout appears rather crowded to some users.' },
      { text: '...may not be ... enough', example: 'The instructions may not be clear enough for some new users.' },
      { text: 'Admittedly, some critics contend that...', example: 'Admittedly, some critics contend that high upfront costs strain city budgets.' },
    ],
  },
  {
    id: 'hedge-suggestion',
    titleEn: 'Hedged Suggestions & Evaluating Improvements',
    titleVi: 'Đề xuất giải pháp & Đánh giá cải tiến (Kết bài / Refutation)',
    usageVi: 'Thay cho "must / the only solution" bằng ngôn ngữ đề xuất mang tính xây dựng.',
    phrases: [
      { text: 'One possible solution is to...', example: 'One possible solution is to make the navigation menu more visible.' },
      { text: 'It might be better to...', example: 'It might be better to increase the button’s color contrast.' },
      { text: 'The system could be improved by...', example: 'The educational process could be improved by pairing AI with human mentorship.' },
      { text: 'This may reduce / could help...', example: 'This redesign could help some users complete goal-oriented tasks more easily.' },
    ],
  },
];

export const ESSAY_STRUCTURE_GUIDE = {
  peelSteps: [
    {
      letter: 'P',
      name: 'Point (Topic Sentence)',
      meaningVi: 'Nêu luận điểm chính của đoạn thân bài rõ ràng ngay câu đầu.',
      example: 'One compelling benefit of TikTok is that it fosters creative self-expression among youth.',
    },
    {
      letter: 'E',
      name: 'Explain (Giải thích logic)',
      meaningVi: 'Làm rõ cơ chế tại sao luận điểm đó đúng, không chỉ liệt kê.',
      example: 'Short-form video tools enable users to share opinions and talents in an engaging, low-barrier format.',
    },
    {
      letter: 'E',
      name: 'Evidence / Example (Bằng chứng)',
      meaningVi: 'Đưa ví dụ thực tế, báo cáo (UNESCO, khảo sát) hoặc tình huống cụ thể.',
      example: 'For instance, many shy students gain communicative confidence by posting educational clips and receiving peer feedback.',
    },
    {
      letter: 'L',
      name: 'Link (Kết nối về Thesis)',
      meaningVi: 'Khẳng định lại ý nghĩa của đoạn đối với luận đề chung.',
      example: 'Therefore, the platform empowers young people to find their voice and connect meaningfully.',
    },
  ],
  introTemplates: [
    'With the rapid development of [context], the debate over [topic] has intensified. While acknowledging [opposing view], I contend that [your position].',
    'In recent years, [topic] has attracted widespread attention due to its profound impact on [area]. This essay argues that [your position] because of [reason 1] and [reason 2].',
    'Although there are valid arguments on both sides of [topic], I firmly maintain that [your position].',
    'As [topic] continues to reshape modern society, the question arises whether [issue]. This essay will demonstrate that [your position].',
  ],
  counterTemplates: [
    'Admittedly, some critics argue that [counterargument]. However, this view overlooks the fact that [rebuttal].',
    'Opponents often claim that [counterargument]. Nevertheless, such concerns largely stem from [cause] and can be mitigated through [solution].',
    'While [counterargument] may seem valid in the short term, the long-term benefits of [your stance] clearly outweigh these drawbacks.',
    'Some believe that [counterargument]. This perspective, however, is too narrow, as it fails to consider [rebuttal].',
  ],
  evidencePhrases: [
    'According to a recent report published by [organization], ...',
    'Empirical evidence consistently suggests that ...',
    'Surveys and industry observations indicate that ...',
    'For instance, real-world implementations demonstrate that ...',
    'Case studies in sustainable development have illustrated that ...',
  ],
  conclusionTemplates: [
    'In conclusion, although [acknowledge counterargument], the evidence strongly suggests that [your position].',
    'In short, despite short-term challenges regarding [counterargument], the advantages of [your stance] in terms of [reason 1] and [reason 2] remain undeniable.',
    'Ultimately, if implemented with proper governance, [topic] has the transformative potential to [positive outcome] for future generations.',
  ],
};

// ============================================================================
// 4. PARAPHRASE DRILLS (MODE 2) — Types of paraphrasing.docx & Writing U3/LMS
// ============================================================================

export const PARAPHRASE_DRILLS: ParaphraseDrillItem[] = [
  {
    id: 'para-u5-synonyms',
    unitLabel: 'Unit 5 • Agentic AI',
    sourceLabel: 'Types of paraphrasing.docx (#1)',
    technique: 'synonym',
    techniqueLabelVi: 'Thay từ đồng nghĩa (Synonym Replacement)',
    original:
      'Agentic AI represents a significant evolution in artificial intelligence, moving beyond reactive systems to create autonomous, goal-driven solutions that operate with minimal human supervision.',
    bracketHints: ['marks', 'important advancement', 'surpassing', 'independent, goal-oriented', 'little human oversight'],
    modelC1:
      'Agentic AI marks an important advancement in artificial intelligence, surpassing reactive systems to build independent, goal-oriented solutions that need little human oversight.',
    transformations: [
      { from: 'represents a significant evolution', to: 'marks an important advancement', note: 'Thay động từ + cụm danh từ học thuật' },
      { from: 'moving beyond', to: 'surpassing', note: 'Động từ V-ing súc tích hơn' },
      { from: 'create autonomous, goal-driven', to: 'build independent, goal-oriented', note: 'Cặp tính từ ghép đồng nghĩa' },
      { from: 'operate with minimal human supervision', to: 'need little human oversight', note: 'supervision → oversight (chuẩn C1)' },
    ],
    explanationVi:
      'Giữ nguyên khung mệnh đề nhưng thay thế đồng bộ 4 cụm từ khóa bằng từ đồng nghĩa học thuật chính xác, không làm lệch sắc thái chuyên ngành AI.',
  },
  {
    id: 'para-u5-voice',
    unitLabel: 'Unit 5 • Agentic AI',
    sourceLabel: 'Types of paraphrasing.docx (#2)',
    technique: 'voice',
    techniqueLabelVi: 'Chủ động ↔ Bị động (Active ↔ Passive Voice)',
    original:
      'Agentic AI represents a significant evolution in artificial intelligence, moving beyond reactive systems to create autonomous, goal-driven solutions that operate with minimal human supervision.',
    bracketHints: ['A major evolution', 'is represented by', 'which moves past', 'deliver', 'minimal human control'],
    modelC1:
      'A major evolution in artificial intelligence is represented by Agentic AI, which moves past reactive systems to deliver autonomous, goal-driven solutions with minimal human control.',
    transformations: [
      { from: 'Agentic AI represents a significant evolution', to: 'A major evolution in AI is represented by Agentic AI', note: 'Đảo tân ngữ lên đầu + chia bị động' },
      { from: ', moving beyond...', to: ', which moves past...', note: 'Chuyển cụm phân từ sang mệnh đề quan hệ bổ nghĩa' },
      { from: 'to create ... supervision', to: 'to deliver ... minimal human control', note: 'Thay động từ & danh từ tương đương' },
    ],
    explanationVi:
      'Đảo cụm danh từ kết quả ("A major evolution in artificial intelligence") lên đầu câu ở thể bị động giúp nhấn mạnh tầm vóc bước tiến công nghệ trước khi nêu tên Agentic AI.',
  },
  {
    id: 'para-u5-nominalization',
    unitLabel: 'Unit 5 • Agentic AI',
    sourceLabel: 'Types of paraphrasing.docx (#3)',
    technique: 'nominalization',
    techniqueLabelVi: 'Đổi từ loại / Danh từ hóa (Word Form / Nominalization)',
    original:
      'Agentic AI represents a significant evolution in artificial intelligence, moving beyond reactive systems to create autonomous, goal-driven solutions that operate with minimal human supervision.',
    bracketHints: ['The emergence of', 'enabling the creation of', 'function with', 'limited human supervision'],
    modelC1:
      'The emergence of Agentic AI is a major evolution in artificial intelligence, enabling the creation of autonomous and goal-driven systems that function with limited human supervision.',
    transformations: [
      { from: 'Agentic AI represents...', to: 'The emergence of Agentic AI is...', note: 'Thêm danh từ hóa mở đầu chủ ngữ' },
      { from: 'to create autonomous... solutions', to: 'enabling the creation of autonomous... systems', note: 'Verb (create) → Noun (the creation of)' },
      { from: 'operate with minimal', to: 'function with limited', note: 'Thay động từ & tính từ mức độ' },
    ],
    explanationVi:
      'Danh từ hóa động từ ("to create" → "enabling the creation of") là kỹ thuật đặc trưng nhất để nâng câu văn từ B2 lên C1 Academic.',
  },
  {
    id: 'para-u5-combined',
    unitLabel: 'Unit 5 • Agentic AI',
    sourceLabel: 'Types of paraphrasing.docx (4-Step Final)',
    technique: 'combined',
    techniqueLabelVi: 'Kết hợp đa kỹ thuật C1 (Combining Techniques)',
    original:
      'Agentic AI represents a significant evolution in artificial intelligence, moving beyond reactive systems to create autonomous, goal-driven solutions that operate with minimal human supervision.',
    bracketHints: ['marks a major advancement', 'moving past / shifting from', 'independent, goal-focused', 'require minimal human oversight'],
    modelC1:
      'Agentic AI marks a major advancement in artificial intelligence, moving past reactive systems toward independent, goal-focused solutions that require minimal human oversight.',
    altModel:
      'Simplified version: Agentic AI is a big step forward for AI, going beyond reactive systems to work independently with little human guidance.',
    transformations: [
      { from: 'represents a significant evolution', to: 'marks a major advancement', note: 'Collocation học thuật mạnh' },
      { from: 'moving beyond ... to create', to: 'moving past ... toward', note: 'Rút gọn cấu trúc giới từ chỉ hướng phát triển' },
      { from: 'autonomous, goal-driven', to: 'independent, goal-focused', note: 'Paraphrase cặp tính từ ghép' },
      { from: 'operate with minimal human supervision', to: 'require minimal human oversight', note: 'Đổi động từ nội sang ngoại động từ + oversight' },
    ],
    explanationVi:
      'Áp dụng trọn vẹn công thức 4 bước trong tài liệu CTD2: đổi từ vựng + rút gọn cấu trúc chuyển tiếp ("moving past... toward...") + thay từ đồng nghĩa chuẩn xác.',
  },
  {
    id: 'para-u3-bis-1',
    unitLabel: 'Unit 3/5 • Information Systems',
    sourceLabel: 'TACN2 - CTD WRITING U3.docx (#1)',
    technique: 'combined',
    techniqueLabelVi: 'Kết hợp đa kỹ thuật C1 (Combining Techniques)',
    original:
      'Business information systems are utilized at all levels of an organization, including human resources and technical support, and many of those systems are under the “umbrella” of a larger, organization-wide system.',
    bracketHints: ['employed', 'across various levels', 'such as', 'operate within'],
    modelC1:
      'Business information systems, which are employed across various levels of an organization such as human resources and technical support, often operate within a larger, organization-wide system.',
    transformations: [
      { from: 'are utilized at all levels', to: 'which are employed across various levels', note: 'Nén mệnh đề đầu thành mệnh đề quan hệ không xác định' },
      { from: 'including', to: 'such as', note: 'Thay từ dẫn ví dụ' },
      { from: 'are under the “umbrella” of', to: 'often operate within', note: 'Thay ẩn dụ đời thường bằng cụm động từ học thuật' },
    ],
    explanationVi:
      'Bài tập chuẩn CTD2 Unit 3: Gộp câu ghép dài có "and many of those systems..." thành câu phức dùng mệnh đề quan hệ "which are employed..." và thay thành ngữ "under the umbrella of" bằng "operate within".',
  },
  {
    id: 'para-u3-bis-2',
    unitLabel: 'Unit 3/5 • Information Systems',
    sourceLabel: 'TACN2 - CTD WRITING U3.docx (#2)',
    technique: 'restructuring',
    techniqueLabelVi: 'Biến đổi cấu trúc mệnh đề (Clause Restructuring)',
    original:
      'The information systems used in companies worldwide vary by purpose, and separate divisions of one company may employ separate systems.',
    bracketHints: ['utilized', 'varying', 'distinct', 'a single company'],
    modelC1:
      'The information systems utilized by companies worldwide, varying in purpose, may be distinct among separate divisions within a single company.',
    transformations: [
      { from: 'used in companies', to: 'utilized by companies', note: 'Nâng cấp động từ phân từ quá khứ trang trọng' },
      { from: 'vary by purpose, and...', to: ', varying in purpose,', note: 'Rút gọn mệnh đề độc lập thành cụm hiện tại phân từ (V-ing)' },
      { from: 'employ separate systems / one company', to: 'may be distinct ... within a single company', note: 'Đổi động từ sang tính từ vị ngữ "distinct"' },
    ],
    explanationVi:
      'Biến câu ghép 2 mệnh đề nối bằng "and" thành 1 câu phức tinh gọn bằng cách rút gọn mệnh đề "vary by purpose" thành cụm phân từ ", varying in purpose,".',
  },
  {
    id: 'para-u3-dss-3',
    unitLabel: 'Unit 3/5 • Decision Support Systems',
    sourceLabel: 'TACN2 - CTD WRITING U3.docx (#3)',
    technique: 'restructuring',
    techniqueLabelVi: 'Biến đổi cấu trúc mệnh đề (Clause Restructuring)',
    original:
      'Managers and employees require data in order to choose which direction to go, and a Decision Support System (DSS) can sift through all the data, eliminate irrelevant data, and present useful information that will justify their choices.',
    bracketHints: ['require', 'to determine', 'course of action', 'rely on', 'filters', 'removing', 'presenting', 'justifying'],
    modelC1:
      'Managers and employees, who require data to determine their course of action, can rely on a Decision Support System (DSS) that filters through all available data, removing irrelevant information and presenting useful insights justifying their decisions.',
    transformations: [
      { from: 'in order to choose which direction to go', to: 'to determine their course of action', note: 'Nâng cụm khẩu ngữ lên collocation quản trị C1' },
      { from: 'sift through ... eliminate ... and present', to: 'filters through ..., removing ... and presenting', note: 'Chuyển chuỗi động từ sang cấu trúc phân từ song song' },
      { from: 'information that will justify their choices', to: 'insights justifying their decisions', note: 'Rút gọn mệnh đề quan hệ + nâng cấp từ vựng' },
    ],
    explanationVi:
      'Thay cụm khẩu ngữ "choose which direction to go" bằng collocation học thuật đắt giá "determine their course of action" và gom chủ ngữ về "Managers and employees, who... can rely on...".',
  },
  {
    id: 'para-u3-kms-4',
    unitLabel: 'Unit 3/5 • Knowledge Management',
    sourceLabel: 'TACN2 - CTD WRITING U3.docx (#4)',
    technique: 'synonym',
    techniqueLabelVi: 'Thay từ đồng nghĩa (Synonym Replacement)',
    original:
      'A Knowledge Management System (KMS) is often used for sharing information between employees and is a useful tool when you need to immediately access company data.',
    bracketHints: ['frequently employed', 'among employees', 'serves as a valuable tool', 'promptly accessing', 'when needed'],
    modelC1:
      'A Knowledge Management System (KMS) is frequently employed for sharing information among employees, and serves as a valuable tool for promptly accessing company data when needed.',
    transformations: [
      { from: 'is often used', to: 'is frequently employed', note: 'Nâng cấp trạng từ + động từ học thuật' },
      { from: 'between employees', to: 'among employees', note: 'Chuẩn hóa giới từ cho tập thể nhiều người' },
      { from: 'is a useful tool when you need to immediately access', to: 'serves as a valuable tool for promptly accessing ... when needed', note: 'Loại bỏ đại từ "you" thiếu trang trọng trong văn viết học thuật!' },
    ],
    explanationVi:
      'Lưu ý cực kỳ quan trọng khi viết Essay C1: Loại bỏ ngôi thứ hai "when you need to..." và thay bằng cấu trúc khách quan "for promptly accessing ... when needed".',
  },
  {
    id: 'para-u3-tps-5',
    unitLabel: 'Unit 3/5 • Transaction Processing',
    sourceLabel: 'TACN2 - CTD WRITING U3.docx (#5)',
    technique: 'nominalization',
    techniqueLabelVi: 'Đổi từ loại / Danh từ hóa (Word Form / Nominalization)',
    original:
      'A Transaction Processing System (TPS) is just like it sounds – a system that allows the company to track transactions in every department, including billing, payroll and collecting customer data.',
    bracketHints: ['as its name suggests', 'functions as', 'enabling', 'to monitor', 'encompassing', 'the collection of'],
    modelC1:
      'A Transaction Processing System (TPS), as its name suggests, functions as a system enabling the company to monitor transactions across every department, encompassing billing, payroll, and the collection of customer data.',
    transformations: [
      { from: 'is just like it sounds –', to: ', as its name suggests, functions as', note: 'Thay văn nói "just like it sounds" bằng cụm học thuật chuẩn' },
      { from: 'that allows ... to track', to: 'enabling ... to monitor', note: 'Rút gọn mệnh đề quan hệ + nâng từ vựng' },
      { from: 'including ..., and collecting customer data', to: 'encompassing ..., and the collection of customer data', note: 'Danh từ hóa V-ing → "the collection of" để song song với danh từ billing, payroll' },
    ],
    explanationVi:
      'Đảm bảo cấu trúc song song (parallelism): vì "billing" và "payroll" là danh từ, việc danh từ hóa "collecting customer data" thành "the collection of customer data" giúp câu chuẩn ngữ pháp C1.',
  },
  {
    id: 'para-u1-kahoot-thesis',
    unitLabel: 'Unit 1 • Youth Communication',
    sourceLabel: 'Kahoot Argumentative Essay Guide',
    technique: 'restructuring',
    techniqueLabelVi: 'Biến đổi cấu trúc câu (Restating Thesis in Conclusion)',
    original:
      'Although TikTok has some risks, it benefits young people by boosting creativity, spreading knowledge, and connecting them.',
    bracketHints: ['In short', 'despite its drawbacks', 'plays a positive role in', 'shaping youth communication and learning'],
    modelC1:
      'In short, despite its drawbacks, TikTok plays a positive role in shaping youth communication and learning.',
    transformations: [
      { from: 'Although TikTok has some risks,', to: 'despite its drawbacks,', note: 'Chuyển mệnh đề "Although + S + V" thành cụm giới từ "despite + Noun phrase"' },
      { from: 'it benefits young people by...', to: 'TikTok plays a positive role in...', note: 'Thay động từ đơn bằng collocation học thuật' },
      { from: 'boosting creativity, spreading knowledge, and connecting them', to: 'shaping youth communication and learning', note: 'Khái quát hóa 3 hành động chi tiết thành 2 trụ cột danh từ ở Kết bài' },
    ],
    explanationVi:
      'Ví dụ kinh điển từ tài liệu Kahoot CTD2 khi viết câu đầu đoạn Kết bài (Restate Thesis): đổi mệnh đề "Although" sang cụm danh từ "despite its drawbacks" để tránh lặp cấu trúc Mở bài.',
  },
  {
    id: 'para-u1-lms-conclusion',
    unitLabel: 'Unit 1 • Influencer Marketing',
    sourceLabel: 'LMS Writing Practice [3]',
    technique: 'synonym',
    techniqueLabelVi: 'Thay từ đồng nghĩa (Thesis → Conclusion Restatement)',
    original:
      'This essay argues that influencer marketing is crucial for modern advertising because it builds trust and effectively reaches specific audiences.',
    bracketHints: ['In conclusion', 'vital in', 'as it', 'engages specific audiences'],
    modelC1:
      'In conclusion, influencer marketing is vital in modern advertising as it builds trust and engages specific audiences.',
    transformations: [
      { from: 'This essay argues that', to: 'In conclusion,', note: 'Chuyển từ cụm dẫn Mở bài sang từ nối Kết bài' },
      { from: 'is crucial for', to: 'is vital in', note: 'Thay tính từ đồng nghĩa mức độ quan trọng' },
      { from: 'because it ... effectively reaches', to: 'as it ... engages', note: 'Thay liên từ nguyên nhân và động từ tương tác mạnh hơn' },
    ],
    explanationVi:
      'Trích trực tiếp từ bài tập LMS [3]: khi nhắc lại Thesis ở đoạn Conclusion, không bao giờ copy nguyên văn mà phải thay tính từ chủ chốt (crucial → vital) và động từ (reaches → engages).',
  },
  {
    id: 'para-b2c1-education',
    unitLabel: 'Unit 5 • EdTech B2 → C1',
    sourceLabel: 'Comparison table B2 vs C1 Essay.docx',
    technique: 'nominalization',
    techniqueLabelVi: 'Đổi từ loại / Danh từ hóa (B2 → C1 Upgrade)',
    original:
      'Because schools rapidly adopt digital devices, students can update learning materials easily and reduce the expense of printing textbooks.',
    bracketHints: ['rapid digitalisation', 'enables', 'instant access to up-to-date content', 'minimal printing cost'],
    modelC1:
      'The rapid digitalisation of schools enables instant access to up-to-date learning resources at minimal printing cost.',
    transformations: [
      { from: 'Because schools rapidly adopt digital devices', to: 'The rapid digitalisation of schools', note: 'Biến cả mệnh đề trạng ngữ chỉ nguyên nhân thành cụm chủ ngữ danh từ hóa' },
      { from: 'students can update learning materials easily', to: 'enables instant access to up-to-date learning resources', note: 'Loại bỏ chủ ngữ phổ thông, dùng động từ "enables + Noun"' },
      { from: 'reduce the expense of printing textbooks', to: 'at minimal printing cost', note: 'Cô đọng thành cụm giới từ học thuật súc tích' },
    ],
    explanationVi:
      'Bí quyết ăn điểm Vocabulary & Grammar (12/30đ): Gộp mệnh đề "Because S + V" thành cụm danh từ làm chủ ngữ đi với động từ học thuật như "enables / fosters / facilitates".',
  },
  {
    id: 'para-u3-urban-passive',
    unitLabel: 'Unit 3 • Sustainable Urban Design',
    sourceLabel: 'CTD2 Unit 3 Essay Prompt',
    technique: 'voice',
    techniqueLabelVi: 'Chủ động ↔ Bị động (Active ↔ Passive Voice)',
    original:
      'City planners apply sustainable urban design principles to minimize environmental degradation and improve community livability.',
    bracketHints: ['When ... are applied', 'environmental degradation is minimized', 'overall livability is enhanced'],
    modelC1:
      'When sustainable urban design principles are applied, environmental degradation is minimized while overall community livability is significantly enhanced.',
    transformations: [
      { from: 'City planners apply sustainable urban design principles', to: 'When sustainable urban design principles are applied', note: 'Lược bỏ tác nhân chung chung, chuyển sang bị động khách quan' },
      { from: 'to minimize environmental degradation', to: 'environmental degradation is minimized', note: 'Nhấn mạnh kết quả môi trường ở thể bị động' },
      { from: 'and improve community livability', to: 'while overall community livability is significantly enhanced', note: 'Nâng cấp improve → significantly enhanced' },
    ],
    explanationVi:
      'Trong văn viết học thuật, khi chủ thể hành động đã hiển nhiên (city planners / people), chuyển sang câu bị động giúp giọng văn khách quan và tập trung vào khái niệm chuyên môn.',
  },
  {
    id: 'para-u4-architecture-combined',
    unitLabel: 'Unit 4 • Modern Architecture',
    sourceLabel: 'CTD2 Unit 4 Reading & Writing',
    technique: 'combined',
    techniqueLabelVi: 'Kết hợp đa kỹ thuật C1 (Combining Techniques)',
    original:
      'Modern architects removed unnecessary ornamentation so that clean lines, natural light, and functional floorplans could shape the building’s visual identity.',
    bracketHints: ['Through the elimination of', 'superfluous ornamentation', 'is defined by', 'functional layouts'],
    modelC1:
      'Through the elimination of superfluous ornamentation, a building’s visual identity is defined by clean lines, natural daylight, and functional layouts.',
    transformations: [
      { from: 'Modern architects removed unnecessary ornamentation', to: 'Through the elimination of superfluous ornamentation', note: 'Danh từ hóa (removed → elimination) + từ vựng C1 (unnecessary → superfluous)' },
      { from: 'so that ... could shape the building’s visual identity', to: 'a building’s visual identity is defined by...', note: 'Đổi sang cấu trúc bị động đảo ngược vế kết quả' },
      { from: 'floorplans', to: 'layouts', note: 'Thay danh từ đồng nghĩa kiến trúc' },
    ],
    explanationVi:
      'Kết hợp cả 3 kỹ thuật đỉnh cao: Danh từ hóa cụm mở đầu ("Through the elimination of...") + Từ vựng C1 ("superfluous") + Đảo bị động mệnh đề chính ("is defined by...").',
  },
];

// ============================================================================
// 5. QUIZZES (MODE 3) — COMPLETE LMS HEDGING (20) + UNIT 1 ESSAY (35) + KAHOOT/KTHP (15)
// ============================================================================

export const WRITING_QUIZ_DECKS: WritingQuizDeck[] = [
  {
    id: 'hedging-lms',
    title: 'Understanding Hedging Language',
    subtitle: 'Trọn bộ 20 câu gốc UEH LMS: Modal verbs, làm mềm phê bình UX/UI, chọn 3 câu chuẩn & nối chức năng.',
    sourceBadge: '20 câu gốc UEH LMS',
    questionCount: 20,
    xpReward: 70,
  },
  {
    id: 'unit1-essay-lms',
    title: '[Writing - Unit 1] Argumentative Essay Structure',
    subtitle: 'Trọn bộ 35 câu gốc UEH LMS: Định nghĩa các loại Essay, Thesis, Topic Sentence, Counterargument & Refutation.',
    sourceBadge: '35 câu gốc UEH LMS',
    questionCount: 35,
    xpReward: 90,
  },
  {
    id: 'kahoot-kthp-mastery',
    title: 'Kahoot PEEL, Topic Sentences & KTHP Hedging',
    subtitle: '15 câu thực chiến từ Kahoot Writing, bài tập Topic Sentence U1/U5 và 3 câu Hedging trong Đề luyện cuối kỳ.',
    sourceBadge: '15 câu Kahoot & Đề KTHP',
    questionCount: 15,
    xpReward: 60,
  },
];

export const HEDGING_LMS_QUESTIONS: WritingQuizQuestion[] = [
  {
    id: 'hedge-q1',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 1',
    unit: 2,
    type: 'single',
    prompt: 'What is the main purpose of hedging language in design discussions?',
    options: [
      'a. To present opinions directly and make critical comments more personal.',
      'b. To express opinions carefully and make critical comments more polite.',
      'c. To express opinions strongly and make critical comments more certain.',
      'd. To avoid opinions completely and make critical comments less specific.',
    ],
    correctIndex: 1,
    explanationVi:
      'Hedging language (ngôn ngữ rào đón/thận trọng) giúp diễn đạt nhận định một cách cẩn trọng, khách quan và làm cho các góp ý phê bình thiết kế trở nên lịch sự, chuyên nghiệp hơn.',
  },
  {
    id: 'hedge-q2',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 2',
    unit: 2,
    type: 'true-false',
    prompt: 'Hedging language is especially useful when evaluating a product without attacking the designer.',
    options: ['Đúng (True)', 'Sai (False)'],
    correctIndex: 0,
    explanationVi:
      'Đúng! Trong thảo luận UX/UI và viết học thuật, hedging tách biệt việc đánh giá sản phẩm khỏi công kích cá nhân người thiết kế.',
  },
  {
    id: 'hedge-q3',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 3',
    unit: 2,
    type: 'single',
    prompt: 'Which sentence is more professional?',
    options: [
      'a. This app is definitely difficult for all users to use effectively.',
      'b. This app is clearly difficult for most users to use effectively.',
      'c. This app will be difficult for many users to use effectively.',
      'd. This app may be difficult for some users to use effectively.',
    ],
    correctIndex: 3,
    explanationVi:
      'Câu d kết hợp động từ khuyết thiếu giảm nhẹ "may be" với lượng từ thận trọng "for some users", tránh quy chụp tuyệt đối như "definitely / all users".',
  },
  {
    id: 'hedge-q4',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 4',
    unit: 2,
    type: 'single',
    prompt: 'Which sentence best hedges the criticism “The button is confusing”?',
    options: [
      'a. The button is obviously unclear because its label is completely inappropriate.',
      'b. The button is clearly confusing because its label is not specific enough.',
      'c. The button seems unclear because its label may not be specific enough.',
      'd. The button is definitely confusing because its label is poorly designed.',
    ],
    correctIndex: 2,
    explanationVi:
      'Câu c dùng cặp hedging kép rất chuẩn mực: động từ chỉ cảm quan "seems unclear" và modal verb phủ định nhẹ "may not be specific enough".',
  },
  {
    id: 'hedge-q5',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 5',
    unit: 2,
    type: 'multi',
    selectCount: 3,
    prompt: 'Which THREE phrases can be used for giving a careful opinion? (Chọn 3 đáp án đúng)',
    options: [
      'a. It is obvious that the design will need further improvement.',
      'b. It is likely that the design may need further improvement.',
      'c. It seems that the design may need further improvement.',
      'd. It is certain that the design will need further improvement.',
      'e. It appears that the design may need further improvement.',
    ],
    correctIndices: [1, 2, 4],
    explanationVi:
      '3 cấu trúc nêu ý kiến thận trọng là "It is likely that...", "It seems that...", và "It appears that..." đi cùng "may". Các từ "obvious" và "certain" mang tính áp đặt 100%.',
  },
  {
    id: 'hedge-q6',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 6',
    unit: 2,
    type: 'multi',
    selectCount: 3,
    prompt: 'Which THREE phrases are useful for identifying a possible problem? (Chọn 3 đáp án đúng)',
    options: [
      'a. Users might find it difficult to complete this particular task.',
      'b. This may cause some users difficulty when completing the task.',
      'c. Users will definitely find it difficult to complete this task.',
      'd. This could lead to some difficulty when users complete the task.',
      'e. This will certainly cause users difficulty when completing the task.',
    ],
    correctIndices: [0, 1, 3],
    explanationVi:
      'Dùng modal verbs chỉ khả năng ("might find", "may cause some users", "could lead to") để nêu vấn đề tiềm ẩn; loại c và e vì dùng "will definitely / will certainly".',
  },
  {
    id: 'hedge-q7',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 7',
    unit: 2,
    type: 'multi',
    selectCount: 3,
    prompt: 'Which THREE expressions appropriately soften criticism? (Chọn 3 đáp án đúng)',
    options: [
      'a. The interface seems somewhat difficult for new users to understand.',
      'b. The layout is definitely too difficult for new users to understand.',
      'c. The interface is obviously too difficult for new users to understand.',
      'd. The layout appears rather difficult for new users to understand.',
      'e. The instructions may not be clear enough for new users to understand.',
    ],
    correctIndices: [0, 3, 4],
    explanationVi:
      '3 cách làm mềm lời phê bình: "seems somewhat difficult", "appears rather difficult", và cấu trúc phủ định tính từ tích cực "may not be clear enough".',
  },
  {
    id: 'hedge-q8',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 8',
    unit: 2,
    type: 'multi',
    selectCount: 3,
    prompt: 'Which THREE phrases are appropriate for making hedged suggestions? (Chọn 3 đáp án đúng)',
    options: [
      'a. The only acceptable solution is to make the navigation more visible.',
      'b. One possible solution is to make the navigation menu more visible.',
      'c. The designer definitely needs to make the navigation menu more visible.',
      'd. The design could be improved by making the navigation more visible.',
      'e. It might be better to make the navigation menu more visible.',
    ],
    correctIndices: [1, 3, 4],
    explanationVi:
      '3 mẫu đề xuất lịch sự: "One possible solution is to...", bị động khách quan "The design could be improved by...", và "It might be better to...".',
  },
  {
    id: 'hedge-q9',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 9',
    unit: 2,
    type: 'multi',
    selectCount: 3,
    prompt: 'Which THREE phrases appropriately evaluate possible improvements? (Chọn 3 đáp án đúng)',
    options: [
      'a. This could improve the overall experience for some users.',
      'b. This will definitely remove the difficulty for all users.',
      'c. This may reduce the overall difficulty for some users.',
      'd. This might help some users complete the task more easily.',
      'e. This will completely improve the experience for all users.',
    ],
    correctIndices: [0, 2, 3],
    explanationVi:
      'Khi dự đoán hiệu quả cải tiến, dùng "could improve ... for some users", "may reduce ... for some users", "might help some users..." thay vì cam đoan tuyệt đối cho "all users".',
  },
  {
    id: 'hedge-q10',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 10',
    unit: 2,
    type: 'matching',
    prompt: 'Match each communicative function with the best hedged phrase.',
    matchingPairs: [
      {
        left: 'Identifying a possible problem',
        right: 'This could lead to difficulty for some users.',
      },
      {
        left: 'Making suggestions',
        right: 'It might be better to simplify the navigation.',
      },
      {
        left: 'Softening criticism',
        right: 'The interface seems somewhat difficult to understand.',
      },
      {
        left: 'Giving a careful opinion',
        right: 'It appears that the design may need revision.',
      },
      {
        left: 'Evaluating improvements',
        right: 'This may reduce difficulty for some users.',
      },
    ],
    explanationVi:
      '5 nhóm chức năng cốt lõi của Hedging: Nêu vấn đề (could lead to difficulty) • Đề xuất (It might be better to...) • Làm mềm phê bình (seems somewhat...) • Nêu ý kiến cẩn trọng (It appears that...) • Đánh giá cải tiến (This may reduce...).',
  },
  {
    id: 'hedge-q11',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 11',
    unit: 2,
    type: 'single',
    prompt: 'A user says, “The instructions are confusing.” Which version is the best hedged criticism?',
    options: [
      'a. The instructions may not be clear enough for some new users.',
      'b. The instructions are definitely too confusing for many new users.',
      'c. The instructions are clearly not understandable enough for new users.',
      'd. The instructions are obviously poorly written for most new users.',
    ],
    correctIndex: 0,
    explanationVi:
      'Đổi tính từ tiêu cực ("confusing") sang dạng phủ định nhẹ của tính từ tích cực ("may not be clear enough for some new users") là kỹ thuật hedging cực kỳ thanh lịch.',
  },
  {
    id: 'hedge-q12',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 12',
    unit: 2,
    type: 'single',
    prompt: 'Choose the most professional hedged suggestion.',
    options: [
      'a. The necessary solution is to make the button label more specific.',
      'b. One possible solution is to make the button label more specific.',
      'c. The obvious solution is to make the button label more specific.',
      'd. The best possible solution is to make the button label more specific.',
    ],
    correctIndex: 1,
    explanationVi:
      '"One possible solution is to..." thể hiện sự tôn trọng đối với các phương án thiết kế khác, thay vì áp đặt là giải pháp bắt buộc hay hiển nhiên duy nhất.',
  },
  {
    id: 'hedge-q13',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 13',
    unit: 2,
    type: 'single',
    prompt: 'Choose the best word to complete the sentence: “Users ______ find it difficult to understand the icon.”',
    options: ['a. always', 'b. certainly', 'c. clearly', 'd. might'],
    correctIndex: 3,
    explanationVi:
      '"might" là động từ khuyết thiếu diễn tả khả năng có thể xảy ra mà không khẳng định tuyệt đối như always, certainly, clearly.',
  },
  {
    id: 'hedge-q14',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 14',
    unit: 2,
    type: 'single',
    prompt: 'Choose the best word to complete the sentence: “The layout ______ rather crowded to some users.”',
    options: ['a. looks', 'b. remains', 'c. appears', 'd. becomes'],
    correctIndex: 2,
    explanationVi:
      '"appears" (dường như/có vẻ) là linking verb trang trọng chuẩn học thuật thường đi kèm trạng từ giảm nhẹ "rather" trong phản hồi chuyên môn.',
  },
  {
    id: 'hedge-q15',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 15',
    unit: 2,
    type: 'single',
    prompt: 'Which sentence is too direct for professional design feedback?',
    options: [
      'a. The navigation seems somewhat confusing for first-time users.',
      'b. The navigation could be confusing for some first-time users.',
      'c. The navigation is extremely confusing for many first-time users.',
      'd. The navigation may be confusing for some first-time users.',
    ],
    correctIndex: 2,
    explanationVi:
      'Câu c dùng động từ to be trực diện + trạng từ cường độ mạnh "extremely confusing" nên quá gay gắt, thiếu tính xây dựng.',
  },
  {
    id: 'hedge-q16',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 16',
    unit: 2,
    type: 'single',
    prompt: 'You want to mention a possible readability issue without sounding certain. Which sentence is best?',
    options: [
      'a. The small text will lead to readability problems for some users.',
      'b. The small text clearly leads to readability problems for some users.',
      'c. The small text always leads to readability problems for some users.',
      'd. The small text could lead to readability problems for some users.',
    ],
    correctIndex: 3,
    explanationVi:
      '"could lead to" diễn đạt nguy cơ tiềm ẩn một cách thận trọng, đúng yêu cầu "without sounding certain".',
  },
  {
    id: 'hedge-q17',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 17',
    unit: 2,
    type: 'single',
    prompt: 'You want to say that a redesign may help users complete a task more easily. Which sentence is best?',
    options: [
      'a. This redesign could help some users complete the task more easily.',
      'b. This redesign will help most users complete the task more easily.',
      'c. This redesign clearly helps all users complete the task more easily.',
      'd. This redesign always helps new users complete the task more easily.',
    ],
    correctIndex: 0,
    explanationVi:
      '"could help some users" vừa rào đón bằng modal verb "could" vừa giới hạn phạm vi hợp lý bằng "some users".',
  },
  {
    id: 'hedge-q18',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 18',
    unit: 2,
    type: 'true-false',
    prompt: 'Hedging means avoiding criticism completely.',
    options: ['Đúng (True)', 'Sai (False)'],
    correctIndex: 1,
    explanationVi:
      'Sai! Hedging KHÔNG phải là né tránh phê bình, mà là truyền đạt lời phê bình/nhận định một cách chính xác, lịch sự và có chừng mực.',
  },
  {
    id: 'hedge-q19',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 19',
    unit: 2,
    type: 'true-false',
    prompt: 'Words such as “may,” “might,” “could,” “seems,” and “appears” can make statements less absolute.',
    options: ['Đúng (True)', 'Sai (False)'],
    correctIndex: 0,
    explanationVi:
      'Đúng! Nhóm modal verbs (may, might, could) và động từ chỉ nhận định (seems, appears) là công cụ cốt lõi giúp câu văn bớt cực đoan/tuyệt đối.',
  },
  {
    id: 'hedge-q20',
    deckId: 'hedging-lms',
    numberLabel: 'Câu 20',
    unit: 2,
    type: 'single',
    prompt: 'Which response best combines a possible problem and a hedged suggestion?',
    options: [
      'a. The button is clearly difficult to notice; the designer must increase its contrast.',
      'b. The button may be difficult to notice; it might be better to increase its contrast.',
      'c. The button is difficult to notice; it would be necessary to increase its contrast.',
      'd. The button will be difficult to notice; the designer should increase its contrast.',
    ],
    correctIndex: 1,
    explanationVi:
      'Câu b dùng hedging chuẩn ở cả hai vế: nêu vấn đề tiềm ẩn ("may be difficult to notice") và gợi ý nhẹ nhàng ("it might be better to increase its contrast").',
  },
];

export const UNIT1_ESSAY_LMS_QUESTIONS: WritingQuizQuestion[] = [
  {
    id: 'u1essay-q1',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 1',
    unit: 1,
    type: 'single',
    prompt: 'Which statement best defines an essay?',
    options: [
      'a. a spoken interview presenting facts, opinions, and ideas to a listener',
      'b. a visual chart presenting facts, opinions, and ideas about a topic',
      'c. a short speech presenting facts, opinions, and ideas to an audience',
      'd. a piece of writing presenting facts, opinions, and ideas about a topic',
    ],
    correctIndex: 3,
    explanationVi: 'Essay là một bài viết (a piece of writing) trình bày dữ kiện, quan điểm và ý tưởng xoay quanh một chủ đề nhất định.',
  },
  {
    id: 'u1essay-q2',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 2',
    unit: 1,
    type: 'single',
    prompt: 'What do essays often do according to the lesson?',
    options: [
      'a. explain a subject, analyze an issue, or present a supported argument',
      'b. record a meeting, summarize a timetable, or translate a short message',
      'c. list some words, copy a passage, or repeat a memorized definition',
      'd. describe a picture, retell a dialogue, or report a classroom activity',
    ],
    correctIndex: 0,
    explanationVi: 'Bài luận học thuật thường giải thích chủ đề (explain), phân tích vấn đề (analyze), hoặc bảo vệ một lập luận có dẫn chứng (present a supported argument).',
  },
  {
    id: 'u1essay-q3',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 3',
    unit: 1,
    type: 'single',
    prompt: 'What is the main purpose of an argumentative essay?',
    options: [
      'a. to describe details of a person or place',
      'b. to explain information about a specific subject',
      'c. to tell readers about a personal experience',
      'd. to persuade readers to accept a clear viewpoint',
    ],
    correctIndex: 3,
    explanationVi: 'Mục tiêu cốt lõi của Argumentative Essay (bài luận nghị luận/tranh biện) là thuyết phục người đọc chấp nhận một quan điểm rõ ràng bằng lý lẽ và bằng chứng.',
  },
  {
    id: 'u1essay-q4',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 4',
    unit: 1,
    type: 'single',
    prompt: 'What is the main purpose of an expository essay?',
    options: [
      'a. to tell readers about a personal experience',
      'b. to describe details of a person or place',
      'c. to explain or inform readers about a subject',
      'd. to persuade readers to accept a clear viewpoint',
    ],
    correctIndex: 2,
    explanationVi: 'Expository essay (bài luận thuyết minh) nhằm giải thích hoặc cung cấp thông tin khách quan về một chủ đề (explain or inform).',
  },
  {
    id: 'u1essay-q5',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 5',
    unit: 1,
    type: 'single',
    prompt: 'What is the main purpose of a narrative essay?',
    options: [
      'a. to tell a story or describe an experience',
      'b. to describe details of a person or place',
      'c. to explain or inform readers about a subject',
      'd. to persuade readers to accept a clear viewpoint',
    ],
    correctIndex: 0,
    explanationVi: 'Narrative essay (bài luận tự sự) có mục đích kể lại một câu chuyện hoặc trải nghiệm (tell a story or describe an experience).',
  },
  {
    id: 'u1essay-q6',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 6',
    unit: 1,
    type: 'single',
    prompt: 'What is the main purpose of a descriptive essay?',
    options: [
      'a. to explain or inform readers about a subject',
      'b. to persuade readers to accept a clear viewpoint',
      'c. to tell a story or describe an experience',
      'd. to describe a person, place, object, or situation',
    ],
    correctIndex: 3,
    explanationVi: 'Descriptive essay (bài luận miêu tả) tập trung khắc họa chi tiết một con người, địa điểm, vật thể hoặc tình huống.',
  },
  {
    id: 'u1essay-q7',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 7',
    unit: 1,
    type: 'single',
    prompt: 'Why are argumentative essays common at university level?',
    options: [
      'a. students must describe familiar places and support them with imagery',
      'b. students must retell personal stories and support them with dialogue',
      'c. students must explain simple topics and support them with definitions',
      'd. students must express clear positions and support them with evidence',
    ],
    correctIndex: 3,
    explanationVi: 'Ở bậc đại học, sinh viên cần thể hiện tư duy phản biện: nêu lập trường rõ ràng (clear positions) và bảo vệ bằng bằng chứng xác thực (evidence).',
  },
  {
    id: 'u1essay-q8',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 8',
    unit: 1,
    type: 'single',
    prompt: 'Which statement best describes an argumentative essay?',
    options: [
      'a. a text describing a familiar place supported by details and images',
      'b. a text explaining a simple process supported by steps and examples',
      'c. a text telling a personal story supported by events and dialogue',
      'd. a text presenting a clear position supported by reasons and evidence',
    ],
    correctIndex: 3,
    explanationVi: 'Argumentative essay trình bày lập trường rõ ràng (clear position) được củng cố bởi lý do và bằng chứng (reasons and evidence).',
  },
  {
    id: 'u1essay-q9',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 9',
    unit: 1,
    type: 'single',
    prompt: 'Which element is normally included in a strong argumentative essay?',
    options: [
      "a. a complete dialogue section showing the writer's characters",
      "b. a detailed setting description showing the writer's imagination",
      "c. a chronological event sequence showing the writer's experience",
      "d. a clear thesis statement showing the writer's position",
    ],
    correctIndex: 3,
    explanationVi: 'Một bài argumentative essay mạnh bắt buộc phải có câu luận đề (thesis statement) thể hiện rõ quan điểm của người viết.',
  },
  {
    id: 'u1essay-q10',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 10',
    unit: 1,
    type: 'single',
    prompt: 'What is a counterargument in an argumentative essay?',
    options: [
      "a. a final message that summarizes the writer's position",
      "b. an opening sentence that introduces the writer's position",
      "c. an opposing view that challenges the writer's position",
      "d. a supporting reason that develops the writer's position",
    ],
    correctIndex: 2,
    explanationVi: 'Counterargument (phản đề / luận điểm trái chiều) là góc nhìn đối lập thách thức lập trường chính của người viết.',
  },
  {
    id: 'u1essay-q11',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 11',
    unit: 1,
    type: 'single',
    prompt: 'Why can a counterargument make an essay stronger?',
    options: [
      'a. it shows the writer understands other views and responds logically',
      'b. it shows the writer lists many views and avoids choosing a position',
      'c. it shows the writer changes all views and removes evidence completely',
      'd. it shows the writer avoids other views and repeats ideas clearly',
    ],
    correctIndex: 0,
    explanationVi: 'Đưa counterargument vào bài chứng tỏ người viết có cái nhìn khách quan, thấu hiểu góc nhìn khác và có khả năng phản biện lại một cách logic.',
  },
  {
    id: 'u1essay-q12',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 12',
    unit: 1,
    type: 'single',
    prompt: 'What is a refutation in an argumentative essay?',
    options: [
      "a. the writer's response to the opposing view",
      "b. the writer's example for the first argument",
      "c. the writer's summary of the opening background",
      "d. the writer's final sentence in the conclusion",
    ],
    correctIndex: 0,
    explanationVi: 'Refutation / Rebuttal (sự phản bác) là lập luận đáp trả của người viết để chỉ ra điểm hạn chế của quan điểm đối lập.',
  },
  {
    id: 'u1essay-q13',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 13',
    unit: 1,
    type: 'single',
    prompt: 'What is the main function of a thesis statement?',
    options: [
      "a. to state the writer's main position on the topic",
      "b. to provide the writer's first example on the topic",
      "c. to summarize the writer's final evidence on the topic",
      "d. to introduce the writer's opposing view on the topic",
    ],
    correctIndex: 0,
    explanationVi: 'Thesis statement nêu bật lập trường chính (main position) của người viết đối với toàn bộ chủ đề bài luận.',
  },
  {
    id: 'u1essay-q14',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 14',
    unit: 1,
    type: 'single',
    prompt: 'What is the function of a topic sentence?',
    options: [
      'a. to provide the final idea in the conclusion',
      'b. to introduce the main idea of a body paragraph',
      'c. to restate the main idea of the whole essay',
      'd. to present the opposing idea in the introduction',
    ],
    correctIndex: 1,
    explanationVi: 'Topic sentence (câu chủ đề) mở đầu mỗi đoạn thân bài nhằm giới thiệu ý chính của riêng đoạn văn đó.',
  },
  {
    id: 'u1essay-q15',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 15',
    unit: 1,
    type: 'single',
    prompt: 'Which group contains supporting ideas listed in the lesson?',
    options: [
      'a. hooks, titles, headings, transitions, and conclusions',
      'b. reasons, examples, explanations, facts, and evidence',
      'c. settings, characters, dialogues, events, and descriptions',
      'd. claims, greetings, questions, commands, and quotations',
    ],
    correctIndex: 1,
    explanationVi: 'Các ý bổ trợ (supporting ideas) trong đoạn thân bài gồm: lý do (reasons), ví dụ (examples), giải thích (explanations), sự thật (facts) và bằng chứng (evidence).',
  },
  {
    id: 'u1essay-q16',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 16',
    unit: 1,
    type: 'single',
    prompt: 'Which group contains transition words from the lesson?',
    options: [
      'a. example, reason, fact, and explanation',
      'b. writer, reader, topic, and viewpoint',
      'c. however, nevertheless, moreover, and therefore',
      'd. argument, evidence, thesis, and conclusion',
    ],
    correctIndex: 2,
    explanationVi: 'Nhóm từ nối học thuật (transition words) gồm: however, nevertheless (tương phản), moreover (bổ sung), và therefore (kết quả).',
  },
  {
    id: 'u1essay-q17',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 17',
    unit: 1,
    type: 'single',
    prompt: 'What should a conclusion do in an argumentative essay?',
    options: [
      'a. restate the thesis, summarize key points, and leave a final message',
      'b. introduce the topic, present background, and give the first argument',
      'c. explain one example, add details, and develop another body paragraph',
      'd. present a counterargument, add evidence, and introduce a new position',
    ],
    correctIndex: 0,
    explanationVi: 'Đoạn kết bài gồm đủ 3 nhiệm vụ: diễn đạt lại luận đề (restate thesis), tóm tắt các ý chính (summarize key points) và để lại thông điệp kết (final message).',
  },
  {
    id: 'u1essay-q18',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 18',
    unit: 1,
    type: 'single',
    prompt: 'What is the function of the introduction in the basic structure?',
    options: [
      'a. to present the first argument and explain supporting evidence',
      'b. to introduce the topic and present the thesis statement',
      'c. to present an opposing view and provide a refutation',
      'd. to restate the thesis and summarize the main ideas',
    ],
    correctIndex: 1,
    explanationVi: 'Đoạn Mở bài (Introduction) có chức năng dẫn nhập chủ đề (introduce the topic) và nêu câu luận đề (present the thesis statement).',
  },
  {
    id: 'u1essay-q19',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 19',
    unit: 1,
    type: 'single',
    prompt: 'What is the function of Body Paragraph 1 in the basic structure?',
    options: [
      'a. to give the first main argument of the essay',
      'b. to give the final main message of the essay',
      'c. to give the opening background information of the essay',
      'd. to give the opposing main viewpoint of the essay',
    ],
    correctIndex: 0,
    explanationVi: 'Body Paragraph 1 triển khai luận điểm ủng hộ chính đầu tiên của bài luận.',
  },
  {
    id: 'u1essay-q20',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 20',
    unit: 1,
    type: 'single',
    prompt: 'What may Body Paragraph 2 contain in the basic structure?',
    options: [
      'a. a title sentence or a conclusion with final message',
      'b. a new hook or a background section with thesis',
      'c. a definition paragraph or a narrative with dialogue',
      'd. another argument or a counterargument with refutation',
    ],
    correctIndex: 3,
    explanationVi: 'Trong cấu trúc 4 đoạn hoặc 5 đoạn, Body Paragraph 2 có thể trình bày luận điểm ủng hộ thứ hai hoặc đoạn phản đề kèm phản bác (counterargument with refutation).',
  },
  {
    id: 'u1essay-q21',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 21',
    unit: 1,
    type: 'single',
    prompt: 'What is the function of the conclusion in the structure table?',
    options: [
      'a. to introduce the topic and present the thesis statement',
      'b. to give the first argument and explain its evidence',
      'c. to restate the thesis and summarize the main ideas',
      'd. to give another argument and introduce its evidence',
    ],
    correctIndex: 2,
    explanationVi: 'Theo bảng cấu trúc chuẩn, Conclusion nhắc lại Thesis bằng từ ngữ khác và tóm tắt các luận điểm chính.',
  },
  {
    id: 'u1essay-q22',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 22',
    unit: 1,
    type: 'single',
    prompt: 'Which element comes first in the introduction outline?',
    options: [
      'a. the opening hook',
      'b. the closing statement',
      'c. the opposing view',
      'd. the topic sentence',
    ],
    correctIndex: 0,
    explanationVi: 'Mở bài luôn bắt đầu bằng câu dẫn thu hút sự chú ý (the opening hook).',
  },
  {
    id: 'u1essay-q23',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 23',
    unit: 1,
    type: 'single',
    prompt: 'Which order matches the introduction outline?',
    options: [
      'a. Thesis statement → Background information → Hook',
      'b. Hook → Background information → Thesis statement',
      'c. Background information → Hook → Thesis statement',
      'd. Hook → Thesis statement → Background information',
    ],
    correctIndex: 1,
    explanationVi: 'Trình tự chuẩn của đoạn Mở bài: Hook (câu dẫn) → Background information (bối cảnh nền) → Thesis statement (luận đề).',
  },
  {
    id: 'u1essay-q24',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 24',
    unit: 1,
    type: 'single',
    prompt: 'Which order matches Paragraph 1 (Body 1) in the outline?',
    options: [
      'a. Supporting ideas → Topic sentence → Explanation',
      'b. Topic sentence → Explanation → Supporting ideas',
      'c. Explanation → Supporting ideas → Topic sentence',
      'd. Topic sentence → Supporting ideas → Explanation',
    ],
    correctIndex: 3,
    explanationVi: 'Theo dàn ý bài học Unit 1 trên UEH LMS: Topic sentence → Supporting ideas (evidence/examples) → Explanation (phân tích/liên hệ).',
  },
  {
    id: 'u1essay-q25',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 25',
    unit: 1,
    type: 'single',
    prompt: 'Which order matches the counterargument paragraph in the outline?',
    options: [
      "a. Reaffirming the writer's argument → Refutation → Counterargument",
      "b. Counterargument → Refutation → Reaffirming the writer's argument",
      "c. Refutation → Counterargument → Reaffirming the writer's argument",
      "d. Counterargument → Reaffirming the writer's argument → Refutation",
    ],
    correctIndex: 1,
    explanationVi: 'Trình tự chuẩn của đoạn phản biện: Nêu ý kiến đối lập (Counterargument) → Bác bỏ (Refutation) → Khẳng định lại lập luận của mình (Reaffirming the writer’s argument).',
  },
  {
    id: 'u1essay-q26',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 26',
    unit: 1,
    type: 'single',
    prompt: 'Which order matches the conclusion outline?',
    options: [
      'a. Summary of main points → Restated thesis → Closing statement',
      'b. Restated thesis → Closing statement → Summary of main points',
      'c. Closing statement → Summary of main points → Restated thesis',
      'd. Restated thesis → Summary of main points → Closing statement',
    ],
    correctIndex: 3,
    explanationVi: 'Trình tự chuẩn của Kết bài: Restated thesis (paraphrase luận đề) → Summary of main points (tóm tắt ý chính) → Closing statement (câu kết ấn tượng).',
  },
  {
    id: 'u1essay-q27',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 27',
    unit: 1,
    type: 'single',
    prompt: 'Where is the thesis statement usually located?',
    options: [
      'a. near the start of the first body',
      'b. near the middle of the second body',
      'c. near the end of the introduction',
      'd. near the end of the conclusion',
    ],
    correctIndex: 2,
    explanationVi: 'Thesis statement thường đặt ở cuối đoạn Mở bài (near the end of the introduction) để dẫn dắt thẳng vào các đoạn Thân bài.',
  },
  {
    id: 'u1essay-q28',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 28',
    unit: 1,
    type: 'single',
    prompt: 'Which set can directly support an argument in a body paragraph?',
    options: [
      'a. questions, commands, labels, captions, or slogans',
      'b. characters, settings, dialogues, plots, or scenes',
      'c. reasons, examples, explanations, facts, or evidence',
      'd. hooks, titles, headings, endings, or greetings',
    ],
    correctIndex: 2,
    explanationVi: 'Lập luận trong thân bài được củng cố trực tiếp bằng reasons, examples, explanations, facts, hoặc evidence.',
  },
  {
    id: 'u1essay-q29',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 29',
    unit: 1,
    type: 'single',
    prompt: 'Which pair from the lesson most clearly signals contrast?',
    options: [
      'a. however and in contrast',
      'b. therefore and as a result',
      'c. nevertheless and moreover',
      'd. moreover and therefore',
    ],
    correctIndex: 0,
    explanationVi: '"however" và "in contrast" đều là các từ nối biểu thị sự đối lập/tương phản (contrast) rõ nét nhất.',
  },
  {
    id: 'u1essay-q30',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 30',
    unit: 1,
    type: 'single',
    prompt: 'Which item is NOT listed as a usual feature of a strong argumentative essay?',
    options: [
      'a. a counterargument with a logical written refutation',
      'b. a supporting argument with examples and evidence',
      'c. a clear thesis statement with a definite position',
      'd. a detailed character description with dialogue and setting',
    ],
    correctIndex: 3,
    explanationVi: 'Miêu tả nhân vật kèm hội thoại và bối cảnh (character description with dialogue and setting) thuộc về văn tự sự (narrative), không phải đặc trưng của argumentative essay.',
  },
  {
    id: 'u1essay-q31',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 31',
    unit: 1,
    type: 'true-false',
    prompt: 'A thesis statement is usually placed near the end of the introduction.',
    options: ['Đúng (True)', 'Sai (False)'],
    correctIndex: 0,
    explanationVi: 'Đúng! Đặt Thesis statement ở cuối đoạn Introduction giúp định hướng rõ ràng cho toàn bộ bài luận.',
  },
  {
    id: 'u1essay-q32',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 32',
    unit: 1,
    type: 'true-false',
    prompt: 'Including a counterargument necessarily makes an argumentative essay weaker.',
    options: ['Đúng (True)', 'Sai (False)'],
    correctIndex: 1,
    explanationVi: 'Sai! Ngược lại, đưa counterargument kèm refutation chặt chẽ giúp bài luận thuyết phục, khách quan và đạt điểm cao ở tiêu chí Task Achievement (8–9/9đ).',
  },
  {
    id: 'u1essay-q33',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 33',
    unit: 1,
    type: 'true-false',
    prompt: 'Body Paragraph 1 gives the first main argument in the basic essay structure.',
    options: ['Đúng (True)', 'Sai (False)'],
    correctIndex: 0,
    explanationVi: 'Đúng! Đoạn thân bài đầu tiên luôn trình bày luận điểm ủng hộ chính thứ nhất.',
  },
  {
    id: 'u1essay-q34',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 34',
    unit: 1,
    type: 'true-false',
    prompt: 'A conclusion should restate the thesis and summarize the main ideas.',
    options: ['Đúng (True)', 'Sai (False)'],
    correctIndex: 0,
    explanationVi: 'Đúng! Đoạn Kết bài luôn paraphrase lại câu Thesis và tóm lược các luận điểm chính trước khi đóng lại bằng câu kết.',
  },
  {
    id: 'u1essay-q35',
    deckId: 'unit1-essay-lms',
    numberLabel: 'Câu 35',
    unit: 1,
    type: 'true-false',
    prompt: 'The main purpose of a descriptive essay is to describe a person, place, object, or situation.',
    options: ['Đúng (True)', 'Sai (False)'],
    correctIndex: 0,
    explanationVi: 'Đúng! Đó chính là định nghĩa chuẩn của Descriptive Essay trong bài học Unit 1.',
  },
];

export const KAHOOT_KTHP_MASTERY_QUESTIONS: WritingQuizQuestion[] = [
  {
    id: 'kthp-q1',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Đề KTHP #8',
    unit: 5,
    type: 'single',
    prompt:
      '[Indicating Possibility – Đề luyện cuối kỳ] Original Sentence: “Robots will take over all our jobs in the future.” Which hedged version best indicates possibility?',
    options: [
      "a. It's guaranteed that robots will be doing all the work in the future.",
      "b. There's a possibility that automation might significantly impact the job market.",
      'c. Robots will definitely replace every human worker in all industries.',
      'd. It is undeniable that automation will eliminate human employment.',
    ],
    correctIndex: 1,
    explanationVi:
      'Câu trích từ Đề luyện cuối kỳ CTD2 (Câu 8): Cụm danh từ "There’s a possibility that..." kết hợp "might significantly impact" chuyển nhận định cực đoan sang dự đoán học thuật chuẩn xác.',
  },
  {
    id: 'kthp-q2',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Đề KTHP #15',
    unit: 1,
    type: 'single',
    prompt:
      '[Expressing Uncertainty – Đề luyện cuối kỳ] Original Sentence: “Social media is destroying society.” Which option best expresses academic caution?',
    options: [
      "a. There's some evidence to suggest that excessive social media use might be detrimental.",
      'b. Social media is obviously ruining every aspect of modern society.',
      'c. Without a doubt, social media platforms destroy all human relationships.',
      'd. It is certain that social media causes irreversible societal collapse.',
    ],
    correctIndex: 0,
    explanationVi:
      'Câu trích từ Đề luyện cuối kỳ CTD2 (Câu 15): "There’s some evidence to suggest that..." + giới hạn nguyên nhân "excessive social media use" + "might be detrimental" là chuẩn C1 Hedging.',
  },
  {
    id: 'kthp-q3',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Đề KTHP #20',
    unit: 2,
    type: 'single',
    prompt:
      '[Balancing Perspectives – Đề luyện cuối kỳ] Original Sentence: “Technology is making our lives easier.” Which rewrite best balances perspectives?',
    options: [
      "a. While technology offers undeniable benefits, it's important to consider its potential drawbacks as well.",
      "b. There's no doubt that technology has revolutionized every aspect of life without any flaws.",
      "c. Technology is inherently too complex, so its impact on people's lives can never be assessed.",
      'd. Technology always makes human life effortless in every possible situation.',
    ],
    correctIndex: 0,
    explanationVi:
      'Câu trích từ Đề luyện cuối kỳ CTD2 (Câu 20): Cấu trúc nhượng bộ "While technology offers undeniable benefits, it’s important to consider its potential drawbacks as well" thể hiện tư duy đa chiều cân bằng.',
  },
  {
    id: 'kahoot-q4',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Kahoot #4',
    unit: 1,
    type: 'single',
    prompt: 'In the Kahoot Argumentative Essay guide, what does the acronym PEEL stand for in a body paragraph?',
    options: [
      'a. Purpose – Example – Evaluation – Listing',
      'b. Point – Explain – Evidence/Example – Link',
      'c. Position – Emotion – Elaboration – Length',
      'd. Paragraph – Essay – Editing – Language',
    ],
    correctIndex: 1,
    explanationVi:
      'Công thức vàng PEEL từ tài liệu Kahoot UEH: Point (Luận điểm chính) → Explain (Giải thích lý do) → Evidence/Example (Dẫn chứng/Ví dụ) → Link (Kết nối về Thesis).',
  },
  {
    id: 'kahoot-q5',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Kahoot #5',
    unit: 1,
    type: 'single',
    prompt:
      'In the Kahoot TikTok model essay, what role does the opening sentence “Why has TikTok become so popular among young people?” play?',
    options: [
      'a. Thesis statement',
      'b. Counterargument',
      'c. Hook (Rhetorical question)',
      'd. Refutation',
    ],
    correctIndex: 2,
    explanationVi:
      'Câu hỏi tu từ mở đầu bài viết đóng vai trò là Hook (câu dẫn nhập thu hút sự chú ý của người đọc trước khi đưa Background và Thesis).',
  },
  {
    id: 'kahoot-q6',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Kahoot #6',
    unit: 1,
    type: 'single',
    prompt: 'According to the Kahoot essay guide, what should you NEVER do in the Introduction or Conclusion?',
    options: [
      'a. State a clear position in the Introduction and restate it in different words in the Conclusion',
      'b. Put detailed statistics/examples in the Introduction or add brand-new arguments in the Conclusion',
      'c. Keep the Introduction around 3–5 sentences and the Conclusion around 3–5 sentences',
      'd. Include a final recommendation or call to action at the end of the Conclusion',
    ],
    correctIndex: 1,
    explanationVi:
      'Quy tắc cốt lõi trong Kahoot.docx: Mở bài KHÔNG đưa bằng chứng chi tiết (dành cho Body), và Kết bài KHÔNG thêm ý mới chưa từng bàn ở Thân bài.',
  },
  {
    id: 'kahoot-q7',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Kahoot #7',
    unit: 1,
    type: 'single',
    prompt:
      'Read this sentence from the Kahoot model essay: “While this worry exists, it depends on how the platform is used. With proper guidance from teachers and parents, students can focus on educational clips.” What is its structural role?',
    options: [
      'a. Background information in the Introduction',
      'b. Counterargument presenting the critics’ fear',
      'c. Refutation & Link showing why the opposing concern can be resolved',
      'd. Opening hook of Body Paragraph 1',
    ],
    correctIndex: 2,
    explanationVi:
      'Đây là phần Refutation (Bác bỏ): thừa nhận mối lo có tồn tại ("While this worry exists") nhưng chỉ ra giải pháp kiểm soát ("With proper guidance...") để bảo vệ lập trường chính.',
  },
  {
    id: 'kahoot-q8',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Rubric #8',
    unit: 3,
    type: 'single',
    prompt:
      'According to the official UEH CTD2 Writing Rubric (30 points), which criterion carries the HIGHEST point weight (9 out of 30 points)?',
    options: [
      'a. Mechanics – Spelling & Punctuation (Chính tả & Dấu câu)',
      'b. Task Achievement & Argument Development (Hoàn thành yêu cầu & Phát triển luận điểm)',
      'c. Vocabulary (Từ vựng)',
      'd. Organization & Cohesion (Tổ chức bài viết & Liên kết)',
    ],
    correctIndex: 1,
    explanationVi:
      'Trong Rubric_for_Writing_CTD2.docx (30đ): Task Achievement & Argument Development chiếm 9đ (cao nhất), Organization 6đ, Vocabulary 6đ, Grammar 6đ, và Mechanics 3đ.',
  },
  {
    id: 'kahoot-q9',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Rubric #9',
    unit: 3,
    type: 'single',
    prompt:
      'Under the CTD2 Writing Rubric, what is the maximum band score for “Task Achievement & Argument Development” if an essay has arguments and examples yet lacks a refutation (hoặc ví dụ yếu)?',
    options: [
      'a. Xuất sắc (8–9 points)',
      'b. Đạt (3–5 points)',
      'c. Chưa đạt (0 points)',
      'd. Tuyệt đối (10 points)',
    ],
    correctIndex: 1,
    explanationVi:
      'Rubric CTD2 quy định rõ: Mức "Đạt (3–5đ): Có lập luận nhưng thiếu phản bác (refutation) hoặc ví dụ yếu". Muốn đạt Xuất sắc (8–9đ) bắt buộc phải có cả phản đề & phản bác!',
  },
  {
    id: 'kahoot-q10',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'B2 vs C1 #10',
    unit: 5,
    type: 'single',
    prompt:
      'In the B2 vs. C1 Comparison guide, which sentence demonstrates a true C1-level academic upgrade over “Some critics argue that tablets may distract students, but rules can control this”?',
    options: [
      'a. Bad people say tablets are bad and noisy, so teachers must punish students strictly.',
      'b. Admittedly, critics contend that tablets might lead to distraction; nevertheless, such issues largely stem from poor regulation and can be mitigated through digital policies.',
      'c. Tablets distract lots of kids in class, don’t they? Still, rules fix everything easily.',
      'd. I think tablets are super cool even though they sometimes make students play games.',
    ],
    correctIndex: 1,
    explanationVi:
      'Câu b trích từ cột C1 của Comparison table B2 vs C1 Essay.docx: dùng "Admittedly, critics contend...", hedging "might lead to", và collocations "stem from poor regulation / mitigated through digital policies".',
  },
  {
    id: 'kahoot-q11',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Writing U1 #11',
    unit: 1,
    type: 'single',
    prompt:
      '[TACN2 Writing U1] Read the paragraph: “ICT is also used to input, store and manage information... For example, businesses use word-processing (WP) or desktop publishing (DTP) packages to produce company documents, and databases to store customer details...” How does the writer develop this paragraph after the topic sentence?',
    options: [
      'a. By giving concrete examples',
      'b. By narrating a personal childhood memory',
      'c. By refuting an opposing political theory',
      'd. By asking a series of rhetorical questions',
    ],
    correctIndex: 0,
    explanationVi:
      'Trích bài tập TACN2 - CTD - WRITING U1.docx (Paragraph 3): Sau câu chủ đề, tác giả phát triển đoạn bằng cách đưa ví dụ cụ thể (giving examples: WP, DTP packages, databases).',
  },
  {
    id: 'kahoot-q12',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Writing U1 #12',
    unit: 1,
    type: 'single',
    prompt:
      '[TACN2 Writing U1] In the ICT in Business text, Paragraph 7 begins with: “However, it is important to understand that there are costs as well as benefits.” Followed by “Firstly, technology is constantly developing... Another issue is staff training... Lastly, there is the cost of technical support.” Which development strategy is used?',
    options: [
      'a. Giving a list of points (Firstly... Another issue... Lastly...)',
      'b. Defining a historical architectural style',
      'c. Quoting a fictional dialogue',
      'd. Restating the opening hook verbatim',
    ],
    correctIndex: 0,
    explanationVi:
      'Trích đáp án TACN2 - CTD - WRITING U1.docx (Paragraph 7): Tác giả phát triển câu chủ đề bằng cách liệt kê chuỗi luận điểm có từ nối thứ tự (giving a list of points).',
  },
  {
    id: 'kahoot-q13',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Writing U5 #13',
    unit: 5,
    type: 'single',
    prompt:
      '[TACN2 Writing U5] A student made the note: “care needed in planning architecture (due to huge user base of SNS)”. Which full sentence makes the most effective Topic Sentence for that body paragraph?',
    options: [
      'a. Facebook was founded by university students in the early 2000s.',
      'b. The extremely large number of users means a need for great care in planning the architecture of the system.',
      'c. I like chatting with three close friends on my smartphone after dinner.',
      'd. In conclusion, social networking services will disappear tomorrow.',
    ],
    correctIndex: 1,
    explanationVi:
      'Trích bài tập TACN2 - CTD WRITING U5.docx (Paragraph 3): Câu chủ đề chuẩn khái quát trọn vẹn mối quan hệ nhân quả giữa quy mô người dùng cực lớn và yêu cầu thiết kế kiến trúc hệ thống.',
  },
  {
    id: 'kahoot-q14',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'Paraphrase #14',
    unit: 5,
    type: 'single',
    prompt:
      'Comparing “to create autonomous solutions” with “enabling the creation of autonomous solutions”, which paraphrasing technique is primarily applied?',
    options: [
      'a. Changing parts of speech / Nominalization (Verb → Noun)',
      'b. Deleting the main idea completely',
      'c. Adding informal slang and contractions',
      'd. Turning an affirmative claim into a direct question',
    ],
    correctIndex: 0,
    explanationVi:
      'Trích bảng Checklist trong Types of paraphrasing.docx: Chuyển động từ nguyên mẫu "to create" sang cụm danh từ "the creation of" là kỹ thuật Đổi từ loại / Danh từ hóa (Changing parts of speech / Nominalization).',
  },
  {
    id: 'kahoot-q15',
    deckId: 'kahoot-kthp-mastery',
    numberLabel: 'LMS Outline #15',
    unit: 3,
    type: 'single',
    prompt:
      'In the official UEH LMS Sample Writing Exam (200–250 words, 30 marks), how are the 30 marks distributed across the 5-paragraph outline?',
    options: [
      'a. Intro (8m) – Body 1 (5m) – Body 2 (5m) – Body 3 Counterargument & Refutation (7m) – Conclusion (5m)',
      'b. Intro (2m) – Body 1 (10m) – Body 2 (10m) – Body 3 (0m) – Conclusion (8m)',
      'c. Intro (15m) – Body 1 (5m) – Body 2 (5m) – Body 3 (0m) – Conclusion (5m)',
      'd. Intro (5m) – Body 1 (5m) – Body 2 (5m) – Body 3 (5m) – Conclusion (10m)',
    ],
    correctIndex: 0,
    explanationVi:
      'Theo đúng đề thi mẫu trên UEH LMS: Introduction (8 điểm), Body 1 (5 điểm), Body 2 (5 điểm), Body 3 Counterargument & Refutation (7 điểm), và Conclusion (5 điểm) = Tổng 30 điểm!',
  },
];

export const WRITING_QUIZ_QUESTIONS: WritingQuizQuestion[] = [
  ...HEDGING_LMS_QUESTIONS,
  ...UNIT1_ESSAY_LMS_QUESTIONS,
  ...KAHOOT_KTHP_MASTERY_QUESTIONS,
];

// ============================================================================
// 6. LIVE ESSAY ANALYZER PATTERNS (FOR MODE 1 REAL-TIME FEEDBACK)
// ============================================================================

export const HEDGING_DETECTION_TERMS: string[] = [
  'may',
  'might',
  'could',
  'tend to',
  'tends to',
  'seem to',
  'seems to',
  'appear to',
  'appears to',
  'it appears that',
  'it seems that',
  'it is likely that',
  'likely',
  'arguably',
  'potentially',
  'relatively',
  'somewhat',
  'rather',
  'largely',
  'to some extent',
  'in many cases',
  'for some users',
  'suggests that',
  'indicate that',
  'indicates that',
];

export const ACADEMIC_CONNECTOR_TERMS: string[] = [
  'however',
  'nevertheless',
  'nonetheless',
  'furthermore',
  'moreover',
  'in addition',
  'additionally',
  'therefore',
  'consequently',
  'as a result',
  'accordingly',
  'for instance',
  'for example',
  'in contrast',
  'on the other hand',
  'admittedly',
  'although',
  'while',
  'despite',
  'in conclusion',
  'to sum up',
  'ultimately',
  'to begin with',
];

export const INFORMAL_WARNING_TERMS: { pattern: RegExp; label: string; tip: string }[] = [
  {
    pattern: /\b(don't|can't|won't|isn't|aren't|doesn't|didn't|couldn't|shouldn't|wouldn't|it's|that's|there's|let's|we're|they're)\b/gi,
    label: 'Dạng viết tắt (Contractions)',
    tip: 'Văn viết học thuật C1 không dùng viết tắt (đổi don’t → do not, can’t → cannot, it’s → it is).',
  },
  {
    pattern: /\b(a lot of|lots of|tons of)\b/gi,
    label: 'Cụm khẩu ngữ (a lot of / lots of)',
    tip: 'Nâng cấp lên C1: thay bằng "substantial / numerous / a considerable number of".',
  },
  {
    pattern: /\b(kids|stuff|things|guys)\b/gi,
    label: 'Từ đời thường (kids / stuff / things)',
    tip: 'Thay bằng thuật ngữ học thuật: "young people / learners / elements / factors".',
  },
  {
    pattern: /\betc\./gi,
    label: 'Viết tắt liệt kê (etc.)',
    tip: 'Hạn chế dùng "etc." trong bài luận C1; hãy dùng "such as A, B, and C".',
  },
];
