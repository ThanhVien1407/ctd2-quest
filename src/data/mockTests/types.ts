export type MockPartKey = 'listening' | 'vocabulary' | 'reading' | 'writing';

export interface MockMcqQuestion {
  id: string;
  lmsNumber: number;
  type: 'mcq' | 'tfng';
  points: number;
  unit?: number;
  category?: string;
  originalSentence?: string;
  instruction?: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
  evidenceQuote?: string;
}

export interface MockClozeBlank {
  blankId: string;
  numberLabel: string;
  points: number;
  acceptedAnswers: string[];
  explanationVi: string;
}

export interface MockClozeQuestion {
  id: string;
  lmsNumber: number;
  type: 'cloze';
  points: number;
  unit?: number;
  category?: string;
  title?: string;
  instruction: string;
  wordLimit?: number;
  wordLimitLabel?: string;
  bullets: string[];
  blanks: MockClozeBlank[];
}

export type MockObjectiveQuestion = MockMcqQuestion | MockClozeQuestion;

export interface MockListeningSection {
  id: string;
  title: string;
  topic: string;
  sourceLabel?: string;
  instruction: string;
  audioUrl?: string;
  durationLabel?: string;
  ttsScript?: string;
  transcriptEn: string;
  transcriptVi: string;
  questions: MockObjectiveQuestion[];
}

export interface MockReadingPassage {
  title: string;
  source?: string;
  instruction: string;
  paragraphs: {
    id: string;
    label: string;
    text: string;
  }[];
}

export interface MockWritingTask {
  id: string;
  lmsNumber: number;
  points: number;
  durationMinutes: number;
  title: string;
  sourceReference?: string;
  contextIntro?: string;
  topicPrompt: string;
  wordRange: { min: number; max: number };
  structureGuide: {
    part: string;
    detail: string;
  }[];
  requirements: string[];
  suggestedAnswerTitle?: string;
  suggestedAnswer: string;
  suggestedAnswerWordCount: number;
  suggestedAnswerNotesVi?: string[];
}

export interface MockTestDefinition {
  id: string;
  order: number;
  code: string;
  title: string;
  subtitle: string;
  badge: string;
  sourceTag: string;
  durationMinutes: {
    objectiveLvr: number;
    writing: number;
    fullExam: number;
  };
  marks: {
    listening: number;
    vocabulary: number;
    reading: number;
    objectiveTotal: number;
    writing: number;
    total: number;
  };
  parts: {
    listening: {
      title: string;
      points: number;
      sections: MockListeningSection[];
    };
    vocabulary: {
      title: string;
      points: number;
      instruction: string;
      questions: MockObjectiveQuestion[];
    };
    reading: {
      title: string;
      points: number;
      passage: MockReadingPassage;
      questions: MockObjectiveQuestion[];
    };
    writing: MockWritingTask;
  };
}

export interface RubricBandDescriptor {
  label: string;
  rangeLabel: string;
  min: number;
  max: number;
  descriptionVi: string;
}

export interface WritingRubricCriterion {
  id: string;
  number: number;
  titleVi: string;
  titleEn: string;
  maxPoints: number;
  defaultPoints: number;
  bands: RubricBandDescriptor[];
  checklistEn: string[];
}

export const KTHP_EXAM_BLUEPRINT = {
  courseCode: 'CTD2 • Tiếng Anh Chuyên Ngành 2 (UEH)',
  totalMarks: 100,
  objectiveMarks: 70,
  writingMarks: 30,
  recommendedDurationMinutes: 60,
  scope: [
    {
      skill: '1. Vocabulary',
      units: 'Units 1, 2, 3, 4, 5, 6 (Textbook + Viet–Anh Bank)',
      note: 'Trọng tâm từ vựng học thuật, collocations & Hedging language',
    },
    {
      skill: '2. Reading',
      units: 'Units 1, 3, 5 (Textbook + LMS Emerging Media / Architecture)',
      note: 'MCQ đọc hiểu, True / False / Not Given & Điền 1 từ từ bài đọc',
    },
    {
      skill: '3. Transcripts & Listening',
      units: 'Units 2, 4, 6 (Textbook Tracks 1–7 + LMS Talks)',
      note: 'Listening MCQ (Part 1) & Note-taking Completion (Part 2)',
    },
    {
      skill: '4. Writing',
      units: 'Units 1, 3, 5 (Lý thuyết & Thực hành) + LMS Writing',
      note: 'Argumentative Essay (200–250 words) có phản đề & phản bác',
    },
  ],
  parts: [
    {
      key: 'listening' as const,
      partLabel: 'Part 1',
      title: 'Listening Comprehension',
      marks: 20,
      format: '5 câu MCQ (10đ) + 1 bài Note-taking 10 chỗ trống (10đ)',
      examGroup: 'Sample test_CTD2 [L_V_R] (70/100 marks)',
    },
    {
      key: 'vocabulary' as const,
      partLabel: 'Part 2',
      title: 'Vocabulary & Useful Language',
      marks: 30,
      format: '20 câu MCQ Từ vựng chuyên ngành & Hedging (20 × 1.5đ)',
      examGroup: 'Sample test_CTD2 [L_V_R] (70/100 marks)',
    },
    {
      key: 'reading' as const,
      partLabel: 'Part 3',
      title: 'Reading Comprehension',
      marks: 20,
      format: '4 câu MCQ (8đ) + 4 câu T/F/NG (8đ) + Điền từ bài đọc (4đ)',
      examGroup: 'Sample test_CTD2 [L_V_R] (70/100 marks)',
    },
    {
      key: 'writing' as const,
      partLabel: 'Part 4',
      title: 'Writing an Argumentative Essay',
      marks: 30,
      format: 'Bài luận 200–250 từ (kèm bài mẫu & Rubric tự chấm 30đ)',
      examGroup: 'Sample test_CTD2 [Writing] (30/100 marks)',
    },
  ],
};

/**
 * Extracted verbatim from E:\CTD2\Đề thi mẫu_Samle test\Rubric_for_Writing_CTD2.docx
 * Self-Assessment Rubric & Student Checklist for Argumentative Essay (Thang điểm: 30)
 */
export const CTD2_WRITING_RUBRIC: WritingRubricCriterion[] = [
  {
    id: 'task-argument',
    number: 1,
    titleVi: 'Hoàn thành yêu cầu & Phát triển luận điểm',
    titleEn: 'Task Achievement & Argument Development',
    maxPoints: 9,
    defaultPoints: 7,
    bands: [
      {
        label: 'Xuất sắc',
        rangeLabel: '8–9đ',
        min: 8,
        max: 9,
        descriptionVi:
          'Đủ 4 phần (Mở–Thân 1–Thân 2–Kết). Có luận điểm rõ, giải thích tốt, có ví dụ, có phản đề & phản bác.',
      },
      {
        label: 'Tốt',
        rangeLabel: '6–7đ',
        min: 6,
        max: 7,
        descriptionVi: 'Có đủ các phần nhưng thiếu ví dụ mạnh hoặc giải thích chưa sâu.',
      },
      {
        label: 'Đạt',
        rangeLabel: '3–5đ',
        min: 3,
        max: 5,
        descriptionVi: 'Có lập luận nhưng thiếu phản bác hoặc ví dụ yếu.',
      },
      {
        label: 'Chưa đạt',
        rangeLabel: '0–2đ',
        min: 0,
        max: 2,
        descriptionVi: 'Thiếu nhiều phần, lập luận mờ hoặc lạc đề.',
      },
    ],
    checklistEn: [
      'State your opinion clearly in the thesis statement?',
      'Provide at least one strong example supporting your argument?',
      'Explain why your argument is true, not just state it?',
      'Include a counterargument (an opposite opinion)?',
      'Write a refutation (explain why the counterargument is weak)?',
      'Stay focused on the topic throughout the essay?',
    ],
  },
  {
    id: 'organization-cohesion',
    number: 2,
    titleVi: 'Tổ chức bài viết & Liên kết',
    titleEn: 'Organization & Cohesion',
    maxPoints: 6,
    defaultPoints: 5,
    bands: [
      {
        label: 'Rất mạch lạc',
        rangeLabel: '5–6đ',
        min: 5,
        max: 6,
        descriptionVi: 'Các đoạn rõ ràng, ý nối tự nhiên, dùng từ nối hợp lý.',
      },
      {
        label: 'Có tổ chức',
        rangeLabel: '3–4đ',
        min: 3,
        max: 4,
        descriptionVi: 'Có bố cục nhưng chuyển đoạn chưa mượt.',
      },
      {
        label: 'Yếu',
        rangeLabel: '0–2đ',
        min: 0,
        max: 2,
        descriptionVi: 'Các ý rời rạc, thiếu logic.',
      },
    ],
    checklistEn: [
      'Write all 4 required parts (Introduction – Body 1 – Body 2 – Conclusion)?',
      'Use clear topic sentences in each body paragraph?',
      'Use transitions/connectors (e.g., however, in addition, as a result…)?',
      'Make your ideas flow logically from one sentence to the next?',
    ],
  },
  {
    id: 'vocabulary',
    number: 3,
    titleVi: 'Từ vựng học thuật',
    titleEn: 'Vocabulary',
    maxPoints: 6,
    defaultPoints: 5,
    bands: [
      {
        label: 'Rất tốt',
        rangeLabel: '5–6đ',
        min: 5,
        max: 6,
        descriptionVi: 'Từ vựng phong phú, dùng đúng chủ đề, ít lỗi.',
      },
      {
        label: 'Đủ dùng',
        rangeLabel: '3–4đ',
        min: 3,
        max: 4,
        descriptionVi: 'Từ vựng phù hợp nhưng chưa đa dạng hoặc có vài lỗi.',
      },
      {
        label: 'Hạn chế',
        rangeLabel: '0–2đ',
        min: 0,
        max: 2,
        descriptionVi: 'Dùng từ đơn giản hoặc nhiều lỗi.',
      },
    ],
    checklistEn: [
      'Use topic-related words (communication, online interaction, influence…)?',
      'Avoid repeating the same words too often?',
      'Use academic expressions (for example, therefore, consequently…)?',
      'Choose words that precisely express your ideas?',
    ],
  },
  {
    id: 'grammar',
    number: 4,
    titleVi: 'Ngữ pháp & Cấu trúc câu',
    titleEn: 'Grammar & Sentence Structure',
    maxPoints: 6,
    defaultPoints: 5,
    bands: [
      {
        label: 'Tốt',
        rangeLabel: '5–6đ',
        min: 5,
        max: 6,
        descriptionVi: 'Ít lỗi, có câu phức/câu ghép, diễn đạt trôi chảy.',
      },
      {
        label: 'Trung bình',
        rangeLabel: '3–4đ',
        min: 3,
        max: 4,
        descriptionVi: 'Thỉnh thoảng có lỗi, câu chưa đa dạng.',
      },
      {
        label: 'Yếu',
        rangeLabel: '0–2đ',
        min: 0,
        max: 2,
        descriptionVi: 'Nhiều lỗi, ảnh hưởng hiểu ý.',
      },
    ],
    checklistEn: [
      'Use a variety of sentence types (simple, compound, complex)?',
      'Check subject–verb agreement?',
      'Use correct verb tenses consistently?',
      'Avoid long, confusing run-on sentences?',
    ],
  },
  {
    id: 'mechanics',
    number: 5,
    titleVi: 'Chính tả & Dấu câu',
    titleEn: 'Mechanics',
    maxPoints: 3,
    defaultPoints: 2,
    bands: [
      {
        label: 'Gần như hoàn hảo',
        rangeLabel: '3đ',
        min: 3,
        max: 3,
        descriptionVi: 'Hầu như không sai chính tả và dấu câu.',
      },
      {
        label: 'Một số lỗi',
        rangeLabel: '1–2đ',
        min: 1,
        max: 2,
        descriptionVi: 'Có lỗi nhỏ nhưng vẫn dễ hiểu.',
      },
      {
        label: 'Nhiều lỗi',
        rangeLabel: '0đ',
        min: 0,
        max: 0,
        descriptionVi: 'Lỗi làm khó đọc hoặc sai nghĩa.',
      },
    ],
    checklistEn: [
      'Check spelling (especially topic vocabulary)?',
      'Use commas, periods, and capital letters correctly?',
      'Format your paragraphs neatly (indentation, spacing)?',
    ],
  },
];
