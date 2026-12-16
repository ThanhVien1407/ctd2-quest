import React, { useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Eye,
  Filter,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { MascotMood, MistakeItem, StageId } from '../../../types/app';
import { normalizeAnswerText } from './mockGrading';

interface MistakeBankModeProps {
  onJumpToFullTest: () => void;
  onMascotMood?: (mood: MascotMood, message?: string) => void;
}

type SkillFilter = 'all' | StageId;
type StatusFilter = 'unresolved' | 'resolved' | 'all';

const SKILL_TABS: { id: SkillFilter; label: string; badgeColor: string }[] = [
  { id: 'all', label: 'Tất cả kỹ năng', badgeColor: 'bg-slate-700 text-white' },
  { id: 'vocab', label: 'Vocabulary', badgeColor: 'bg-indigo-600 text-white' },
  { id: 'listening', label: 'Listening', badgeColor: 'bg-sky-500 text-white' },
  { id: 'reading', label: 'Reading', badgeColor: 'bg-emerald-600 text-white' },
  { id: 'writing', label: 'Writing & Hedging', badgeColor: 'bg-amber-500 text-white' },
  { id: 'mock', label: 'Mock Exam', badgeColor: 'bg-rose-500 text-white' },
];

const STAGE_LABELS: Record<StageId, { label: string; pill: string }> = {
  vocab: { label: 'Stage 1 • Vocab', pill: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  listening: { label: 'Stage 2 • Listening', pill: 'bg-sky-100 text-sky-800 border-sky-200' },
  reading: { label: 'Stage 3 • Reading', pill: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  writing: { label: 'Stage 4 • Writing', pill: 'bg-amber-100 text-amber-800 border-amber-200' },
  mock: { label: 'Stage 5 • Mock Exam', pill: 'bg-rose-100 text-rose-800 border-rose-200' },
};

export function MistakeBankMode({ onJumpToFullTest, onMascotMood }: MistakeBankModeProps) {
  const { mistakes, resolveMistake, completeNode, openAiTutorWithPrompt, setMascot } = useApp();

  const [skillFilter, setSkillFilter] = useState<SkillFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('unresolved');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Interactive Re-Practice Quiz state
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [quizQueue, setQuizQueue] = useState<MistakeItem[]>([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<string>('');
  const [typedInput, setTypedInput] = useState<string>('');
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [fixedInSession, setFixedInSession] = useState(0);

  const unresolvedTotal = useMemo(
    () => mistakes.filter((m) => !m.resolved).length,
    [mistakes]
  );
  const resolvedTotal = useMemo(
    () => mistakes.filter((m) => Boolean(m.resolved)).length,
    [mistakes]
  );

  const filteredMistakes = useMemo(() => {
    return mistakes.filter((m) => {
      if (skillFilter !== 'all' && m.stage !== skillFilter) return false;
      if (statusFilter === 'unresolved' && m.resolved) return false;
      if (statusFilter === 'resolved' && !m.resolved) return false;
      return true;
    });
  }, [mistakes, skillFilter, statusFilter]);

  const unresolvedInSkill = useMemo(() => {
    return mistakes.filter(
      (m) => !m.resolved && (skillFilter === 'all' || m.stage === skillFilter)
    );
  }, [mistakes, skillFilter]);

  const startRepracticeQuiz = (customList?: MistakeItem[]) => {
    const source = customList && customList.length > 0 ? customList : unresolvedInSkill;
    if (source.length === 0) return;
    setQuizQueue(source.slice(0, 15));
    setQuizIdx(0);
    setSelectedOpt('');
    setTypedInput('');
    setQuizFeedback('idle');
    setFixedInSession(0);
    setIsQuizActive(true);
  };

  const currentQuizItem = quizQueue[quizIdx];

  const handleCheckQuizAnswer = (candidateAnswer?: string) => {
    if (!currentQuizItem) return;
    const rawCandidate =
      candidateAnswer !== undefined
        ? candidateAnswer
        : currentQuizItem.options && currentQuizItem.options.length > 0
          ? selectedOpt
          : typedInput;

    if (!rawCandidate.trim()) return;

    const acceptedParts = currentQuizItem.correctAnswer
      .split(/\s*\/\s*/)
      .map((s) => normalizeAnswerText(s))
      .filter(Boolean);
    const normCand = normalizeAnswerText(rawCandidate);
    const isMatch =
      normCand === normalizeAnswerText(currentQuizItem.correctAnswer) ||
      acceptedParts.includes(normCand);

    if (isMatch) {
      setQuizFeedback('correct');
      setFixedInSession((c) => c + 1);
      resolveMistake(currentQuizItem.id);
      onMascotMood?.('celebrate', 'Tuyệt vời! Bạn vừa xóa thành công 1 lỗi sai (+15 XP)!');
      try {
        confetti({
          particleCount: 40,
          spread: 55,
          origin: { y: 0.72 },
          colors: ['#10B981', '#22C55E', '#F43F5E', '#F59E0B'],
        });
      } catch {
        // Ignore confetti errors
      }
    } else {
      setQuizFeedback('wrong');
      setMascot('encourage', 'Chưa chính xác rồi! Đọc kỹ giải thích hoặc hỏi AI nhé!');
    }
  };

  const handleNextQuizCard = () => {
    if (quizIdx + 1 >= quizQueue.length) {
      setIsQuizActive(false);
      if (fixedInSession > 0) {
        completeNode('mock-mistakes', 60);
      }
      return;
    }
    setQuizIdx((i) => i + 1);
    setSelectedOpt('');
    setTypedInput('');
    setQuizFeedback('idle');
  };

  const handleAskAiMistake = (m: MistakeItem) => {
    openAiTutorWithPrompt(
      `Giải thích giúp em vì sao câu này em làm sai và mẹo nhớ nhanh để không sai lại trong đề thi KTHP CTD2: "${m.prompt}"`,
      `Kỹ năng: ${m.stage.toUpperCase()} (${m.questionType})\nĐáp án em đã chọn/điền: "${m.userAnswer}"\nĐáp án đúng: "${m.correctAnswer}"\nGiải thích gốc: ${m.explanation || 'Không có'}`
    );
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Banner */}
      <div className="rounded-3xl border border-rose-200 bg-gradient-to-r from-white via-rose-50/60 to-emerald-50/70 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] border border-[#FDBA74] px-3 py-1 text-xs font-extrabold text-[#C2410C]">
              <Sparkles className="h-3.5 w-3.5 text-[#FB923C]" />
              Cross-Stage Mistake Bank • +15 XP mỗi lỗi xóa
            </span>
            <h2 className="mt-2 text-xl sm:text-2xl font-black text-slate-900">
              Ngân Hàng Lỗi Sai Cá Nhân
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Mọi câu làm sai ở Từ vựng, Nghe, Đọc, Viết & Phòng Thi Thử đều tự động gom về đây để bạn luyện lại đến khi đạt A+.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-2xl border border-rose-200 bg-white px-4 py-2.5 text-center shadow-2xs">
              <div className="text-xl font-black text-rose-600">{unresolvedTotal}</div>
              <div className="text-[11px] font-bold text-slate-500">Chưa khắc phục</div>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-white px-4 py-2.5 text-center shadow-2xs">
              <div className="text-xl font-black text-emerald-600">{resolvedTotal}</div>
              <div className="text-[11px] font-bold text-slate-500">Đã sửa thành công</div>
            </div>
            <button
              type="button"
              disabled={unresolvedInSkill.length === 0}
              onClick={() => startRepracticeQuiz()}
              className="inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-3 text-xs sm:text-sm font-extrabold text-white shadow-sm transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>Làm lại {unresolvedInSkill.length} câu sai ngay</span>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rose-100 pt-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="mr-1 h-4 w-4 text-slate-400" />
            {SKILL_TABS.map((tab) => {
              const count = mistakes.filter(
                (m) =>
                  (tab.id === 'all' || m.stage === tab.id) &&
                  (statusFilter === 'all'
                    ? true
                    : statusFilter === 'resolved'
                      ? Boolean(m.resolved)
                      : !m.resolved)
              ).length;
              const active = skillFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSkillFilter(tab.id);
                    setIsQuizActive(false);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'border-rose-500 bg-rose-500 text-white shadow-2xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-rose-300'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                      active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {(
              [
                { id: 'unresolved', label: 'Cần sửa' },
                { id: 'resolved', label: 'Đã sửa ✓' },
                { id: 'all', label: 'Tất cả' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  statusFilter === st.id
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Re-Practice Quiz Deck */}
      {isQuizActive && currentQuizItem && (
        <div className="rounded-3xl border-2 border-rose-400 bg-white p-5 sm:p-6 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="rounded-xl bg-rose-500 px-3 py-1 text-xs font-extrabold text-white">
                Quiz Xóa Lỗi • Câu {quizIdx + 1}/{quizQueue.length}
              </span>
              <span
                className={`rounded-lg border px-2.5 py-0.5 text-xs font-bold ${
                  STAGE_LABELS[currentQuizItem.stage].pill
                }`}
              >
                {STAGE_LABELS[currentQuizItem.stage].label}
              </span>
              <span className="text-xs font-semibold text-emerald-700">
                Đã xóa trong phiên: {fixedInSession}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsQuizActive(false)}
              className="text-xs font-bold text-slate-500 hover:text-rose-600 cursor-pointer"
            >
              Đóng Quiz
            </button>
          </div>

          <div className="mt-4">
            <div className="mb-2 text-xs font-semibold text-slate-500">
              Lần trước bạn từng chọn/điền sai:{' '}
              <span className="font-bold text-rose-600 line-through">
                {currentQuizItem.userAnswer}
              </span>
            </div>
            <p className="text-base font-extrabold leading-relaxed text-slate-900">
              {currentQuizItem.prompt}
            </p>

            {currentQuizItem.options && currentQuizItem.options.length > 0 ? (
              <div className="mt-4 grid gap-2.5">
                {currentQuizItem.options.map((opt, idx) => {
                  const isPicked = selectedOpt === opt;
                  const isRight =
                    normalizeAnswerText(opt) ===
                    normalizeAnswerText(currentQuizItem.correctAnswer);

                  let cls =
                    'border-slate-200 bg-slate-50 text-slate-800 hover:border-rose-300 hover:bg-rose-50/40';
                  if (quizFeedback === 'idle' && isPicked) {
                    cls = 'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-300';
                  } else if (quizFeedback !== 'idle') {
                    if (isRight) {
                      cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-300';
                    } else if (isPicked) {
                      cls = 'border-rose-400 bg-rose-50 text-rose-900';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={quizFeedback === 'correct'}
                      onClick={() => {
                        setSelectedOpt(opt);
                        if (quizFeedback === 'idle') {
                          handleCheckQuizAnswer(opt);
                        }
                      }}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition cursor-pointer ${cls}`}
                    >
                      <span>{opt}</span>
                      {quizFeedback !== 'idle' && isRight && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {quizFeedback === 'wrong' && isPicked && !isRight && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <input
                  type="text"
                  disabled={quizFeedback === 'correct'}
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCheckQuizAnswer();
                  }}
                  placeholder={`Gõ lại đáp án đúng (Gợi ý chữ đầu: "${currentQuizItem.correctAnswer.slice(0, 1)}...")`}
                  className="min-w-[240px] flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                />
                <button
                  type="button"
                  disabled={quizFeedback === 'correct'}
                  onClick={() => handleCheckQuizAnswer()}
                  className="rounded-xl bg-rose-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-rose-600 cursor-pointer"
                >
                  Kiểm tra
                </button>
              </div>
            )}

            {quizFeedback !== 'idle' && (
              <div
                className={`mt-4 rounded-2xl border p-4 ${
                  quizFeedback === 'correct'
                    ? 'border-emerald-300 bg-emerald-50'
                    : 'border-rose-200 bg-rose-50/70'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-extrabold">
                    {quizFeedback === 'correct' ? (
                      <>
                        <Trophy className="h-4 w-4 text-emerald-600" />
                        <span className="text-emerald-800">
                          Chính xác! Đã đánh dấu khắc phục lỗi sai (+15 XP)
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4 text-rose-600" />
                        <span className="text-rose-800">
                          Đáp án chuẩn là: <span className="underline">{currentQuizItem.correctAnswer}</span>
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAskAiMistake(currentQuizItem)}
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      <span>Hỏi AI</span>
                    </button>

                    {quizFeedback === 'wrong' && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOpt('');
                          setTypedInput('');
                          setQuizFeedback('idle');
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Thử lại</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleNextQuizCard}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      <span>{quizIdx + 1 >= quizQueue.length ? 'Hoàn tất phiên' : 'Câu tiếp theo'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {currentQuizItem.explanation && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    <strong>Giải thích: </strong>
                    {currentQuizItem.explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mistake Cards List */}
      {filteredMistakes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-emerald-300 bg-white/90 p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="mt-3 text-lg font-extrabold text-slate-900">
            {mistakes.length === 0
              ? 'Chưa có lỗi sai nào được ghi nhận!'
              : 'Tuyệt vời! Bạn đã xử lý sạch các lỗi sai trong mục này!'}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs sm:text-sm text-slate-600">
            {mistakes.length === 0
              ? 'Hãy thử sức với một bài Thi thử Full Test 100đ hoặc luyện tập các Chặng 1–4 để hệ thống tự động bắt lỗi giúp bạn.'
              : 'Đổi bộ lọc sang "Đã sửa ✓" để xem lại lịch sử tiến bộ hoặc vào phòng thi thử đề mới.'}
          </p>
          <button
            type="button"
            onClick={onJumpToFullTest}
            className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-rose-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-rose-600 cursor-pointer"
          >
            <span>Vào Phòng Thi Thử Full Test</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="grid gap-3.5">
          {filteredMistakes.map((item) => {
            const stageMeta = STAGE_LABELS[item.stage] ?? STAGE_LABELS.mock;
            const isRevealed = Boolean(item.resolved || revealedIds[item.id]);

            return (
              <div
                key={item.id}
                className={`rounded-2xl border bg-white p-4 sm:p-5 shadow-2xs transition ${
                  item.resolved ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-lg border px-2.5 py-0.5 text-xs font-bold ${stageMeta.pill}`}
                    >
                      {stageMeta.label}
                    </span>
                    {item.unit && (
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        Unit {item.unit}
                      </span>
                    )}
                    <span className="text-xs font-medium text-slate-500">{item.questionType}</span>
                    {item.resolved && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đã khắc phục
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] text-slate-400">
                    {new Date(item.timestamp).toLocaleDateString('vi-VN')}
                  </span>
                </div>

                <p className="mt-2.5 text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                  {item.prompt}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-rose-800">
                    <span className="font-semibold">Bạn đã chọn: </span>
                    <span className="font-bold line-through">{item.userAnswer}</span>
                  </div>

                  {isRevealed ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-800">
                      <span className="font-semibold">Đáp án đúng: </span>
                      <span className="font-extrabold">{item.correctAnswer}</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRevealedIds((p) => ({ ...p, [item.id]: true }))}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Hiện đáp án đúng</span>
                    </button>
                  )}
                </div>

                {isRevealed && item.explanation && (
                  <p className="mt-2.5 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
                    <strong className="text-emerald-800">Giải thích: </strong>
                    {item.explanation}
                  </p>
                )}

                <div className="mt-3.5 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                  {!item.resolved && (
                    <button
                      type="button"
                      onClick={() => startRepracticeQuiz([item])}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-2xs hover:bg-rose-600 cursor-pointer"
                    >
                      <Play className="h-3 w-3 fill-white" />
                      <span>Làm lại để xóa lỗi</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleAskAiMistake(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    <span>Hỏi AI giải thích lỗi sai này</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
