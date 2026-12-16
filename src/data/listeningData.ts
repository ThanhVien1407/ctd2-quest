import { UNIT2_LISTENING_TRACKS } from '../components/stages/listening/unit2Tracks';
import { UNIT4_LISTENING_TRACKS } from '../components/stages/listening/unit4Tracks';
import { UNIT6_LISTENING_TRACKS } from '../components/stages/listening/unit6Tracks';
import type {
  DictationSentence,
  ListeningMcq,
  ListeningMcqOption,
  ListeningTrack,
  NoteBlankItem,
  NoteCompletionExercise,
  NoteSection,
  TranscriptParagraph,
  WordLimitRule,
} from '../components/stages/listening/types';

export type {
  DictationSentence,
  ListeningMcq,
  ListeningMcqOption,
  ListeningTrack,
  NoteBlankItem,
  NoteCompletionExercise,
  NoteSection,
  TranscriptParagraph,
  WordLimitRule,
};

export const LISTENING_TRACKS: ListeningTrack[] = [
  ...UNIT2_LISTENING_TRACKS,
  ...UNIT4_LISTENING_TRACKS,
  ...UNIT6_LISTENING_TRACKS,
];

export const AUDIO_TRACK_TOPIC_MAP: Record<number, { audioUrl: string; unit: number; title: string; duration: string }> = {
  1: {
    audioUrl: '/audio/track1.m4a',
    unit: 2,
    title: 'Introduction to Human-Computer Interaction',
    duration: '02:52',
  },
  2: {
    audioUrl: '/audio/track2.m4a',
    unit: 2,
    title: 'Key Components of HCI',
    duration: '02:38',
  },
  3: {
    audioUrl: '/audio/track3.m4a',
    unit: 2,
    title: 'Importance of HCI',
    duration: '03:16',
  },
  4: {
    audioUrl: '/audio/track4.m4a',
    unit: 4,
    title: 'What is Modern Architecture?',
    duration: '02:21',
  },
  5: {
    audioUrl: '/audio/track5.m4a',
    unit: 4,
    title: 'Are Modern Architecture and Contemporary Architecture the Same?',
    duration: '02:09',
  },
  6: {
    audioUrl: '/audio/track6.m4a',
    unit: 6,
    title: 'IT Project Management (Role, Skills & Duties)',
    duration: '02:09',
  },
  7: {
    audioUrl: '/audio/track7.m4a',
    unit: 6,
    title: 'IT Project Management Tools and Methodologies',
    duration: '02:40',
  },
};
