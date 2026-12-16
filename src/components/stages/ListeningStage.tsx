import React, { useEffect, useMemo, useState } from 'react';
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
import type { MascotMood, StageProps } from '../../types/app';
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
    addXp,
    completeNode,
    recordMistake,
    setMascot,
    openAiTutorWithPrompt,
  } = useApp();

  const [filter, setFilter] = useState<UnitFilter>(() => mapNodeToFilter(initialNodeId));
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('notes');
  const [unlockedTracks, setUnlockedTracks] = useState<Record<string, boolean>>({});
  const [segmentRequest, setSegmentRequest] = useState<SegmentPlayRequest | null>(null);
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

  const unlockCurrentTranscript = () => {
    setUnlockedTracks((prev) => ({ ...prev, [activeTrack.id]: true }));
  };

  const handleModeCompleted = (scorePct: number, earnedXp: number, label: string) => {
    addXp(earnedXp, `${label} • Track ${activeTrack.trackNumber}`);

    const targetNode = filter === 'lms' ? 'listen-lms' : activeTrack.nodeId;
    if (scorePct >= 50) {
      completeNode(targetNode, 60);
      if (filter === 'lms') {
        completeNode(activeTrack.nodeId, 40);
      }
    }

    if (scorePct >= 80) {
      notifyMascot(
        'celebrate',
        `Tuyệt đỉnh! Đạt ${scorePct}% bài nghe Track ${activeTrack.trackNumber} (+${earnedXp} XP). Đã mở khóa Transcript song ngữ!`
      );
    } else {
      notifyMascot(
        'encourage',
        `Bạn đạt ${scorePct}% (+${earnedXp} XP). Hãy đối chiếu từ khóa được tô sáng trong Transcript song ngữ bên dưới nhé!`
      );
    }
  };

  const handlePlaySegment = (startSec: number, endSec?: number) => {
    setSegmentRequest({
      requestId: Date.now() + Math.random(),
      startSec,
      endSec,
    });
  };

  const isTranscriptUnlocked = !!unlockedTracks[activeTrack.id];

  const filterTabs: Array<{ id: UnitFilter; label: string; nodeId?: string }> = [
    { id: 'all', label: 'Tất cả (Tracks 1–7)' },
    { id: 'u2', label: 'Unit 2: HCI (T1–T3)', nodeId: 'listen-u2' },
    { id: 'u4', label: 'Unit 4: Architecture (T4–T5)', nodeId: 'listen-u4' },
    { id: 'u6', label: 'Unit 6: Project Mgmt (T6–T7)', nodeId: 'listen-u6' },
    { id: 'lms', label: 'LMS & Extra Practice', nodeId: 'listen-lms' },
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
      label: 'Nghe chép chính tả',
      sub: `${activeTrack.dictationSentences.length} câu trọng tâm`,
      icon: <Keyboard className="w-4 h-4" />,
    },
    {
      id: 'mcq',
      label: 'Trắc nghiệm MCQ',
      sub: `${activeTrack.mcqs.length} câu hỏi`,
      icon: <ListChecks className="w-4 h-4" />,
    },
  ];

  return (
    <div className="max-w-[1440px] w-[96%] mx-auto py-5 pb-20 space-y-5">
      {/* Stage Top Header */}
      <div className="rounded-3xl bg-gradient-to-r from-sky-600 via-sky-500 to-emerald-500 p-5 sm:p-6 text-white shadow-lg shadow-sky-900/10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToRoadmap}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Lộ trình</span>
              </button>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold">
                <Headphones className="w-3.5 h-3.5" />
                CHẶNG 2 • LISTENING (PART 1 KTHP)
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Luyện Nghe Chuyên Ngành CTD2 (Units 2, 4, 6 &amp; LMS)
            </h1>
            <p className="text-xs sm:text-sm text-sky-50/95 max-w-4xl">
              Trọn bộ 7 Audio Tracks gốc trên LMS UEH + Mini-Lectures giáo trình: Tua nhanh ±5s, lặp đoạn A–B, cảnh báo số từ thời gian thực và Transcript song ngữ tô sáng từ khóa đáp án.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-orange-50/95 text-orange-950 rounded-2xl px-4 py-2.5 border border-orange-200 shadow-sm">
            <Sparkles className="w-5 h-5 text-orange-500 shrink-0" />
            <div className="text-xs">
              <div className="font-extrabold text-orange-900">Trọng tâm đề thi cuối kỳ</div>
              <div className="text-orange-700 font-semibold">Transcripts &amp; Audio: Units 2, 4, 6</div>
            </div>
          </div>
        </div>
      </div>

      {/* Unit / LMS Filter Pills & Wide Workspace Split Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            const isNodeDone = tab.nodeId ? completedNodes.includes(tab.nodeId) : false;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-600/25'
                    : 'bg-white text-slate-700 border-emerald-200/80 hover:border-orange-300 hover:text-sky-700'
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
        </div>

        <button
          type="button"
          onClick={() => setSplitWorkspace((v) => !v)}
          className={`hidden xl:inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold border transition-all cursor-pointer ${
            splitWorkspace
              ? 'bg-orange-50 text-orange-800 border-orange-300 shadow-xs'
              : 'bg-white text-slate-600 border-emerald-200/80 hover:border-sky-300'
          }`}
          title="Chuyển đổi bố cục màn hình rộng 1440px: Xếp dọc hoặc Chia 2 cột Bài tập & Transcript"
        >
          {splitWorkspace ? <Columns2 className="w-3.5 h-3.5 text-orange-500" /> : <Rows3 className="w-3.5 h-3.5 text-sky-600" />}
          <span>{splitWorkspace ? 'Bố cục: Chia 2 cột (Bài tập | Transcript)' : 'Bố cục: Mở rộng toàn màn hình'}</span>
        </button>
      </div>

      {/* Track Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filteredTracks.map((track) => {
          const selected = track.id === activeTrack.id;
          const unlocked = !!unlockedTracks[track.id];
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setActiveTrackId(track.id)}
              className={`text-left rounded-2xl p-3.5 border-2 transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                selected
                  ? 'bg-sky-50/90 border-sky-500 shadow-md shadow-sky-500/10 ring-2 ring-sky-200/70'
                  : 'bg-white border-emerald-100 hover:border-sky-300 shadow-xs'
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
                      selected ? 'bg-sky-600 text-white' : 'bg-sky-100 text-sky-800'
                    }`}
                  >
                    Track {track.trackNumber} • Unit {track.unit}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-slate-500">
                    <Clock className="w-3 h-3 text-sky-500" />
                    {track.duration}
                  </span>
                </div>
                <div className="text-sm font-extrabold text-slate-900 line-clamp-2 leading-snug">
                  {track.title.replace(/^Track \d+:\s*/, '')}
                </div>
                <div className="text-xs text-slate-500 line-clamp-1">{track.titleVi}</div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] font-bold">
                <span className="text-sky-700">
                  {track.noteExercises.length > 1
                    ? `${track.noteExercises.length} bài Note + LMS Extra`
                    : 'Core LMS + Dictation + MCQ'}
                </span>
                {unlocked && (
                  <span className="text-emerald-600 inline-flex items-center gap-0.5">
                    <FileText className="w-3 h-3" /> Transcript mở
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Track Summary & Custom Aesthetic Audio Player */}
      <motion.div
        key={activeTrack.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="space-y-4"
      >
        <div className="rounded-2xl bg-white/90 border border-sky-200/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-600">
              {activeTrack.topicTag}
            </span>
            <p className="text-xs sm:text-sm text-slate-700 mt-0.5">{activeTrack.summaryVi}</p>
          </div>
        </div>

        <div className="sticky top-16 z-20">
          <CustomAudioPlayer
            audioUrl={activeTrack.audioUrl}
            trackLabel={`TRACK ${activeTrack.trackNumber} • UNIT ${activeTrack.unit}`}
            title={activeTrack.title}
            durationHint={activeTrack.duration}
            segmentRequest={segmentRequest}
          />
        </div>

        {/* 3 Practice Mode Switcher */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {modeTabs.map((tab) => {
            const active = practiceMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPracticeMode(tab.id)}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 border-2 text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-600 text-white border-sky-600 shadow-md shadow-sky-600/20'
                    : 'bg-white text-slate-800 border-emerald-100 hover:border-orange-300'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    active ? 'bg-white/20 text-white' : 'bg-orange-50 text-orange-600 border border-orange-200/70'
                  }`}
                >
                  {tab.icon}
                </div>
                <div>
                  <div className="text-sm font-extrabold">{tab.label}</div>
                  <div className={`text-xs ${active ? 'text-sky-100' : 'text-slate-500'}`}>
                    {tab.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Practice Mode Content + Unlockable Bilingual EN-VI Transcript */}
        <div
          className={
            splitWorkspace
              ? 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start'
              : 'space-y-5'
          }
        >
          <div className={splitWorkspace ? 'xl:col-span-7' : ''}>
            {practiceMode === 'notes' && (
              <NoteCompletionMode
                unit={activeTrack.unit}
                exercises={activeTrack.noteExercises}
                preferExtraFirst={filter === 'lms'}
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
                onCompleteExercise={(pct, xp) => handleModeCompleted(pct, xp, 'Note Completion')}
                onUnlockTranscript={unlockCurrentTranscript}
                onAskAi={openAiTutorWithPrompt}
              />
            )}

            {practiceMode === 'dictation' && (
              <DictationMode
                sentences={activeTrack.dictationSentences}
                onPlaySegment={(start, end) => handlePlaySegment(start, end)}
                onCompleteDictation={(avgAcc, xp) =>
                  handleModeCompleted(avgAcc, xp, 'Nghe chép chính tả')
                }
                onUnlockTranscript={unlockCurrentTranscript}
              />
            )}

            {practiceMode === 'mcq' && (
              <MultipleChoiceMode
                unit={activeTrack.unit}
                mcqs={activeTrack.mcqs}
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
                onCompleteMcq={(pct, xp) => handleModeCompleted(pct, xp, 'Listening MCQ')}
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
