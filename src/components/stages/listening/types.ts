export type WordLimitRule =
  | 'ONE_WORD_ONLY'
  | 'ONE_WORD_OR_NUMBER'
  | 'NO_MORE_THAN_TWO_WORDS';

export interface NoteBlankItem {
  id: string;
  number: number;
  beforeText: string;
  afterText: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  explanationVi: string;
  evidenceQuote?: string;
}

export interface NoteSection {
  heading: string;
  headingVi?: string;
  items: Array<
    | { type: 'text'; text: string; textVi?: string }
    | { type: 'blank'; blank: NoteBlankItem }
    | {
        type: 'multi-blank';
        segments: Array<
          | { kind: 'text'; text: string }
          | { kind: 'blank'; blank: NoteBlankItem }
        >;
      }
  >;
}

export interface NoteCompletionExercise {
  id: string;
  badge: string; // e.g. "Textbook & LMS Core" or "LMS Extra Mini-Lecture"
  title: string;
  instructionEn: string;
  ruleLabel: string; // e.g. "ONE WORD ONLY"
  wordLimitRule: WordLimitRule;
  maxWords: number; // 1 or 2
  wordBank?: string[];
  ttsLectureScript?: string; // Optional TTS playback for LMS Extra mini-lectures
  bilingualMiniTranscript?: Array<{
    en: string;
    vi: string;
  }>;
  sections: NoteSection[];
}

export interface DictationSentence {
  id: string;
  order: number;
  startSec: number;
  endSec: number;
  textEn: string;
  translationVi: string;
  hintKeywords?: string[];
}

export interface ListeningMcqOption {
  label: string;
  text: string;
  textVi?: string;
}

export interface ListeningMcq {
  id: string;
  question: string;
  questionVi?: string;
  options: ListeningMcqOption[];
  correctIndex: number;
  explanationVi: string;
  evidenceQuote?: string;
}

export interface TranscriptParagraph {
  id: string;
  speaker?: string;
  timestampSec: number;
  en: string;
  vi: string;
  answerKeywords: string[];
}

export interface ListeningTrack {
  id: string;
  trackNumber: number; // 1..7
  unit: 2 | 4 | 6;
  nodeId: 'listen-u2' | 'listen-u4' | 'listen-u6';
  isLmsFeatured: boolean;
  audioUrl: string; // Strictly '/audio/track1.m4a' .. '/audio/track7.m4a'
  duration: string; // e.g. '02:52'
  title: string;
  titleVi: string;
  topicTag: string;
  summaryVi: string;
  noteExercises: NoteCompletionExercise[];
  dictationSentences: DictationSentence[];
  mcqs: ListeningMcq[];
  transcript: TranscriptParagraph[];
}
