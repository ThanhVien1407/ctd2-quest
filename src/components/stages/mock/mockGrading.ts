import type { MistakeItem } from '../../../types/app';
import type {
  MockClozeQuestion,
  MockMcqQuestion,
  MockObjectiveQuestion,
  MockTestDefinition,
} from '../../../data/mockTests';

export interface ExamAnswersState {
  mcqAnswers: Record<string, number>;
  clozeAnswers: Record<string, string>;
  essayText: string;
  flaggedIds: Record<string, boolean>;
}

export const EMPTY_EXAM_ANSWERS: ExamAnswersState = {
  mcqAnswers: {},
  clozeAnswers: {},
  essayText: '',
  flaggedIds: {},
};

export function makeClozeKey(questionId: string, blankId: string): string {
  return `${questionId}::${blankId}`;
}

export function normalizeAnswerText(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"'”’“‘]+$/g, '')
    .replace(/\s+/g, ' ');
}

export function isBlankCorrect(userInput: string, acceptedAnswers: string[]): boolean {
  const normUser = normalizeAnswerText(userInput || '');
  if (!normUser) return false;
  return acceptedAnswers.some((ans) => normalizeAnswerText(ans) === normUser);
}

export function getQuestionAnswerStatus(
  q: MockObjectiveQuestion,
  answers: ExamAnswersState
): 'unanswered' | 'partial' | 'answered' {
  if (q.type !== 'cloze') {
    return typeof answers.mcqAnswers[q.id] === 'number' ? 'answered' : 'unanswered';
  }
  const filledCount = q.blanks.filter((b) => {
    const val = answers.clozeAnswers[makeClozeKey(q.id, b.blankId)];
    return Boolean(val && val.trim().length > 0);
  }).length;
  if (filledCount === 0) return 'unanswered';
  if (filledCount < q.blanks.length) return 'partial';
  return 'answered';
}

export interface GradedQuestionResult {
  questionId: string;
  lmsNumber: number;
  earnedPoints: number;
  maxPoints: number;
  correctSubItems: number;
  totalSubItems: number;
  isFullyCorrect: boolean;
  mistakesToRecord: Omit<MistakeItem, 'id' | 'timestamp'>[];
}

export function gradeSingleObjectiveQuestion(
  q: MockObjectiveQuestion,
  answers: ExamAnswersState,
  testCode: string
): GradedQuestionResult {
  if (q.type !== 'cloze') {
    const selectedIdx = answers.mcqAnswers[q.id];
    const isCorrect = selectedIdx === q.correctIndex;
    const userText =
      typeof selectedIdx === 'number' && q.options[selectedIdx]
        ? q.options[selectedIdx]
        : '(Chưa chọn đáp án)';
    const correctText = q.options[q.correctIndex] ?? '';

    const mistakesToRecord: Omit<MistakeItem, 'id' | 'timestamp'>[] = [];
    if (!isCorrect) {
      const fullPrompt = q.originalSentence
        ? `[${testCode} • Câu ${q.lmsNumber}] (${q.originalSentence}) ${q.prompt}`
        : `[${testCode} • Câu ${q.lmsNumber}] ${q.prompt}`;
      mistakesToRecord.push({
        stage: 'mock',
        unit: q.unit,
        questionType: q.category || (q.type === 'tfng' ? 'True/False/Not Given' : 'Mock MCQ'),
        prompt: fullPrompt,
        options: q.options,
        userAnswer: userText,
        correctAnswer: correctText,
        explanation: q.explanationVi,
        resolved: false,
      });
    }

    return {
      questionId: q.id,
      lmsNumber: q.lmsNumber,
      earnedPoints: isCorrect ? q.points : 0,
      maxPoints: q.points,
      correctSubItems: isCorrect ? 1 : 0,
      totalSubItems: 1,
      isFullyCorrect: isCorrect,
      mistakesToRecord,
    };
  }

  // Cloze / Note-taking question
  let earnedPoints = 0;
  let correctSubItems = 0;
  const mistakesToRecord: Omit<MistakeItem, 'id' | 'timestamp'>[] = [];

  q.blanks.forEach((blank) => {
    const key = makeClozeKey(q.id, blank.blankId);
    const rawVal = answers.clozeAnswers[key] ?? '';
    const ok = isBlankCorrect(rawVal, blank.acceptedAnswers);
    if (ok) {
      earnedPoints += blank.points;
      correctSubItems += 1;
    } else {
      const bulletLine =
        q.bullets.find((line) => line.includes(`{{${blank.blankId}}}`)) ?? q.instruction;
      const readableSentence = bulletLine.replace(
        new RegExp(`\\{\\{${blank.blankId}\\}\\}`, 'g'),
        `____ ${blank.numberLabel} ____`
      );
      const cleanSentence = readableSentence.replace(/\{\{[^}]+\}\}/g, '______');

      mistakesToRecord.push({
        stage: 'mock',
        unit: q.unit,
        questionType: q.category || 'Note-taking / Fill-in-the-blank',
        prompt: `[${testCode} • Câu ${q.lmsNumber} ${blank.numberLabel}] ${cleanSentence}`,
        userAnswer: rawVal.trim() || '(Bỏ trống)',
        correctAnswer: blank.acceptedAnswers[0],
        explanation: blank.explanationVi,
        resolved: false,
      });
    }
  });

  return {
    questionId: q.id,
    lmsNumber: q.lmsNumber,
    earnedPoints: Math.round(earnedPoints * 100) / 100,
    maxPoints: q.points,
    correctSubItems,
    totalSubItems: q.blanks.length,
    isFullyCorrect: correctSubItems === q.blanks.length,
    mistakesToRecord,
  };
}

export interface FullObjectiveGradeSummary {
  listeningPoints: number;
  listeningMax: number;
  vocabularyPoints: number;
  vocabularyMax: number;
  readingPoints: number;
  readingMax: number;
  objectiveScore70: number;
  partBreakdown: {
    listening: { correct: number; total: number };
    vocabulary: { correct: number; total: number };
    reading: { correct: number; total: number };
  };
  byQuestionId: Record<string, GradedQuestionResult>;
  allMistakes: Omit<MistakeItem, 'id' | 'timestamp'>[];
}

export function gradeMockTestObjective(
  test: MockTestDefinition,
  answers: ExamAnswersState
): FullObjectiveGradeSummary {
  const byQuestionId: Record<string, GradedQuestionResult> = {};
  const allMistakes: Omit<MistakeItem, 'id' | 'timestamp'>[] = [];

  const listeningQs = test.parts.listening.sections.flatMap((s) => s.questions);
  const vocabQs = test.parts.vocabulary.questions;
  const readingQs = test.parts.reading.questions;

  let listeningPoints = 0;
  let listeningCorrect = 0;
  let listeningTotal = 0;

  listeningQs.forEach((q) => {
    const res = gradeSingleObjectiveQuestion(q, answers, test.code);
    byQuestionId[q.id] = res;
    listeningPoints += res.earnedPoints;
    listeningCorrect += res.correctSubItems;
    listeningTotal += res.totalSubItems;
    allMistakes.push(...res.mistakesToRecord);
  });

  let vocabularyPoints = 0;
  let vocabCorrect = 0;
  let vocabTotal = 0;

  vocabQs.forEach((q) => {
    const res = gradeSingleObjectiveQuestion(q, answers, test.code);
    byQuestionId[q.id] = res;
    vocabularyPoints += res.earnedPoints;
    vocabCorrect += res.correctSubItems;
    vocabTotal += res.totalSubItems;
    allMistakes.push(...res.mistakesToRecord);
  });

  let readingPoints = 0;
  let readingCorrect = 0;
  let readingTotal = 0;

  readingQs.forEach((q) => {
    const res = gradeSingleObjectiveQuestion(q, answers, test.code);
    byQuestionId[q.id] = res;
    readingPoints += res.earnedPoints;
    readingCorrect += res.correctSubItems;
    readingTotal += res.totalSubItems;
    allMistakes.push(...res.mistakesToRecord);
  });

  const round2 = (n: number) => Math.round(n * 100) / 100;
  const objectiveScore70 = round2(listeningPoints + vocabularyPoints + readingPoints);

  return {
    listeningPoints: round2(listeningPoints),
    listeningMax: test.marks.listening,
    vocabularyPoints: round2(vocabularyPoints),
    vocabularyMax: test.marks.vocabulary,
    readingPoints: round2(readingPoints),
    readingMax: test.marks.reading,
    objectiveScore70,
    partBreakdown: {
      listening: { correct: listeningCorrect, total: listeningTotal },
      vocabulary: { correct: vocabCorrect, total: vocabTotal },
      reading: { correct: readingCorrect, total: readingTotal },
    },
    byQuestionId,
    allMistakes,
  };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getReadinessBadge(score100: number): {
  grade: string;
  label: string;
  colorClass: string;
} {
  if (score100 >= 85) {
    return {
      grade: 'A+',
      label: 'Sẵn sàng chinh phục A+ KTHP!',
      colorClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    };
  }
  if (score100 >= 75) {
    return {
      grade: 'A',
      label: 'Phong độ Tốt • Rất gần mốc A+',
      colorClass: 'bg-teal-100 text-teal-800 border-teal-300',
    };
  }
  if (score100 >= 65) {
    return {
      grade: 'B+',
      label: 'Đạt ngưỡng Khá • Ôn kỹ câu sai',
      colorClass: 'bg-amber-100 text-amber-800 border-amber-300',
    };
  }
  if (score100 >= 50) {
    return {
      grade: 'C',
      label: 'Đạt yêu cầu • Cần luyện thêm L-V-R',
      colorClass: 'bg-orange-100 text-orange-800 border-orange-300',
    };
  }
  return {
    grade: 'D',
    label: 'Cần củng cố nền tảng Units 1–6',
    colorClass: 'bg-rose-100 text-rose-800 border-rose-300',
  };
}

export type { MockMcqQuestion, MockClozeQuestion };
