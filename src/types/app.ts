export type MascotMood = 'idle' | 'cheer' | 'think' | 'celebrate' | 'encourage' | 'party';
export type StageId = 'vocab' | 'listening' | 'reading' | 'writing' | 'mock';

export interface StageProps {
  initialNodeId?: string;
  onBackToRoadmap: () => void;
  onMascotMood?: (mood: MascotMood, message?: string) => void;
}

export interface SavedWord {
  id: string;
  word: string;
  ipa?: string;
  pos?: string;
  meaningVi: string;
  example?: string;
  unit?: number;
  source?: 'selection' | 'mistake' | 'manual';
  addedAt: number;
}

export interface MistakeItem {
  id: string;
  stage: StageId;
  unit?: number;
  questionType: string;
  prompt: string;
  options?: string[];
  userAnswer: string;
  correctAnswer: string;
  explanation?: string;
  timestamp: number;
  resolved?: boolean;
}

export interface MockExamAttempt {
  id: string;
  testId: string;
  testTitle: string;
  date: number;
  durationSeconds: number;
  objectiveScore70: number;
  writingSelfScore30?: number;
  totalScore100: number;
  partBreakdown: {
    listening: { correct: number; total: number };
    vocabulary: { correct: number; total: number };
    reading: { correct: number; total: number };
  };
}

export interface AppContextValue {
  xp: number;
  streak: number;
  completedNodes: string[];
  openedChests: string[];
  savedWords: SavedWord[];
  mistakes: MistakeItem[];
  mockHistory: MockExamAttempt[];
  geminiApiKey: string;
  mascotMood: MascotMood;
  mascotMessage: string;
  addXp: (amount: number, reason?: string) => void;
  completeNode: (nodeId: string, xpReward?: number) => void;
  openChest: (chestId: string, xpReward?: number) => void;
  saveWord: (word: Omit<SavedWord, 'id' | 'addedAt'>) => void;
  removeSavedWord: (wordOrId: string) => void;
  recordMistake: (mistake: Omit<MistakeItem, 'id' | 'timestamp'>) => void;
  resolveMistake: (id: string) => void;
  recordMockAttempt: (attempt: Omit<MockExamAttempt, 'id' | 'date'>) => void;
  setGeminiApiKey: (key: string) => void;
  setMascot: (mood: MascotMood, message?: string) => void;
  openAiTutorWithPrompt: (prompt: string, contextText?: string) => void;
}
