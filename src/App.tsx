import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { FloatingAiTutor } from './components/global/FloatingAiTutor';
import { SmartSelectionPopup } from './components/global/SmartSelectionPopup';
import { StageMascotCompanion } from './components/mascot/StageMascotCompanion';
import { RoadmapView } from './components/roadmap/RoadmapView';
import { TopHeaderBar } from './components/roadmap/TopHeaderBar';
import { ListeningStage } from './components/stages/ListeningStage';
import { MockExamStage } from './components/stages/MockExamStage';
import { ReadingStage } from './components/stages/ReadingStage';
import { TheoryStage } from './components/stages/TheoryStage';
import { VocabStage } from './components/stages/VocabStage';
import { WritingStage } from './components/stages/WritingStage';
import { useApp } from './context/AppContext';
import type { MascotMood, StageId } from './types/app';

export function App() {
  const { setMascot } = useApp();
  const [activeView, setActiveView] = useState<'roadmap' | 'theory' | StageId>('roadmap');
  const [initialNodeId, setInitialNodeId] = useState<string | undefined>(undefined);
  const [navNonce, setNavNonce] = useState(0);

  const handleNavigateRoadmap = useCallback(() => {
    setActiveView('roadmap');
    setInitialNodeId(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateTheory = useCallback(() => {
    setActiveView('theory');
    setInitialNodeId(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateStage = useCallback((stage: StageId, nodeId?: string) => {
    setActiveView(stage);
    setInitialNodeId(nodeId);
    setNavNonce((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleMascotMood = useCallback(
    (mood: MascotMood, message?: string) => {
      setMascot(mood, message);
    },
    [setMascot]
  );

  const stageKey = `${activeView}-${initialNodeId || 'root'}-${navNonce}`;

  return (
    <div className="min-h-screen bg-[#F0FDF4] text-slate-800 flex flex-col overflow-x-hidden">
      <TopHeaderBar
        activeView={activeView}
        onNavigateRoadmap={handleNavigateRoadmap}
        onNavigateTheory={handleNavigateTheory}
        onNavigateStage={handleNavigateStage}
      />

      <main className="flex-1 w-full">
        <AnimatePresence mode="wait">
          {activeView === 'roadmap' && (
            <motion.div
              key="roadmap-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <RoadmapView onSelectStageNode={handleNavigateStage} />
            </motion.div>
          )}

          {activeView === 'theory' && (
            <motion.div
              key="theory-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <TheoryStage
                onBackToRoadmap={handleNavigateRoadmap}
                onNavigateStage={handleNavigateStage}
              />
            </motion.div>
          )}

          {activeView === 'vocab' && (
            <motion.div
              key={stageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <VocabStage
                initialNodeId={initialNodeId}
                onBackToRoadmap={handleNavigateRoadmap}
                onMascotMood={handleMascotMood}
              />
            </motion.div>
          )}

          {activeView === 'listening' && (
            <motion.div
              key={stageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <ListeningStage
                initialNodeId={initialNodeId}
                onBackToRoadmap={handleNavigateRoadmap}
                onMascotMood={handleMascotMood}
              />
            </motion.div>
          )}

          {activeView === 'reading' && (
            <motion.div
              key={stageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <ReadingStage
                initialNodeId={initialNodeId}
                onBackToRoadmap={handleNavigateRoadmap}
                onMascotMood={handleMascotMood}
              />
            </motion.div>
          )}

          {activeView === 'writing' && (
            <motion.div
              key={stageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <WritingStage
                initialNodeId={initialNodeId}
                onBackToRoadmap={handleNavigateRoadmap}
                onMascotMood={handleMascotMood}
              />
            </motion.div>
          )}

          {activeView === 'mock' && (
            <motion.div
              key={stageKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <MockExamStage
                initialNodeId={initialNodeId}
                onBackToRoadmap={handleNavigateRoadmap}
                onMascotMood={handleMascotMood}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Transient 2.0s Top-Right pointer-events-none Mascot/XP Pill Toast */}
      <StageMascotCompanion
        activeStage={activeView === 'roadmap' || activeView === 'theory' ? undefined : activeView}
      />

      {/* Global Widgets active on EVERY page */}
      <SmartSelectionPopup />
      <FloatingAiTutor />
      <Analytics />
    </div>
  );
}

export default App;
