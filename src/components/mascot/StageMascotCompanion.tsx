import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAiTutorBridge, useApp } from '../../context/AppContext';
import type { StageId } from '../../types/app';
import { LeafyMascot as FoxyMascot } from './LeafyMascot';

/**
 * Compact Top-Right 2.0-second XP / Mascot Pill Toast (`fixed top-16 right-4 z-50 pointer-events-none`).
 * Slides smoothly from right, auto-disappears after 2000ms, and is 100% `pointer-events-none`
 * so it never blocks inputs, option buttons, or audio players.
 */
export function StageMascotCompanion({ activeStage: _activeStage }: { activeStage?: StageId }) {
  const { mascotMood, mascotMessage } = useApp();
  const { mascotEventSeq } = useAiTutorBridge();
  const [visible, setVisible] = useState(false);
  const initialSeqRef = useRef(mascotEventSeq);

  useEffect(() => {
    if (mascotEventSeq === initialSeqRef.current) {
      return;
    }
    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 2000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [mascotEventSeq]);

  return (
    <AnimatePresence>
      {visible && mascotMessage && (
        <motion.div
          key={mascotEventSeq}
          initial={{ opacity: 0, x: 36, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 28, scale: 0.95 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="fixed top-16 right-4 z-50 pointer-events-none flex items-center gap-2 rounded-full bg-white/96 backdrop-blur-md pl-1.5 pr-4 py-1.5 shadow-lg shadow-orange-950/10 border border-[#FED7AA] ring-2 ring-[#FFF7ED] max-w-[330px] print:hidden"
        >
          <div className="shrink-0 rounded-full bg-[#FFF7ED] p-0.5 border border-[#FFEDD5] overflow-hidden">
            <FoxyMascot mood={mascotMood} size={28} showAura={false} />
          </div>
          <span className="text-xs font-extrabold text-slate-800 leading-tight truncate">
            {mascotMessage}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
