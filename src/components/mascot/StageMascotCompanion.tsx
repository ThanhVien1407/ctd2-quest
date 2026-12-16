import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useAiTutorBridge, useApp } from '../../context/AppContext';
import type { StageId } from '../../types/app';
import { LeafyMascot } from './LeafyMascot';

/**
 * Transient 2.5-second bottom-left mascot/XP toast.
 * Never stays parked on screen — only appears briefly when a mascot/XP event fires,
 * then auto-hides completely after 2500ms so reading passages, audio players, and
 * exam questions are never obstructed.
 */
export function StageMascotCompanion({ activeStage: _activeStage }: { activeStage: StageId }) {
  const { mascotMood, mascotMessage } = useApp();
  const { mascotEventSeq } = useAiTutorBridge();
  const [visible, setVisible] = useState(false);
  const initialSeqRef = useRef(mascotEventSeq);

  useEffect(() => {
    // Ignore initial mount value so bottom-left stays completely empty until an actual event fires
    if (mascotEventSeq === initialSeqRef.current) {
      return;
    }
    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 2500);
    return () => {
      window.clearTimeout(timer);
    };
  }, [mascotEventSeq]);

  return (
    <AnimatePresence>
      {visible && mascotMessage && (
        <motion.div
          key={mascotEventSeq}
          initial={{ opacity: 0, y: 16, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.94 }}
          transition={{ duration: 0.18 }}
          className="fixed bottom-4 left-4 z-40 flex items-center gap-2.5 rounded-2xl bg-white/98 backdrop-blur-md pl-2 pr-7 py-2 shadow-xl shadow-orange-950/12 border-2 border-[#FED7AA] ring-2 ring-[#FFF7ED] max-w-[320px] pointer-events-auto"
        >
          <div className="shrink-0 rounded-xl bg-[#FFF7ED] p-0.5 border border-[#FFEDD5]">
            <LeafyMascot mood={mascotMood} size={42} showAura={false} />
          </div>
          <p className="text-xs font-bold text-slate-800 leading-snug">{mascotMessage}</p>
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute top-1.5 right-1.5 rounded-full p-0.5 text-slate-400 hover:bg-orange-50 hover:text-orange-600 transition-colors cursor-pointer"
            aria-label="Đóng thông báo"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
