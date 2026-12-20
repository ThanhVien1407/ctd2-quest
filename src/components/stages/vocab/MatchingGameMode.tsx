import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Play, RotateCcw, Timer, Trophy, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { VOCAB_ITEMS, type VocabItem } from '../../../data/vocabData';
import { useApp } from '../../../context/AppContext';
import { ShortcutHintBar, useStudyShortcuts } from '../../../hooks/useStudyShortcuts';
import { shuffleArray, speakEnglish } from './speechUtils';

const BEST_TIME_STORAGE_KEY = 'ctd2_vocab_match_best_v1';

interface MatchTile {
  tileId: string;
  pairId: string;
  kind: 'en' | 'vi';
  text: string;
  subText?: string;
  wordForAudio: string;
}

interface MatchingGameModeProps {
  items: VocabItem[];
  deckResetKey: string;
  activeUnitNodeId?: string;
  filterKey: string;
  onProgressChange?: (current: number, total: number) => void;
}

function loadBestTimes(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(BEST_TIME_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function MatchingGameMode({
  items,
  deckResetKey,
  activeUnitNodeId,
  filterKey,
  onProgressChange,
}: MatchingGameModeProps) {
  const { claimXpItems, completeNode, setMascot } = useApp();

  const [pairTarget, setPairTarget] = useState<6 | 8>(6);
  const [tiles, setTiles] = useState<MatchTile[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [selectedTile, setSelectedTile] = useState<MatchTile | null>(null);
  const [wrongTileIds, setWrongTileIds] = useState<string[]>([]);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [lastRoundXp, setLastRoundXp] = useState<number | null>(null);
  const [bestTimes, setBestTimes] = useState<Record<string, number>>(() => loadBestTimes());

  const startTimeRef = useRef<number>(0);

  const recordKey = `${filterKey}-${pairTarget}`;
  const currentBestMs = bestTimes[recordKey];

  const startNewRound = useCallback(
    (desiredPairs: 6 | 8 = pairTarget) => {
      const uniquePool: VocabItem[] = [];
      const seenWords = new Set<string>();
      for (const it of shuffleArray(items)) {
        const w = it.word.toLowerCase();
        if (!seenWords.has(w)) {
          seenWords.add(w);
          uniquePool.push(it);
        }
      }
      if (uniquePool.length < desiredPairs) {
        for (const fallback of shuffleArray(VOCAB_ITEMS)) {
          if (uniquePool.length >= desiredPairs) break;
          const w = fallback.word.toLowerCase();
          if (!seenWords.has(w)) {
            seenWords.add(w);
            uniquePool.push(fallback);
          }
        }
      }

      const chosen = uniquePool.slice(0, desiredPairs);
      const nextTiles: MatchTile[] = [];
      for (const item of chosen) {
        nextTiles.push({
          tileId: `en-${item.id}`,
          pairId: item.id,
          kind: 'en',
          text: item.word,
          subText: item.pos,
          wordForAudio: item.word,
        });
        nextTiles.push({
          tileId: `vi-${item.id}`,
          pairId: item.id,
          kind: 'vi',
          text: item.meaningVi,
          wordForAudio: item.word,
        });
      }

      setTiles(shuffleArray(nextTiles));
      setMatchedPairIds([]);
      setSelectedTile(null);
      setWrongTileIds([]);
      setCombo(0);
      setMaxCombo(0);
      setElapsedMs(0);
      setIsFinished(false);
      setLastRoundXp(null);
      startTimeRef.current = performance.now();
      setIsRunning(true);
    },
    [items, pairTarget]
  );

  useEffect(() => {
    startNewRound(pairTarget);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckResetKey, pairTarget]);

  const totalPairs = tiles.length / 2;

  useEffect(() => {
    onProgressChange?.(matchedPairIds.length, totalPairs);
  }, [matchedPairIds.length, onProgressChange, totalPairs]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setElapsedMs(performance.now() - startTimeRef.current);
    }, 100);
    return () => window.clearInterval(id);
  }, [isRunning]);

  useStudyShortcuts({
    enabled: true,
    onEnter: () => {
      if (isFinished) startNewRound(pairTarget);
    },
    onReplayAudio: () => {
      if (selectedTile) speakEnglish(selectedTile.wordForAudio, 'en-US');
    },
  });

  const handleTileClick = (tile: MatchTile) => {
    if (!isRunning || isFinished) return;
    if (matchedPairIds.includes(tile.pairId)) return;
    if (wrongTileIds.length > 0) return;

    if (!selectedTile) {
      setSelectedTile(tile);
      if (tile.kind === 'en') {
        speakEnglish(tile.wordForAudio, 'en-US');
      }
      return;
    }

    if (selectedTile.tileId === tile.tileId) {
      setSelectedTile(null);
      return;
    }

    if (selectedTile.pairId === tile.pairId && selectedTile.kind !== tile.kind) {
      const nextMatched = [...matchedPairIds, tile.pairId];
      const nextCombo = combo + 1;
      const nextMaxCombo = Math.max(maxCombo, nextCombo);

      setMatchedPairIds(nextMatched);
      setSelectedTile(null);
      setCombo(nextCombo);
      setMaxCombo(nextMaxCombo);
      speakEnglish(tile.wordForAudio, 'en-US');

      if (nextMatched.length === totalPairs) {
        const finalMs = Math.round(performance.now() - startTimeRef.current);
        setElapsedMs(finalMs);
        setIsRunning(false);
        setIsFinished(true);

        const earnedXp = claimXpItems(
          nextMatched.map((pairId) => ({
            xpKey: `vocab:match:${pairId}`,
            amount: 5,
          })),
          `Ghép xong ${totalPairs} cặp trong ${(finalMs / 1000).toFixed(1)}s!`
        );
        setLastRoundXp(earnedXp);

        if (activeUnitNodeId) {
          completeNode(activeUnitNodeId, 60);
        }

        const xpTag = earnedXp > 0 ? `+${earnedXp} XP` : 'Ôn lại • +0 XP';
        if (!currentBestMs || finalMs < currentBestMs) {
          const updatedBest = { ...bestTimes, [recordKey]: finalMs };
          setBestTimes(updatedBest);
          try {
            window.localStorage.setItem(BEST_TIME_STORAGE_KEY, JSON.stringify(updatedBest));
          } catch {
            // Ignore storage errors
          }
          setMascot('party', `Kỷ lục mới ${(finalMs / 1000).toFixed(1)}s! ${xpTag}`);
        } else {
          setMascot('celebrate', `Hoàn thành ghép cặp! Combo x${nextMaxCombo} • ${xpTag}`);
        }

        try {
          confetti({
            particleCount: 65,
            spread: 70,
            origin: { y: 0.65 },
            colors: ['#6366F1', '#10B981', '#FB923C'],
          });
        } catch {
          // Ignore confetti errors
        }
      }
    } else {
      setWrongTileIds([selectedTile.tileId, tile.tileId]);
      setCombo(0);
      window.setTimeout(() => {
        setWrongTileIds([]);
        setSelectedTile(null);
      }, 450);
    }
  };

  const formattedTime = (elapsedMs / 1000).toFixed(1);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col justify-center gap-2">
      {/* Compact Scoreboard & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-100 bg-white px-3 py-1.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 font-mono font-extrabold text-indigo-700">
            <Timer className="h-3.5 w-3.5" />
            {formattedTime}s
          </div>

          <motion.div
            key={combo}
            initial={{ scale: 0.92 }}
            animate={{ scale: combo >= 2 ? 1.06 : 1 }}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-extrabold ${
              combo >= 3
                ? 'bg-[#FB923C] text-white'
                : combo >= 1
                  ? 'bg-[#FFF7ED] text-[#C2410C]'
                  : 'bg-slate-100 text-slate-500'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            x{combo}
          </motion.div>

          {currentBestMs && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 font-bold text-emerald-700">
              <Trophy className="h-3 w-3 text-emerald-500" />
              {(currentBestMs / 1000).toFixed(1)}s
            </span>
          )}

          {isFinished && (
            <span className="inline-flex items-center gap-1 font-extrabold text-emerald-700">
              <Zap className="h-3.5 w-3.5 fill-emerald-500" />
              Xong! Combo x{maxCombo}
              {lastRoundXp !== null && (
                <span className="ml-1 rounded-md bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px]">
                  {lastRoundXp > 0 ? `+${lastRoundXp} XP` : 'Ôn lại • +0 XP'}
                </span>
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setPairTarget(6)}
              className={`rounded-md px-2 py-0.5 transition ${
                pairTarget === 6 ? 'bg-indigo-600 text-white' : 'text-slate-600'
              }`}
            >
              6 cặp
            </button>
            <button
              type="button"
              onClick={() => setPairTarget(8)}
              className={`rounded-md px-2 py-0.5 transition ${
                pairTarget === 8 ? 'bg-indigo-600 text-white' : 'text-slate-600'
              }`}
            >
              8 cặp
            </button>
          </div>

          <button
            type="button"
            onClick={() => startNewRound(pairTarget)}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-extrabold transition ${
              isFinished
                ? 'bg-emerald-600 text-white shadow-2xs hover:bg-emerald-700'
                : 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
            }`}
          >
            {isFinished ? <Play className="h-3 w-3 fill-white" /> : <RotateCcw className="h-3 w-3" />}
            Ván mới
          </button>
        </div>
      </div>

      {/* Zero-Scroll 3-col Mobile / 4-col Desktop Matching Grid */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 md:grid-cols-4">
        {tiles.map((tile) => {
          const isMatched = matchedPairIds.includes(tile.pairId);
          const isSelected = selectedTile?.tileId === tile.tileId;
          const isWrong = wrongTileIds.includes(tile.tileId);

          return (
            <motion.button
              key={tile.tileId}
              type="button"
              disabled={isMatched}
              onClick={() => handleTileClick(tile)}
              animate={
                isWrong
                  ? { x: [0, -5, 5, -3, 3, 0] }
                  : isMatched
                    ? { scale: 0.96, opacity: 0.42 }
                    : { scale: 1, opacity: 1 }
              }
              transition={{ duration: 0.24 }}
              className={`flex min-h-[58px] flex-col justify-between rounded-2xl border-2 p-2 text-left transition will-change-transform sm:min-h-[76px] sm:p-2.5 ${
                isMatched
                  ? 'border-emerald-300 bg-emerald-50/70 text-emerald-800 line-through'
                  : isWrong
                    ? 'border-rose-400 bg-rose-50 text-rose-900'
                    : isSelected
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-950 ring-2 ring-indigo-200'
                      : tile.kind === 'en'
                        ? 'border-indigo-100 bg-white text-slate-900 shadow-2xs hover:border-indigo-300'
                        : 'border-emerald-100 bg-emerald-50/35 text-slate-800 shadow-2xs hover:border-emerald-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`rounded px-1.5 py-0.2 text-[9px] font-extrabold uppercase sm:text-[10px] ${
                    tile.kind === 'en'
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {tile.kind === 'en' ? 'EN' : 'VI'}
                </span>
                {tile.subText && (
                  <span className="hidden text-[10px] font-semibold text-slate-400 sm:inline">
                    {tile.subText}
                  </span>
                )}
              </div>

              <p
                className={`mt-1 line-clamp-3 leading-tight ${
                  tile.kind === 'en'
                    ? 'text-xs font-extrabold text-slate-900 sm:text-sm'
                    : 'text-[11px] font-semibold text-slate-700 sm:text-xs'
                }`}
              >
                {tile.text}
              </p>
            </motion.button>
          );
        })}
      </div>

      <ShortcutHintBar
        items={[
          'Click 2 thẻ Anh – Việt tương ứng để ghép cặp',
          'R: Nghe từ đang chọn',
          'Enter: Ván mới (khi hoàn thành)',
        ]}
      />
    </div>
  );
}
