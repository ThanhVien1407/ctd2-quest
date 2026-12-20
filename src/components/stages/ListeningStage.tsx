import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Columns2,
  FileCheck2,
  FileText,
  Headphones,
  Keyboard,
  ListChecks,
  Rows3,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LISTENING_TRACKS } from '../../data/listeningData';
import type { MascotMood, StageProps, XpClaimItem } from '../../types/app';
import { BilingualTranscript } from './listening/BilingualTranscript';
import { CustomAudioPlayer, type SegmentPlayRequest } from './listening/CustomAudioPlayer';
import { DictationMode } from './listening/DictationMode';
import { MultipleChoiceMode } from './listening/MultipleChoiceMode';
import { NoteCompletionMode } from './listening/NoteCompletionMode';

type UnitFilter = 'all' | 'u2' | 'u4' | 'u6' | 'lms';
type PracticeMode = 'notes' | 'dictation' | 'mcq';

function mapNodeToFilter(nodeId?: string): UnitFilter {
  if (nodeId === 'listen-u2') return 'u2';
  if (nodeId === 'listen-u4') return 'u4';
  if (nodeId === 'listen-u6') return 'u6';
  if (nodeId === 'listen-lms') return 'lms';
  return 'all';
}

export function ListeningStage({ initialNodeId, onBackToRoadmap, onMascotMood }: StageProps) {
  const {
    completedNodes,
    claimXpItems,
    completeNode,
    recordMistake,
    setMascot,
    openAiTutorWithPrompt,
  } = useApp();

  const [filter, setFilter] = useState<UnitFilter>(() => mapNodeToFilter(initialNodeId));
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('notes');
  const [unlockedTracks, setUnlockedTracks] = useState<Record<string, boolean>>({});
  const [segmentRequest, setSegmentRequest] = useState<SegmentPlayRequest | null>(null);
  const [replayRequest, setReplayRequest] = useState<number>(0);
  const [splitWorkspace, setSplitWorkspace] = useState<boolean>(false);

  useEffect(() => {
    setFilter(mapNodeToFilter(initialNodeId));
  }, [initialNodeId]);

  const filteredTracks = useMemo(() => {
    if (filter === 'u2') return LISTENING_TRACKS.filter((t) => t.unit === 2);
    if (filter === 'u4') return LISTENING_TRACKS.filter((t) => t.unit === 4);
    if (filter === 'u6') return LISTENING_TRACKS.filter((t) => t.unit === 6);
    if (filter === 'lms') return LISTENING_TRACKS.filter((t) => t.isLmsFeatured);
    return LISTENING_TRACKS;
  }, [filter]);

  const [activeTrackId, setActiveTrackId] = useState<string>(
    () => filteredTracks[0]?.id || LISTENING_TRACKS[0].id
  );

  useEffect(() => {
    if (!filteredTracks.some((t) => t.id === activeTrackId)) {
      if (filteredTracks[0]) {
        setActiveTrackId(filteredTracks[0].id);
      }
    }
  }, [filteredTracks, activeTrackId]);

  const activeTrack = useMemo(
    () =>
      filteredTracks.find((t) => t.id === activeTrackId) ||
      filteredTracks[0] ||
      LISTENING_TRACKS[0],
    [filteredTracks, activeTrackId]
  );

  const notifyMascot = (mood: MascotMood, msg: string) => {
    setMascot(mood, msg);
    onMascotMood?.(mood, msg);
  };

  const unlockCurrentTranscript = useCallback(() => {
    setUnlockedTracks((prev) => ({ ...prev, [activeTrack.id]: true }));
  }, [activeTrack.id]);

  const handleModeCompleted = (
    scorePct: number,
    claimItems: XpClaimItem[],
    label: string
  ): number => {
    const earnedXp = claimXpItems(
      claimItems,
      `${label} • Track ${activeTrack.trackNumber}`,
      { silentDuplicate: true }
    );

    const targetNode = filter === 'lms' ? 'listen-lms' : activeTrack.nodeId;
    if (scorePct >= 50) {
      completeNode(targetNode, 60);
      if (filter === 'lms') {
        completeNode(activeTrack.nodeId, 40);
      }
    }

    const xpTag =
      claimItems.length === 0
        ? '+0 XP'
        : earnedXp > 0
        ? `+${earnedXp} XP`
        : 'Ôn lại • +0 XP';

    if (scorePct >= 80) {
      notifyMascot(
        'celebrate',
        `Tuyệt đỉnh! Đạt ${scorePct}% bài nghe Track ${activeTrack.trackNumber} (${xpTag}).`
      );
    } else {
      notifyMascot(
        'encourage',
        `Bạn đạt ${scorePct}% (${xpTag}). Đối chiếu ngay Transcript song ngữ bên dưới nhé!`
      );
    }
    return earnedXp;
  };

  const handleClaimDictationSentence = useCallback(
    (sentenceId: string, accuracy: number): number => {
      if (accuracy < 50) return 0;
      const amount = Math.max(5, Math.round(accuracy * 0.1));
      return claimXpItems(
        [
          {
            xpKey: `listening:${activeTrack.unit}:${activeTrack.id}:dictation:${sentenceId}`,
            amount,
          },
        ],
        `Chép chính tả • Track ${activeTrack.trackNumber}`,
        { silentDuplicate: true }
      );
    },
    [activeTrack.id, activeTrack.trackNumber, activeTrack.unit, claimXpItems]
  );

  const handleDictationCompleted = (avgAccuracy: number) => {
    const targetNode = filter === 'lms' ? 'listen-lms' : activeTrack.nodeId;
    if (avgAccuracy >= 50) {
      completeNode(targetNode, 60);
      if (filter === 'lms') {
        completeNode(activeTrack.nodeId, 40);
      }
    }
    notifyMascot(
      avgAccuracy >= 80 ? 'celebrate' : 'cheer',
      `Hoàn thành chép chính tả Track ${activeTrack.trackNumber} (TB ${avgAccuracy}%). Đã mở khóa Transcript!`
    );
  };

  const handlePlaySegment = useCallback((startSec: number, endSec?: number) => {
    setSegmentRequest({
      requestId: Date.now() + Math.random(),
      startSec,
      endSec,
    });
  }, []);

  const handleReplayTrackAudio = useCallback(() => {
    setReplayRequest((n) => n + 1);
  }, []);

  const isTranscriptUnlocked = !!unlockedTracks[activeTrack.id];

  const filterTabs: Array<{ id: UnitFilter; label: string; nodeId?: string }> = [
    { id: 'all', label: 'Tất cả (T1–T7)' },
    { id: 'u2', label: 'Unit 2: HCI', nodeId: 'listen-u2' },
    { id: 'u4', label: 'Unit 4: Architecture', nodeId: 'listen-u4' },
    { id: 'u6', label: 'Unit 6: Project Mgmt', nodeId: 'listen-u6' },
    { id: 'lms', label: 'LMS & Extra', nodeId: 'listen-lms' },
  ];

  const modeTabs: Array<{
    id: PracticeMode;
    label: string;
    sub: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'notes',
      label: 'Note Completion',
      sub: `${activeTrack.noteExercises.length} bộ điền từ`,
      icon: <FileCheck2 className="w-4 h-4" />,
    },
    {
      id: 'dictation',
      label: 'Chép chính tả',
      sub: `${activeTrack.dictationSentences.length} câu`,
      icon: <Keyboard className="w-4 h-4" />,
    },
    {
      id: 'mcq',
      label: 'Trắc nghiệm MCQ',
      sub: `${activeTrack.mcqs.length} câu`,
      icon: <ListChecks className="w-4 h-4" />,
    },
  ];

  return (
    <div className="max-w-[1440px] w-[96%] mx-auto py-3.5 pb-16 space-y-3.5">
      {/* Compact Stage Toolbar + Unit Filters */}
      <div className="rounded-2xl bg-white/95 border border-emerald-200/80 px-3.5 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToRoadmap}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Lộ trình</span>
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 border border-sky-200 px-2.5 py-1 text-xs font-extrabold text-sky-800">
            <Headphones className="w-3.5 h-3.5 text-sky-600" />
            <span>Chặng 2: Listening</span>
          </div>

          <span className="hidden lg:inline-flex items-center gap-1 rounded-xl bg-orange-50 border border-orange-200 px-2.5 py-1 text-[11px] font-bold text-orange-800">
            <Sparkles className="w-3 h-3 text-orange-500" />
            Trọng tâm KTHP: Units 2, 4, 6
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            const isNodeDone = tab.nodeId ? completedNodes.includes(tab.nodeId) : false;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300 hover:text-sky-700'
                }`}
              >
                <span>{tab.label}</span>
                {isNodeDone && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${active ? 'text-orange-200' : 'text-emerald-500'}`}
                  />
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setSplitWorkspace((v) => !v)}
            className={`hidden xl:inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
              splitWorkspace
                ? 'bg-orange-50 text-orange-800 border-orange-300 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
            }`}
            title="Chuyển đổi bố cục màn hình rộng 1440px: Xếp dọc hoặc Chia 2 cột Bài tập & Transcript"
          >
            {splitWorkspace ? (
              <Columns2 className="w-3.5 h-3.5 text-orange-500" />
            ) : (
              <Rows3 className="w-3.5 h-3.5 text-sky-600" />
            )}
            <span>{splitWorkspace ? '2 Cột' : 'Rộng'}</span>
          </button>
        </div>
      </div>

      {/* Compact Track Selector Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-2">
        {filteredTracks.map((track) => {
          const selected = track.id === activeTrack.id;
          const unlocked = !!unlockedTracks[track.id];
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setActiveTrackId(track.id)}
              className={`text-left rounded-2xl px-3 py-2.5 border-2 transition-all cursor-pointer flex flex-col justify-between gap-1 ${
                selected
                  ? 'bg-sky-50/90 border-sky-500 shadow-xs ring-2 ring-sky-200/70'
                  : 'bg-white border-emerald-100 hover:border-sky-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold ${
                    selected ? 'bg-sky-600 text-white' : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  Track {track.trackNumber} • U{track.unit}
                </span>
                <div className="flex items-center gap-1.5">
                  {unlocked && (
                    <span title="Đã mở khóa Transcript" className="text-emerald-600">
                      <FileText className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-slate-500">
                    <Clock className="w-3 h-3 text-sky-500" />
                    {track.duration}
                  </span>
                </div>
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                {track.title.replace(/^Track \d+:\s*/, '')}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Track Workspace */}
      <motion.div
        key={activeTrack.id}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16 }}
        className="space-y-3.5"
      >
        <div className="sticky top-16 z-20">
          <CustomAudioPlayer
            audioUrl={activeTrack.audioUrl}
            trackLabel={`TRACK ${activeTrack.trackNumber} • UNIT ${activeTrack.unit}`}
            title={activeTrack.title}
            durationHint={activeTrack.duration}
            segmentRequest={segmentRequest}
            replayRequest={replayRequest}
          />
        </div>

        {/* Compact 3 Practice Mode Switcher + Topic Summary */}
        <div className="rounded-2xl bg-white border border-emerald-100 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {modeTabs.map((tab) => {
              const active = practiceMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPracticeMode(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-extrabold border transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                    }`}
                  >
                    {tab.sub}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="text-xs text-slate-500 truncate max-w-xl hidden lg:inline">
            <strong className="text-sky-700">{activeTrack.topicTag}:</strong> {activeTrack.titleVi}
          </span>
        </div>

        {/* Active Practice Mode Content + Unlockable Bilingual EN-VI Transcript */}
        <div
          className={
            splitWorkspace
              ? 'grid grid-cols-1 xl:grid-cols-12 gap-4 items-start'
              : 'space-y-4'
          }
        >
          <div className={splitWorkspace ? 'xl:col-span-7' : ''}>
            {practiceMode === 'notes' && (
              <NoteCompletionMode
                unit={activeTrack.unit}
                trackId={activeTrack.id}
                exercises={activeTrack.noteExercises}
                preferExtraFirst={filter === 'lms'}
                onReplayTrackAudio={handleReplayTrackAudio}
                onRecordMistake={(m) =>
                  recordMistake({
                    stage: 'listening',
                    unit: m.unit,
                    questionType: m.questionType,
                    prompt: m.prompt,
                    userAnswer: m.userAnswer,
                    correctAnswer: m.correctAnswer,
                    explanation: m.explanation,
                  })
                }
                onCompleteExercise={(pct, claimItems) =>
                  handleModeCompleted(pct, claimItems, 'Note Completion')
                }
                onUnlockTranscript={unlockCurrentTranscript}
                onAskAi={openAiTutorWithPrompt}
              />
            )}

            {practiceMode === 'dictation' && (
              <DictationMode
                sentences={activeTrack.dictationSentences}
                onPlaySegment={(start, end) => handlePlaySegment(start, end)}
                onClaimSentenceXp={handleClaimDictationSentence}
                onCompleteDictation={(avgAcc) => handleDictationCompleted(avgAcc)}
                onUnlockTranscript={unlockCurrentTranscript}
              />
            )}

            {practiceMode === 'mcq' && (
              <MultipleChoiceMode
                unit={activeTrack.unit}
                trackId={activeTrack.id}
                mcqs={activeTrack.mcqs}
                onReplayTrackAudio={handleReplayTrackAudio}
                onRecordMistake={(m) =>
                  recordMistake({
                    stage: 'listening',
                    unit: m.unit,
                    questionType: m.questionType,
                    prompt: m.prompt,
                    options: m.options,
                    userAnswer: m.userAnswer,
                    correctAnswer: m.correctAnswer,
                    explanation: m.explanation,
                  })
                }
                onCompleteMcq={(pct, claimItems) =>
                  handleModeCompleted(pct, claimItems, 'Listening MCQ')
                }
                onUnlockTranscript={unlockCurrentTranscript}
                onAskAi={openAiTutorWithPrompt}
              />
            )}
          </div>

          <div className={splitWorkspace ? 'xl:col-span-5' : ''}>
            <BilingualTranscript
              unlocked={isTranscriptUnlocked}
              onForceUnlock={unlockCurrentTranscript}
              paragraphs={activeTrack.transcript}
              onSeekTo={(sec) => handlePlaySegment(sec)}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
