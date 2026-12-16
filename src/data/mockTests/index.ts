import type { MockObjectiveQuestion, MockTestDefinition } from './types';

export * from './types';

type JsonModule = { default?: MockTestDefinition } & Partial<MockTestDefinition>;

const rawMockModules = import.meta.glob<JsonModule>('./*.json', { eager: true });

export const MOCK_TESTS: MockTestDefinition[] = Object.entries(rawMockModules)
  .map(([filePath, mod]) => {
    const data = (mod?.default ?? mod) as MockTestDefinition;
    return { filePath, data };
  })
  .filter(({ data }) => Boolean(data && typeof data.id === 'string' && data.parts))
  .sort((a, b) => {
    const orderDiff = (a.data.order ?? 999) - (b.data.order ?? 999);
    if (orderDiff !== 0) return orderDiff;
    return a.filePath.localeCompare(b.filePath);
  })
  .map(({ data }) => data);

export function getMockTestById(testId: string): MockTestDefinition | undefined {
  return MOCK_TESTS.find((t) => t.id === testId) ?? MOCK_TESTS[0];
}

export function countObjectiveItemsInList(questions: MockObjectiveQuestion[]): number {
  return questions.reduce((acc, q) => {
    if (q.type === 'cloze') {
      return acc + q.blanks.length;
    }
    return acc + 1;
  }, 0);
}

export function getMockTestQuestionCounts(test: MockTestDefinition) {
  const listeningQuestions = test.parts.listening.sections.flatMap((s) => s.questions);
  const vocabQuestions = test.parts.vocabulary.questions;
  const readingQuestions = test.parts.reading.questions;

  return {
    listeningLmsBlocks: listeningQuestions.length,
    listeningSubItems: countObjectiveItemsInList(listeningQuestions),
    vocabLmsBlocks: vocabQuestions.length,
    vocabSubItems: countObjectiveItemsInList(vocabQuestions),
    readingLmsBlocks: readingQuestions.length,
    readingSubItems: countObjectiveItemsInList(readingQuestions),
    totalLmsBlocks:
      listeningQuestions.length + vocabQuestions.length + readingQuestions.length + 1,
    totalGradableObjectiveItems:
      countObjectiveItemsInList(listeningQuestions) +
      countObjectiveItemsInList(vocabQuestions) +
      countObjectiveItemsInList(readingQuestions),
  };
}
